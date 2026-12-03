from types import SimpleNamespace
from datetime import date, datetime, timezone
import uuid
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport

from app.main import app
from app.database import get_db
from app.dependencies import get_current_counsellor
from app.models.alert import Alert
from app.models.case import Case
from app.models.case_note import CaseNote
from app.models.hearing import Hearing
from app.models.notification import Notification
from app.models.user import User


class _FakeScalars:
    def __init__(self, items):
        self._items = list(items)

    def all(self):
        return list(self._items)

    def first(self):
        return self._items[0] if self._items else None


class _FakeResult:
    def __init__(self, items):
        self._items = list(items)

    def scalars(self):
        return _FakeScalars(self._items)

    def all(self):
        return list(self._items)


class InMemoryAsyncSession:
    """Minimal async session stub supporting the SQLAlchemy queries used in unit tests."""

    def __init__(self):
        self.cases: list[Case] = []
        self.notes: list[CaseNote] = []
        self.hearings: list[Hearing] = []
        self.alerts: list[Alert] = []
        self.users: list[User] = []
        self.notifications: list[Notification] = []

    def add(self, obj):
        if isinstance(obj, Case):
            self.cases.append(obj)
        elif isinstance(obj, CaseNote):
            self.notes.append(obj)
        elif isinstance(obj, Hearing):
            self.hearings.append(obj)
        elif isinstance(obj, Alert):
            self.alerts.append(obj)
        elif isinstance(obj, User):
            self.users.append(obj)
        elif isinstance(obj, Notification):
            self.notifications.append(obj)

    async def flush(self):
        return None

    async def commit(self):
        return None

    async def refresh(self, obj):
        return None

    async def execute(self, statement):
        stmt_str = str(statement)
        params = statement.compile().params

        # Dashboard summary aggregate queries
        if "count(cases.id)" in stmt_str:
            counsellor_id = next(iter(params.values()), None)
            groups: dict[tuple, int] = {}
            for c in self.cases:
                if c.counsellor_id == counsellor_id:
                    key = (c.status, c.trend)
                    groups[key] = groups.get(key, 0) + 1
            rows = [(st, tr, cnt) for (st, tr), cnt in groups.items()]
            return _FakeResult(rows)

        if "count(alerts.id)" in stmt_str:
            counsellor_id = next(iter(params.values()), None)
            owned_case_ids = {c.id for c in self.cases if c.counsellor_id == counsellor_id}
            groups = {}
            for a in self.alerts:
                if a.case_id in owned_case_ids:
                    key = (a.severity, bool(a.is_resolved), bool(a.is_read))
                    groups[key] = groups.get(key, 0) + 1
            rows = [(sev, res, read, cnt) for (sev, res, read), cnt in groups.items()]
            return _FakeResult(rows)

        # Entity queries
        if "FROM cases" in stmt_str:
            items = list(self.cases)
            for key, val in params.items():
                if "case_number" in key:
                    items = [c for c in items if c.case_number == val]
                elif "counsellor_id" in key:
                    items = [c for c in items if c.counsellor_id == val]
            return _FakeResult(items)

        if "FROM case_notes" in stmt_str:
            case_id = next(iter(params.values()), None)
            items = [n for n in self.notes if n.case_id == case_id]
            items.sort(
                key=lambda n: n.created_at or datetime.min.replace(tzinfo=timezone.utc),
                reverse=True,
            )
            return _FakeResult(items)

        if "FROM hearings" in stmt_str:
            case_id = next(iter(params.values()), None)
            items = [h for h in self.hearings if h.case_id == case_id]
            items.sort(key=lambda h: h.hearing_date)
            return _FakeResult(items)

        if "FROM users" in stmt_str:
            user_id = next(iter(params.values()), None)
            items = [u for u in self.users if u.id == user_id]
            return _FakeResult(items)

        if "FROM notifications" in stmt_str:
            items = list(self.notifications)
            for key, val in params.items():
                if "user_id" in key:
                    items = [n for n in items if n.user_id == val]
                elif "id" in key:
                    items = [n for n in items if n.id == val]
            if "is_read IS false" in stmt_str or "is_read = false" in stmt_str.lower():
                items = [n for n in items if not n.is_read]
            items.sort(
                key=lambda n: n.created_at or datetime.min.replace(tzinfo=timezone.utc),
                reverse=True,
            )
            return _FakeResult(items)

        return _FakeResult([])


@pytest.fixture
def fake_db():
    return InMemoryAsyncSession()


@pytest.fixture
def current_counsellor():
    return SimpleNamespace(
        id=uuid.uuid4(),
        email="dr.meera.iyer@wcd.gov.in",
        name="Dr. Meera Iyer",
        is_active=True,
    )


@pytest_asyncio.fixture
async def api_client(fake_db, current_counsellor):
    async def _override_db():
        yield fake_db

    async def _override_counsellor():
        return current_counsellor

    app.dependency_overrides[get_db] = _override_db
    app.dependency_overrides[get_current_counsellor] = _override_counsellor
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        yield client
    app.dependency_overrides.clear()


@pytest.mark.asyncio
async def test_create_case_and_duplicate_and_validation(api_client: AsyncClient):
    payload = {
        "case_number": "DV/MH/2026/0901",
        "case_type": "Domestic Violence",
        "court": "Family Court, Mumbai",
        "city": "Mumbai",
        "risk_level": "moderate",
        "risk_score": 52,
        "next_hearing_date": "2026-12-20",
    }
    resp = await api_client.post("/api/v1/cases/", json=payload)
    assert resp.status_code == 201
    data = resp.json()
    assert data["id"] == "DV/MH/2026/0901"
    assert data["caseNumber"] == "DV/MH/2026/0901"
    assert data["riskLevel"] == "Moderate"
    assert data["riskScore"] == 52
    assert data["city"] == "Mumbai"

    # Duplicate case_number -> 409
    dup = await api_client.post("/api/v1/cases/", json=payload)
    assert dup.status_code == 409

    # Invalid enum -> 422
    bad = await api_client.post(
        "/api/v1/cases/",
        json={"case_number": "DV/MH/2026/0902", "case_type": "Civil", "risk_level": "extreme"},
    )
    assert bad.status_code == 422


@pytest.mark.asyncio
async def test_update_case_status_and_authorization(
    api_client: AsyncClient, fake_db: InMemoryAsyncSession, current_counsellor
):
    owned = Case(
        id=uuid.uuid4(),
        case_number="CASE-OWN-001",
        counsellor_id=current_counsellor.id,
        case_type="Domestic Violence",
        status="active",
        risk_level="moderate",
        risk_score=45,
    )
    other = Case(
        id=uuid.uuid4(),
        case_number="CASE-OTHER-002",
        counsellor_id=uuid.uuid4(),
        case_type="Harassment",
        status="active",
    )
    fake_db.add(owned)
    fake_db.add(other)

    # Empty payload -> 400
    empty_resp = await api_client.patch("/api/v1/cases/CASE-OWN-001/status", json={})
    assert empty_resp.status_code == 400

    # Valid update -> 200
    ok_resp = await api_client.patch(
        "/api/v1/cases/CASE-OWN-001/status",
        json={"status": "monitoring", "risk_level": "high"},
    )
    assert ok_resp.status_code == 200
    assert ok_resp.json()["case_status"] == "monitoring"
    assert ok_resp.json()["risk_level"] == "high"
    assert owned.status == "monitoring"

    # Other counsellor's case -> 403
    unauth_resp = await api_client.patch(
        "/api/v1/cases/CASE-OTHER-002/status",
        json={"status": "resolved"},
    )
    assert unauth_resp.status_code == 403

    # Missing case -> 404
    missing_resp = await api_client.patch(
        "/api/v1/cases/CASE-MISSING/status",
        json={"status": "resolved"},
    )
    assert missing_resp.status_code == 404


@pytest.mark.asyncio
async def test_escalate_case_creates_critical_alert_and_audit_note(
    api_client: AsyncClient, fake_db: InMemoryAsyncSession, current_counsellor
):
    case = Case(
        id=uuid.uuid4(),
        case_number="CASE-ESC-001",
        counsellor_id=current_counsellor.id,
        case_type="Domestic Violence",
        status="active",
        risk_level="moderate",
        risk_score=55,
    )
    fake_db.add(case)

    resp = await api_client.post(
        "/api/v1/cases/CASE-ESC-001/escalate",
        json={"reason": "Acute pre-hearing distress reported", "escalated_to": "District Crisis Authority"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["risk_level"] == "critical"
    assert body["risk_score"] >= 85
    assert case.risk_level == "critical"
    assert case.trend == "worsening"
    assert len(fake_db.alerts) == 1
    assert fake_db.alerts[0].severity == "critical"
    assert fake_db.alerts[0].type == "ESCALATION"
    assert len(fake_db.notes) == 1
    assert "District Crisis Authority" in fake_db.notes[0].content


@pytest.mark.asyncio
async def test_case_notes_create_validate_and_list(
    api_client: AsyncClient, fake_db: InMemoryAsyncSession, current_counsellor
):
    case = Case(
        id=uuid.uuid4(),
        case_number="CASE-NOTE-001",
        counsellor_id=current_counsellor.id,
        case_type="Civil",
        status="active",
    )
    fake_db.add(case)

    # Blank content -> 400
    blank = await api_client.post("/api/v1/cases/CASE-NOTE-001/notes", json={"content": "   "})
    assert blank.status_code == 400

    # Valid note -> 200 preserving backwards-compatible keys
    created = await api_client.post(
        "/api/v1/cases/CASE-NOTE-001/notes",
        json={"content": "Completed safety planning session."},
    )
    assert created.status_code == 200
    payload = created.json()
    assert payload["status"] == "success"
    assert payload["message"] == "Note added"
    assert payload["note"]["content"] == "Completed safety planning session."

    listed = await api_client.get("/api/v1/cases/CASE-NOTE-001/notes")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["content"] == "Completed safety planning session."


@pytest.mark.asyncio
async def test_case_hearings_create_and_list(
    api_client: AsyncClient, fake_db: InMemoryAsyncSession, current_counsellor
):
    case = Case(
        id=uuid.uuid4(),
        case_number="CASE-HRG-001",
        counsellor_id=current_counsellor.id,
        case_type="Domestic Violence",
        court="Family Court, Mumbai",
        status="active",
        next_hearing_date=None,
    )
    fake_db.add(case)

    resp = await api_client.post(
        "/api/v1/cases/CASE-HRG-001/hearings",
        json={
            "hearing_date": "2027-01-15",
            "hearing_type": "Cross-examination",
            "notes": "Prepare grounding support beforehand",
        },
    )
    assert resp.status_code == 201
    created = resp.json()
    assert created["hearing_date"] == "2027-01-15"
    assert created["hearing_type"] == "Cross-examination"
    assert created["court"] == "Family Court, Mumbai"
    assert case.next_hearing_date == date(2027, 1, 15)

    listed = await api_client.get("/api/v1/cases/CASE-HRG-001/hearings")
    assert listed.status_code == 200
    assert len(listed.json()) == 1


@pytest.mark.asyncio
async def test_dashboard_summary_counts_moderate_alerts(
    api_client: AsyncClient, fake_db: InMemoryAsyncSession, current_counsellor
):
    case = Case(
        id=uuid.uuid4(),
        case_number="CASE-DASH-001",
        counsellor_id=current_counsellor.id,
        case_type="Civil",
        status="active",
        trend="worsening",
    )
    fake_db.add(case)
    fake_db.add(
        Alert(
            id=uuid.uuid4(),
            case_id=case.id,
            severity="moderate",
            type="TREND",
            title="Moderate alert",
            message="Score trending upward",
            is_read=False,
            is_resolved=False,
        )
    )

    resp = await api_client.get("/api/v1/dashboard/summary")
    assert resp.status_code == 200
    data = resp.json()
    assert data["open_alerts"] == 1
    assert data["medium_alerts"] == 1
    assert data["moderate_alerts"] == 1


@pytest.mark.asyncio
async def test_user_notifications_list_and_mark_read(
    api_client: AsyncClient, fake_db: InMemoryAsyncSession
):
    uid = uuid.uuid4()
    fake_db.add(
        User(
            id=uid,
            phone="+919999999999",
            name="Priya Sharma",
            consent_given=True,
        )
    )
    n1 = Notification(
        id=uuid.uuid4(),
        user_id=uid,
        type="hearing_reminder",
        title="Hearing Reminder",
        message="Upcoming hearing in 7 days.",
        is_read=False,
        created_at=datetime(2026, 12, 2, 10, 0, tzinfo=timezone.utc),
    )
    n2 = Notification(
        id=uuid.uuid4(),
        user_id=uid,
        type="counsellor_message",
        title="Message from Dr. Meera",
        message="Checking in before Friday.",
        is_read=True,
        created_at=datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc),
    )
    fake_db.add(n1)
    fake_db.add(n2)

    all_resp = await api_client.get(f"/api/v1/users/{uid}/notifications")
    assert all_resp.status_code == 200
    assert len(all_resp.json()) == 2

    unread_resp = await api_client.get(f"/api/v1/users/{uid}/notifications?unread_only=true")
    assert unread_resp.status_code == 200
    assert len(unread_resp.json()) == 1
    assert unread_resp.json()[0]["id"] == str(n1.id)

    read_one = await api_client.post(f"/api/v1/users/{uid}/notifications/{n1.id}/read")
    assert read_one.status_code == 200
    assert n1.is_read is True

    # Mark another unread then read-all
    n3 = Notification(
        id=uuid.uuid4(),
        user_id=uid,
        type="check_in",
        title="Weekly Summary",
        message="Your weekly trends are updated.",
        is_read=False,
        created_at=datetime(2026, 12, 3, 8, 0, tzinfo=timezone.utc),
    )
    fake_db.add(n3)
    read_all = await api_client.post(f"/api/v1/users/{uid}/notifications/read-all")
    assert read_all.status_code == 200
    assert read_all.json()["marked_read"] == 1
    assert n3.is_read is True

    # Unknown user / notification -> 404
    missing_user = await api_client.get(f"/api/v1/users/{uuid.uuid4()}/notifications")
    assert missing_user.status_code == 404
    missing_notif = await api_client.post(f"/api/v1/users/{uid}/notifications/{uuid.uuid4()}/read")
    assert missing_notif.status_code == 404
