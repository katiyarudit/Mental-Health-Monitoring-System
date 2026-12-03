from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Literal, Optional
from datetime import date, datetime, timezone
import uuid

from app.database import get_db
from app.dependencies import get_current_counsellor
from app.models.alert import Alert
from app.models.case import Case
from app.models.case_note import CaseNote
from app.models.check_in import CheckInSession, CheckInDomain
from app.models.hearing import Hearing
from ai.explainability.schemas import ExplainabilityResult, ExplainabilityInput
from ai.explainability.engine import DeterministicExplainabilityEngine
from ai.distress import TemporalRiskEngine, TemporalInput, TemporalObservation

router = APIRouter()


def _serialize_case(c: Case) -> dict:
    """Format a Case ORM instance for dashboard API consumers."""
    return {
        "id": c.case_number,
        "caseNumber": c.case_number,
        "patientName": "Patient",  # Masked for privacy
        "caseType": c.case_type,
        "court": c.court,
        "city": c.city,
        "riskLevel": c.risk_level.capitalize() if c.risk_level else "Stable",
        "riskScore": c.risk_score if c.risk_score is not None else 0,
        "trend": c.trend if c.trend else "stable",
        "nextSession": c.next_hearing_date.isoformat() if c.next_hearing_date else None,
        "streak": c.streak if c.streak is not None else 0,
        "status": c.status or "active",
    }


async def _get_authorized_case(
    case_id: str, db: AsyncSession, counsellor
) -> Case:
    """Fetch a case by case_number and verify ownership by the current counsellor."""
    result = await db.execute(select(Case).where(Case.case_number == case_id))
    case_obj = result.scalars().first()
    if not case_obj:
        raise HTTPException(status_code=404, detail="Case not found")
    if case_obj.counsellor_id != counsellor.id:
        raise HTTPException(status_code=403, detail="Not authorized to access this case")
    return case_obj


class CaseCreateRequest(BaseModel):
    case_number: str = Field(..., min_length=2, max_length=50)
    case_type: str = Field(..., min_length=2, max_length=255)
    court: Optional[str] = Field(default=None, max_length=255)
    city: Optional[str] = Field(default=None, max_length=100)
    risk_level: Literal["stable", "moderate", "high", "critical"] = "stable"
    risk_score: int = Field(default=0, ge=0, le=100)
    status: Literal["active", "monitoring", "resolved"] = "active"
    next_hearing_date: Optional[date] = None


class CaseStatusUpdate(BaseModel):
    status: Optional[Literal["active", "monitoring", "resolved"]] = None
    risk_level: Optional[Literal["stable", "moderate", "high", "critical"]] = None
    next_hearing_date: Optional[date] = None


class CaseEscalateRequest(BaseModel):
    reason: str = Field(..., min_length=3)
    escalated_to: Optional[str] = Field(default="District Crisis Authority", max_length=150)


class CaseNoteCreate(BaseModel):
    content: str


class HearingCreateRequest(BaseModel):
    hearing_date: date
    hearing_type: str = Field(..., min_length=2, max_length=255)
    court: Optional[str] = Field(default=None, max_length=255)
    notes: Optional[str] = None


@router.get("/", response_model=List[dict])
async def list_cases(
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor)
):
    """List cases assigned to the counsellor."""
    result = await db.execute(
        select(Case)
        .where(Case.counsellor_id == counsellor.id)
    )
    cases = result.scalars().all()
    return [_serialize_case(c) for c in cases]


@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_case(
    payload: CaseCreateRequest,
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor),
):
    """Create and assign a new anonymized case for the authenticated counsellor."""
    case_number = payload.case_number.strip()
    case_type = payload.case_type.strip()
    if not case_number or not case_type:
        raise HTTPException(status_code=400, detail="case_number and case_type must not be blank")

    existing = await db.execute(select(Case).where(Case.case_number == case_number))
    if existing.scalars().first():
        raise HTTPException(status_code=409, detail="Case number already exists")

    now = datetime.now(timezone.utc)
    new_case = Case(
        id=uuid.uuid4(),
        case_number=case_number,
        counsellor_id=counsellor.id,
        case_type=case_type,
        court=payload.court.strip() if payload.court else None,
        city=payload.city.strip() if payload.city else None,
        risk_level=payload.risk_level,
        risk_score=payload.risk_score,
        status=payload.status,
        next_hearing_date=payload.next_hearing_date,
        trend="stable",
        streak=0,
        total_sessions=0,
        created_at=now,
        updated_at=now,
    )
    db.add(new_case)
    await db.commit()
    await db.refresh(new_case)
    return _serialize_case(new_case)


@router.patch("/{case_id}/status")
async def update_case_status(
    case_id: str,
    payload: CaseStatusUpdate,
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor),
):
    """Update status, risk level, or next hearing date for a case."""
    if payload.status is None and payload.risk_level is None and payload.next_hearing_date is None:
        raise HTTPException(status_code=400, detail="At least one field must be provided")

    case_obj = await _get_authorized_case(case_id, db, counsellor)

    if payload.status is not None:
        case_obj.status = payload.status
    if payload.risk_level is not None:
        case_obj.risk_level = payload.risk_level
    if payload.next_hearing_date is not None:
        case_obj.next_hearing_date = payload.next_hearing_date
    case_obj.updated_at = datetime.now(timezone.utc)

    await db.commit()
    return {
        "status": "success",
        "case_id": case_id,
        "case_status": case_obj.status,
        "risk_level": case_obj.risk_level,
        "next_hearing_date": case_obj.next_hearing_date.isoformat() if case_obj.next_hearing_date else None,
    }


@router.post("/{case_id}/escalate")
async def escalate_case(
    case_id: str,
    payload: CaseEscalateRequest,
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor),
):
    """Escalate a case to critical attention, generating an alert and audit note."""
    reason = payload.reason.strip()
    if len(reason) < 3:
        raise HTTPException(status_code=400, detail="Escalation reason must be at least 3 characters")

    target = (payload.escalated_to or "District Crisis Authority").strip() or "District Crisis Authority"
    case_obj = await _get_authorized_case(case_id, db, counsellor)

    now = datetime.now(timezone.utc)
    case_obj.risk_level = "critical"
    case_obj.risk_score = max(case_obj.risk_score or 0, 85)
    case_obj.trend = "worsening"
    case_obj.updated_at = now

    alert = Alert(
        id=uuid.uuid4(),
        case_id=case_obj.id,
        severity="critical",
        type="ESCALATION",
        title=f"Case {case_id} Escalated",
        message=f"Escalated to {target}: {reason}",
        is_read=False,
        is_resolved=False,
        created_at=now,
    )
    audit_note = CaseNote(
        id=uuid.uuid4(),
        case_id=case_obj.id,
        counsellor_id=counsellor.id,
        content=f"[ESCALATION -> {target}] {reason}",
        created_at=now,
    )
    db.add(alert)
    db.add(audit_note)
    await db.commit()

    return {
        "status": "success",
        "case_id": case_id,
        "risk_level": case_obj.risk_level,
        "risk_score": case_obj.risk_score,
        "alert_id": str(alert.id),
        "note_id": str(audit_note.id),
    }

@router.get("/{case_id}/explanation", response_model=ExplainabilityResult)
async def get_case_explanation(
    case_id: str,
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor)
):
    """
    Provide explainability decision support for a given case.
    Requires counsellor authentication.
    """
    # 1. Fetch case
    result = await db.execute(
        select(Case).where(Case.case_number == case_id)
    )
    case_obj = result.scalars().first()
    
    if not case_obj:
        raise HTTPException(status_code=404, detail="Case not found")
        
    if case_obj.counsellor_id != counsellor.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this case")
        
    # 2. Fetch user's check-ins
    ci_result = await db.execute(
        select(CheckInSession)
        .where(CheckInSession.case_id == case_obj.id, CheckInSession.wellbeing_score.isnot(None))
        .order_by(CheckInSession.created_at.desc())
    )
    check_ins = ci_result.scalars().all()
    
    if not check_ins:
        raise HTTPException(status_code=404, detail="No check-ins available for this case")
        
    latest_ci = check_ins[0]
    
    # 3. Fetch domain scores for latest check-in
    dom_result = await db.execute(
        select(CheckInDomain).where(CheckInDomain.check_in_id == latest_ci.id)
    )
    domains = dom_result.scalars().all()
    domain_dict = {d.domain: d.score for d in domains}
    
    # 4. Extract Modalities from answers if saved, otherwise reconstruct baseline
    modality_contributions = []
    conflict_detected = False
    
    if latest_ci.answers and isinstance(latest_ci.answers, dict) and "fusion_analysis" in latest_ci.answers:
        fusion = latest_ci.answers["fusion_analysis"]
        modality_contributions = fusion.get("modality_contributions", [])
        conflict_detected = fusion.get("conflict_detected", False)
    else:
        # Fallback to only baseline
        modality_contributions = [
            {
                "modality_name": "baseline",
                "is_available": True,
                "score_normalized": (100 - latest_ci.wellbeing_score) if latest_ci.wellbeing_score else 0,
                "confidence": 1.0,
                "effective_weight": 1.0
            },
            {"modality_name": "nlp", "is_available": False},
            {"modality_name": "speech", "is_available": False}
        ]
        
    # 5. Temporal Analysis (Phase 3E)
    observations = []
    for ci in reversed(check_ins): # chronological order
        fused_score = 100 - ci.wellbeing_score
        observations.append(
            TemporalObservation(
                timestamp=ci.created_at,
                risk_score=fused_score,
                risk_level=ci.risk_level
            )
        )
        
    temporal_input = TemporalInput(
        user_id=str(case_obj.victim_id),
        observations=observations
    )
    temporal_engine = TemporalRiskEngine()
    temporal_result = temporal_engine.analyze(temporal_input).model_dump()
    
    # 6. Explainability Engine
    explain_input = ExplainabilityInput(
        risk_score=(100 - latest_ci.wellbeing_score) if latest_ci.wellbeing_score else 0,
        risk_level=latest_ci.risk_level or "stable",
        wellbeing_score=latest_ci.wellbeing_score or 100,
        domain_scores=domain_dict,
        modality_contributions=modality_contributions,
        conflict_detected=conflict_detected,
        temporal_result=temporal_result
    )
    
    engine = DeterministicExplainabilityEngine()
    explanation = engine.generate_explanation(explain_input)
    
    return explanation

@router.get("/{case_id}/notes")
async def list_case_notes(
    case_id: str,
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor),
):
    """List counsellor notes for a case, newest first."""
    case_obj = await _get_authorized_case(case_id, db, counsellor)
    result = await db.execute(
        select(CaseNote)
        .where(CaseNote.case_id == case_obj.id)
        .order_by(CaseNote.created_at.desc())
    )
    notes = result.scalars().all()
    return [
        {
            "id": str(n.id),
            "case_id": case_id,
            "content": n.content,
            "created_at": n.created_at.isoformat() if n.created_at else None,
        }
        for n in notes
    ]


@router.post("/{case_id}/notes")
async def add_case_note(
    case_id: str,
    note: CaseNoteCreate,
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor)
):
    """Add a note to a case"""
    content = note.content.strip()
    if not content:
        raise HTTPException(status_code=400, detail="Note content must not be blank")

    case_obj = await _get_authorized_case(case_id, db, counsellor)

    now = datetime.now(timezone.utc)
    new_note = CaseNote(
        id=uuid.uuid4(),
        case_id=case_obj.id,
        counsellor_id=counsellor.id,
        content=content,
        created_at=now,
    )
    db.add(new_note)
    await db.commit()

    return {
        "status": "success",
        "message": "Note added",
        "note": {
            "id": str(new_note.id),
            "case_id": case_id,
            "content": new_note.content,
            "created_at": new_note.created_at.isoformat() if new_note.created_at else None,
        },
    }


def _serialize_hearing(h: Hearing, case_id: str) -> dict:
    return {
        "id": str(h.id),
        "case_id": case_id,
        "hearing_date": h.hearing_date.date().isoformat() if isinstance(h.hearing_date, datetime) else h.hearing_date.isoformat(),
        "hearing_type": h.hearing_type,
        "court": h.court,
        "notes": h.notes,
        "created_at": h.created_at.isoformat() if h.created_at else None,
    }


@router.get("/{case_id}/hearings")
async def list_case_hearings(
    case_id: str,
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor),
):
    """List scheduled legal hearings for a case in chronological order."""
    case_obj = await _get_authorized_case(case_id, db, counsellor)
    result = await db.execute(
        select(Hearing)
        .where(Hearing.case_id == case_obj.id)
        .order_by(Hearing.hearing_date.asc())
    )
    hearings = result.scalars().all()
    return [_serialize_hearing(h, case_id) for h in hearings]


@router.post("/{case_id}/hearings", status_code=status.HTTP_201_CREATED)
async def add_case_hearing(
    case_id: str,
    payload: HearingCreateRequest,
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor),
):
    """Schedule a legal hearing for a case and update next_hearing_date if upcoming."""
    hearing_type = payload.hearing_type.strip()
    if not hearing_type:
        raise HTTPException(status_code=400, detail="hearing_type must not be blank")

    case_obj = await _get_authorized_case(case_id, db, counsellor)

    now = datetime.now(timezone.utc)
    hearing = Hearing(
        id=uuid.uuid4(),
        case_id=case_obj.id,
        hearing_date=payload.hearing_date,
        hearing_type=hearing_type,
        court=payload.court.strip() if payload.court else case_obj.court,
        notes=payload.notes.strip() if payload.notes else None,
        created_at=now,
    )
    db.add(hearing)

    today = date.today()
    current_next = case_obj.next_hearing_date
    if isinstance(current_next, datetime):
        current_next = current_next.date()

    if current_next is None or (
        payload.hearing_date >= today
        and (current_next < today or payload.hearing_date < current_next)
    ):
        case_obj.next_hearing_date = payload.hearing_date
        case_obj.updated_at = now

    await db.commit()
    return _serialize_hearing(hearing, case_id)

@router.get("/{case_id}/analytics")
async def get_case_analytics(
    case_id: str,
    db: AsyncSession = Depends(get_db),
    counsellor=Depends(get_current_counsellor)
):
    """
    Provide deterministic longitudinal analytics for a given case.
    Requires counsellor authentication.
    """
    # 1. Fetch case
    result = await db.execute(
        select(Case).where(Case.case_number == case_id)
    )
    case_obj = result.scalars().first()
    
    if not case_obj:
        raise HTTPException(status_code=404, detail="Case not found")
        
    if case_obj.counsellor_id != counsellor.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this case")
        
    # 2. Fetch user's check-ins
    ci_result = await db.execute(
        select(CheckInSession)
        .where(CheckInSession.case_id == case_obj.id, CheckInSession.wellbeing_score.isnot(None))
        .order_by(CheckInSession.created_at.desc())
    )
    check_ins = ci_result.scalars().all()
    
    # 3. Determine data quality and trends
    observations_count = len(check_ins)
    latest_score = (100 - check_ins[0].wellbeing_score) if check_ins and check_ins[0].wellbeing_score is not None else None
    previous_score = (100 - check_ins[1].wellbeing_score) if observations_count > 1 and check_ins[1].wellbeing_score is not None else None
    
    delta = latest_score - previous_score if (latest_score is not None and previous_score is not None) else 0
    
    # Determine trajectory
    if observations_count < 2:
        trajectory = "STABLE"
        trend_strength = "NONE"
    else:
        if delta > 10:
            trajectory = "WORSENING"
            trend_strength = "STRONG"
        elif delta > 0:
            trajectory = "WORSENING"
            trend_strength = "MODERATE"
        elif delta < -10:
            trajectory = "IMPROVING"
            trend_strength = "STRONG"
        elif delta < 0:
            trajectory = "IMPROVING"
            trend_strength = "MODERATE"
        else:
            trajectory = "STABLE"
            trend_strength = "NONE"
            
    # Data Quality Rules
    from datetime import datetime, timezone
    
    
    data_quality = "POOR"
    if observations_count > 0:
        latest_date = check_ins[0].created_at
        if latest_date and latest_date.tzinfo is None:
            latest_date = latest_date.replace(tzinfo=timezone.utc)
            
        now = datetime.now(timezone.utc)
        days_since_last = (now - latest_date).days if latest_date else 999
        
        if days_since_last > 14:
            data_quality = "STALE"
        elif observations_count >= 3:
            data_quality = "GOOD"
        elif observations_count > 0:
            data_quality = "MODERATE"
            
    # Compile history
    history = []
    for ci in reversed(check_ins):
        history.append({
            "timestamp": ci.created_at.isoformat() if ci.created_at else None,
            "risk_score": (100 - ci.wellbeing_score) if ci.wellbeing_score is not None else None,
            "risk_level": ci.risk_level
        })
        
    return {
        "case_id": case_id,
        "latest_score": latest_score,
        "previous_score": previous_score,
        "delta": delta,
        "trajectory": trajectory,
        "trend_strength": trend_strength,
        "observations": observations_count,
        "data_quality": data_quality,
        "history": history
    }
