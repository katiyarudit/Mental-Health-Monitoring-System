"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Phone,
  Plus,
  FileText,
  AlertTriangle,
  Sparkles,
  Scale,
  TrendingUp,
  Mic,
  ClipboardList,
  Building2,
} from "lucide-react";
import {
  getCaseById,
  getCaseAnalytics,
  getCaseExplanation,
  getCaseNotes,
  addCaseNote,
  getCaseHearings,
  addCaseHearing,
  updateCaseStatus,
  escalateCase,
  type CaseAnalyticsResult,
  type ExplainabilityResult,
  type CaseNoteItem,
} from "../../services/counsellor";
import {
  Card,
  Button,
  RiskBadge,
  RiskGauge,
  TrendChip,
  ProgressBar,
  SectionHeader,
  Modal,
  Divider,
} from "../../components/ds";
import { cases, priyaTrend, counsellorSessions, type Case, type RiskLevel } from "../../data/sampleData";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
} from "recharts";

interface CaseDetailPageProps {
  caseId: string;
  onBack: () => void;
}

interface InterventionItem {
  id: string;
  type: string;
  priority: "High" | "Moderate" | "Low" | "Information";
  assigned: string;
  date: string;
  status: "In progress" | "Pending" | "Completed";
  notes: string;
}

interface TimelineEvent {
  type: "legal" | "health" | "alert" | "intervention";
  date: string;
  title: string;
  desc: string;
  highlight?: boolean;
  future?: boolean;
}

const INITIAL_TIMELINE: TimelineEvent[] = [
  { type: "legal", date: "Aug 1, 2026", title: "Case registered", desc: "Initial filing for protection order." },
  { type: "legal", date: "Aug 15, 2026", title: "Hearing scheduled", desc: "Court date set for September 10, 2026." },
  { type: "legal", date: "Upcoming: Sep 10", title: "Upcoming hearing", desc: "Cross-examination expected.", highlight: true },
  { type: "health", date: "Sep 1 - Sep 3", title: "Risk increased", desc: "Risk score surged from 58 to 82 as hearing approaches." },
  { type: "alert", date: "Sep 3, 2026", title: "AI generated alert", desc: "High stress indicators flagged in voice journal." },
  { type: "intervention", date: "Sep 4, 2026", title: "Counsellor intervention", desc: "Emergency outreach completed. Pre-hearing coping strategies discussed." },
  { type: "legal", date: "Pending", title: "Legal decision", desc: "Awaiting court verdict.", future: true },
  { type: "legal", date: "Pending", title: "Follow-up", desc: "Post-decision safety protocol.", future: true },
];

const INITIAL_ACTIVE_INTERVENTIONS: InterventionItem[] = [
  {
    id: "inv-1",
    type: "Refer to mental-health support",
    priority: "High",
    assigned: "Dr. Meera Iyer",
    date: "Sep 3, 2026",
    status: "In progress",
    notes: "Referral sent to District Hospital psychiatry wing. Awaiting appointment confirmation.",
  },
  {
    id: "inv-2",
    type: "Request legal aid",
    priority: "Moderate",
    assigned: "Legal Team A",
    date: "Sep 2, 2026",
    status: "Pending",
    notes: "Requested pro-bono consultation for upcoming hearing.",
  },
];

const INITIAL_COMPLETED_INTERVENTIONS: InterventionItem[] = [
  {
    id: "inv-c1",
    type: "Contact beneficiary",
    priority: "High",
    assigned: "Dr. Meera Iyer",
    date: "Sep 1, 2026",
    status: "Completed",
    notes: "Emergency call completed. De-escalated panic attack regarding upcoming trial.",
  },
  {
    id: "inv-c2",
    type: "Schedule counselling",
    priority: "Moderate",
    assigned: "Dr. Meera Iyer",
    date: "Aug 25, 2026",
    status: "Completed",
    notes: "Completed weekly 45-minute CBT session.",
  },
  {
    id: "inv-c3",
    type: "Record intervention",
    priority: "Information",
    assigned: "System",
    date: "Aug 24, 2026",
    status: "Completed",
    notes: "Automated check-in reminder SMS delivered.",
  },
];

export default function CaseDetailPage({ caseId, onBack }: CaseDetailPageProps) {
  const fallbackCase = cases.find((x) => x.id === caseId || x.caseNumber === caseId) ?? {
    ...cases[0],
    id: caseId,
    caseNumber: caseId,
  };
  const [c, setC] = useState<Case>(fallbackCase);
  const [analytics, setAnalytics] = useState<CaseAnalyticsResult | null>(null);
  const benSuffix = c.caseNumber.split("/").pop() || c.id.split("-").pop() || c.id;

  const [showAI, setShowAI] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showInterventionModal, setShowInterventionModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [showHearingModal, setShowHearingModal] = useState(false);

  const [activeTab, setActiveTab] = useState<"overview" | "check-ins" | "interventions">("overview");
  const [feedback, setFeedback] = useState<string | null>(null);

  const [caseStatus, setCaseStatus] = useState<Case["status"]>(c.status);
  const [caseRiskLevel, setCaseRiskLevel] = useState<RiskLevel>(c.riskLevel);
  const [caseRiskScore, setCaseRiskScore] = useState<number>(c.riskScore);
  const [caseHearingDate, setCaseHearingDate] = useState<string>(c.hearingDate);

  const [notes, setNotes] = useState<CaseNoteItem[]>([
    {
      id: "note-demo-1",
      case_id: c.caseNumber,
      content: "Beneficiary expressed pre-hearing anxiety; safety check-in schedule confirmed.",
      created_at: "2026-09-02T14:30:00Z",
    },
  ]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(INITIAL_TIMELINE);
  const [activeInterventions, setActiveInterventions] = useState<InterventionItem[]>(INITIAL_ACTIVE_INTERVENTIONS);
  const [completedInterventions, setCompletedInterventions] = useState<InterventionItem[]>(INITIAL_COMPLETED_INTERVENTIONS);

  // Schedule counselling state
  const [selectedSlot, setSelectedSlot] = useState("Today, 2:00 PM");
  const [sessionNotes, setSessionNotes] = useState("");

  // Contact beneficiary state
  const [contactChannel, setContactChannel] = useState<"Phone Call" | "Check-in Prompt" | "SMS Outreach">("Phone Call");
  const [contactSummary, setContactSummary] = useState("");

  // Create intervention state
  const [invType, setInvType] = useState("Refer to support");
  const [invPriority, setInvPriority] = useState<"High" | "Moderate" | "Low">("High");
  const [invAssignee, setInvAssignee] = useState(c.assignedCounsellor);
  const [invNotes, setInvNotes] = useState("");

  // Note state
  const [noteInput, setNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Escalate state
  const [escalateTarget, setEscalateTarget] = useState("District Crisis Authority");
  const [escalateReason, setEscalateReason] = useState("");
  const [escalating, setEscalating] = useState(false);

  // Add hearing state
  const [hearingDateInput, setHearingDateInput] = useState("");
  const [hearingTypeInput, setHearingTypeInput] = useState("Protection Order Hearing");
  const [hearingCourtInput, setHearingCourtInput] = useState(c.courtName);
  const [hearingNotesInput, setHearingNotesInput] = useState("");

  useEffect(() => {
    const baseCase = cases.find((x) => x.id === caseId || x.caseNumber === caseId) ?? {
      ...cases[0],
      id: caseId,
      caseNumber: caseId,
    };
    setC(baseCase);
    setCaseStatus(baseCase.status);
    setCaseRiskLevel(baseCase.riskLevel);
    setCaseRiskScore(baseCase.riskScore);
    setCaseHearingDate(baseCase.hearingDate);
    setHearingCourtInput(baseCase.courtName);
    setInvAssignee(baseCase.assignedCounsellor);

    getCaseById(baseCase.caseNumber)
      .then((remote) => {
        const mapped: Case = {
          ...baseCase,
          id: remote.id,
          caseNumber: remote.caseNumber,
          victimName: remote.victimName,
          victimAge: remote.victimAge ?? baseCase.victimAge,
          language: remote.language,
          caseType: remote.caseType,
          courtName: remote.courtName,
          city: remote.city,
          riskScore: remote.riskScore,
          riskLevel: remote.riskLevel,
          status: remote.status,
          trend: remote.trend,
          hearingDate: remote.hearingDate,
          checkInStreak: remote.checkInStreak,
          totalSessions: remote.totalSessions,
          caseStartDate: remote.caseStartDate,
          alertCount: remote.alertCount,
          assignedCounsellor: remote.assignedCounsellor,
        };
        setC(mapped);
        setCaseStatus(mapped.status);
        setCaseRiskLevel(mapped.riskLevel);
        setCaseRiskScore(mapped.riskScore);
        setCaseHearingDate(mapped.hearingDate);
        setHearingCourtInput(mapped.courtName);
        setInvAssignee(mapped.assignedCounsellor);
      })
      .catch(() => {
        // Offline / sample ID keeps fallbackCase
      });

    getCaseAnalytics(baseCase.caseNumber)
      .then(setAnalytics)
      .catch(() => setAnalytics(null));

    getCaseNotes(baseCase.caseNumber)
      .then((remoteNotes) => {
        if (Array.isArray(remoteNotes) && remoteNotes.length > 0) {
          setNotes(remoteNotes);
        }
      })
      .catch(() => {
        // Keep demo notes when offline
      });

    getCaseHearings(baseCase.caseNumber)
      .then((remoteHearings) => {
        if (!Array.isArray(remoteHearings) || remoteHearings.length === 0) return;
        const mapped: TimelineEvent[] = remoteHearings.map((h) => ({
          type: "legal",
          date: h.hearing_date,
          title: h.hearing_type,
          desc: h.notes || (h.court ? `Scheduled at ${h.court}` : "Scheduled court appearance."),
          highlight: true,
        }));
        setTimelineEvents([...mapped, ...INITIAL_TIMELINE.filter((ev) => ev.type !== "legal" || ev.future)]);
      })
      .catch(() => {
        // Keep demo timeline when offline
      });
  }, [caseId]);

  const notify = (msg: string) => {
    setFeedback(msg);
  };

  const handleStatusChange = async (nextStatus: Case["status"]) => {
    setCaseStatus(nextStatus);
    try {
      await updateCaseStatus(c.caseNumber, { status: nextStatus });
    } catch {
      // Optimistic fallback in demo mode
    }
    notify(`Case status updated to ${nextStatus}.`);
  };

  const handleConfirmSchedule = () => {
    const newItem: InterventionItem = {
      id: `inv-${Date.now()}`,
      type: `Schedule counselling (${selectedSlot})`,
      priority: "Moderate",
      assigned: c.assignedCounsellor,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      status: "In progress",
      notes: sessionNotes.trim() || `Scheduled counselling session for ${selectedSlot}.`,
    };
    setActiveInterventions((prev) => [newItem, ...prev]);
    setTimelineEvents((prev) => [
      {
        type: "intervention",
        date: selectedSlot,
        title: "Counselling session scheduled",
        desc: newItem.notes,
      },
      ...prev,
    ]);
    setSessionNotes("");
    setShowSchedule(false);
    notify(`Counselling session confirmed for ${selectedSlot}.`);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const summaryText = contactSummary.trim() || `${contactChannel} completed with beneficiary.`;
    const todayLabel = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    setCompletedInterventions((prev) => [
      {
        id: `inv-c-${Date.now()}`,
        type: `Contact beneficiary (${contactChannel})`,
        priority: "High",
        assigned: c.assignedCounsellor,
        date: todayLabel,
        status: "Completed",
        notes: summaryText,
      },
      ...prev,
    ]);
    const noteContent = `[Outreach: ${contactChannel}] ${summaryText}`;
    try {
      const res = await addCaseNote(c.caseNumber, noteContent);
      if (res.note) {
        setNotes((prev) => [res.note!, ...prev]);
      } else {
        setNotes((prev) => [
          { id: `note-${Date.now()}`, case_id: c.caseNumber, content: noteContent, created_at: new Date().toISOString() },
          ...prev,
        ]);
      }
    } catch {
      setNotes((prev) => [
        { id: `note-${Date.now()}`, case_id: c.caseNumber, content: noteContent, created_at: new Date().toISOString() },
        ...prev,
      ]);
    }
    setContactSummary("");
    setShowContact(false);
    notify(`Recorded ${contactChannel} outreach in intervention history and case notes.`);
  };

  const openInterventionWithPreset = (presetType: string) => {
    setInvType(presetType);
    setShowInterventionModal(true);
  };

  const handleCreateIntervention = (e: React.FormEvent) => {
    e.preventDefault();
    const todayLabel = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const newInv: InterventionItem = {
      id: `inv-${Date.now()}`,
      type: invType,
      priority: invPriority,
      assigned: invAssignee.trim() || c.assignedCounsellor,
      date: todayLabel,
      status: "Pending",
      notes: invNotes.trim() || `${invType} initiated for case ${c.caseNumber}.`,
    };
    setActiveInterventions((prev) => [newInv, ...prev]);
    setInvNotes("");
    setShowInterventionModal(false);
    notify(`Created active intervention: ${invType}.`);
  };

  const handleCompleteIntervention = (id: string) => {
    const target = activeInterventions.find((item) => item.id === id);
    if (!target) return;
    const todayLabel = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    setActiveInterventions((prev) => prev.filter((item) => item.id !== id));
    setCompletedInterventions((prev) => [
      { ...target, status: "Completed", date: todayLabel },
      ...prev,
    ]);
    notify(`Marked "${target.type}" as completed.`);
  };

  const handleAddNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    setSavingNote(true);
    try {
      const res = await addCaseNote(c.caseNumber, trimmed);
      if (res.note) {
        setNotes((prev) => [res.note!, ...prev]);
      } else {
        setNotes((prev) => [
          { id: `note-${Date.now()}`, case_id: c.caseNumber, content: trimmed, created_at: new Date().toISOString() },
          ...prev,
        ]);
      }
    } catch {
      setNotes((prev) => [
        { id: `note-${Date.now()}`, case_id: c.caseNumber, content: trimmed, created_at: new Date().toISOString() },
        ...prev,
      ]);
    }
    setSavingNote(false);
    setNoteInput("");
    setShowNoteModal(false);
    notify("Counsellor note added.");
  };

  const handleEscalateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const reason = escalateReason.trim();
    if (reason.length < 3) return;
    setEscalating(true);
    try {
      await escalateCase(c.caseNumber, reason, escalateTarget);
    } catch {
      // Offline fallback
    }
    setCaseRiskLevel("critical");
    setCaseRiskScore((prev) => Math.max(prev, 85));
    setNotes((prev) => [
      {
        id: `note-esc-${Date.now()}`,
        case_id: c.caseNumber,
        content: `[ESCALATION -> ${escalateTarget}] ${reason}`,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    setTimelineEvents((prev) => [
      {
        type: "alert",
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        title: `Escalated to ${escalateTarget}`,
        desc: reason,
      },
      ...prev,
    ]);
    setEscalating(false);
    setEscalateReason("");
    setShowEscalateModal(false);
    notify(`Case escalated to ${escalateTarget}. Risk level set to Critical.`);
  };

  const handleAddHearingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hearingDateInput || !hearingTypeInput.trim()) return;
    try {
      await addCaseHearing(c.caseNumber, {
        hearing_date: hearingDateInput,
        hearing_type: hearingTypeInput.trim(),
        court: hearingCourtInput.trim() || undefined,
        notes: hearingNotesInput.trim() || undefined,
      });
    } catch {
      // Offline fallback
    }
    setCaseHearingDate(hearingDateInput);
    setTimelineEvents((prev) => [
      {
        type: "legal",
        date: `Upcoming: ${hearingDateInput}`,
        title: hearingTypeInput.trim(),
        desc: hearingNotesInput.trim() || `Scheduled at ${hearingCourtInput.trim() || c.courtName}.`,
        highlight: true,
      },
      ...prev,
    ]);
    setHearingDateInput("");
    setHearingNotesInput("");
    setShowHearingModal(false);
    notify(`Hearing scheduled for ${hearingDateInput}.`);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Back + title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-navy-700 font-semibold hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Cases
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-sm text-slate-600 font-mono-data font-medium">BEN-{benSuffix}</span>
      </div>

      {feedback && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-safe-50 border border-safe-200 text-safe-700 text-sm font-medium">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {feedback}
          </span>
          <button onClick={() => setFeedback(null)} className="text-xs font-bold hover:underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Case header card */}
      <Card padding="lg">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-lg font-bold text-slate-500 shrink-0">
              {benSuffix.slice(0, 2)}
            </div>
            <div>
              <h2 className="text-xl font-bold font-display text-navy-900">Case ID: BEN-{benSuffix}</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Anonymized Beneficiary · {c.city} · {c.language}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <RiskBadge level={caseRiskLevel} size="md" />
                <TrendChip trend={c.trend} />
                <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-semibold">
                  {c.caseType}
                </span>
                {c.alertCount > 0 && (
                  <span className="text-xs bg-critical-100 text-critical-700 font-bold px-2.5 py-1 rounded-full">
                    {c.alertCount} active alerts
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Score and Actions */}
          <div className="flex items-center gap-4">
            <RiskGauge score={caseRiskScore} size={100} label="Risk Score" />
            <div className="flex flex-col gap-2 min-w-[180px]">
              <Button variant="primary" size="sm" onClick={() => setShowSchedule(true)}>
                <Calendar className="w-3.5 h-3.5" />
                Schedule counselling
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setShowContact(true)}>
                <Phone className="w-3.5 h-3.5" />
                Contact beneficiary
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowInterventionModal(true)}>
                <Plus className="w-3.5 h-3.5" />
                Create intervention
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowNoteModal(true)}>
                <FileText className="w-3.5 h-3.5" />
                Add note
              </Button>
              <button
                onClick={() => setShowEscalateModal(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-smooth border border-critical-200 text-critical-700 bg-white hover:bg-critical-50 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Escalate case
              </button>
            </div>
          </div>
        </div>

        <Divider className="my-4" />

        {/* Case meta grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Case Number", value: c.caseNumber, mono: true },
            { label: "Court", value: c.courtName },
            { label: "Next Hearing", value: caseHearingDate, urgent: true },
            { label: "Case Started", value: c.caseStartDate },
            { label: "Counsellor", value: c.assignedCounsellor },
            { label: "Total Sessions", value: `${c.totalSessions}` },
            { label: "Check-in Streak", value: `${c.checkInStreak} days` },
          ].map(({ label, value, mono, urgent }) => (
            <div key={label}>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-0.5">{label}</p>
              <p className={`text-sm font-semibold ${mono ? "font-mono-data" : "font-display"} ${urgent ? "text-risk-700" : "text-navy-900"}`}>
                {value}
              </p>
            </div>
          ))}
          <div>
            <label htmlFor="case-status-select" className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-0.5 block">
              Status
            </label>
            <select
              id="case-status-select"
              value={caseStatus}
              onChange={(e) => handleStatusChange(e.target.value as Case["status"])}
              className="text-sm font-semibold font-display text-navy-900 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 outline-none focus:border-navy-400 capitalize cursor-pointer"
            >
              <option value="active">Active</option>
              <option value="monitoring">Monitoring</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {(["overview", "check-ins", "interventions"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold font-display transition-smooth capitalize ${
              activeTab === t ? "bg-white shadow-sm text-navy-900" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t === "check-ins" ? "Check-ins & Voice" : t === "interventions" ? "Alerts & Interventions" : t}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="flex flex-col gap-6">
          <RiskExplanationSection caseId={c.id} />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Trend chart */}
            <div className="xl:col-span-2">
              <Card padding="lg">
                <SectionHeader
                  title="Risk Score Trend"
                  subtitle={
                    analytics && analytics.observations > 0
                      ? `Live MongoDB Analytics · ${analytics.observations} check-in${analytics.observations === 1 ? "" : "s"} · Data quality: ${analytics.data_quality}`
                      : "Last 30 days · Lower = better wellbeing"
                  }
                  action={
                    analytics && analytics.observations > 0 ? (
                      <span className="text-[11px] font-bold text-safe-700 bg-safe-50 border border-safe-200 px-2.5 py-0.5 rounded-full">
                        {analytics.trajectory}
                      </span>
                    ) : undefined
                  }
                />
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart
                    data={
                      analytics && analytics.history.length > 0
                        ? analytics.history.map((h) => ({
                            label: h.timestamp
                              ? new Date(h.timestamp).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
                              : "",
                            score: h.risk_score ?? 0,
                          }))
                        : priyaTrend
                    }
                    margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94A3B8" }} tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94A3B8" }} tickLine={false} axisLine={false} />
                    <ReferenceLine y={80} stroke="#E11D48" strokeDasharray="4 4" strokeOpacity={0.5}
                      label={{ value: "Critical", position: "insideTopRight", fontSize: 10, fill: "#E11D48" }} />
                    <ReferenceLine y={60} stroke="#EA580C" strokeDasharray="4 4" strokeOpacity={0.5}
                      label={{ value: "High", position: "insideTopRight", fontSize: 10, fill: "#EA580C" }} />
                    <ReferenceLine y={40} stroke="#D97706" strokeDasharray="4 4" strokeOpacity={0.4}
                      label={{ value: "Mod", position: "insideTopRight", fontSize: 10, fill: "#D97706" }} />
                    <Tooltip
                      contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #E2E8F0", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                      formatter={(v) => [`${v ?? ""}/100`, "Risk Score"]}
                    />
                    <Line type="monotone" dataKey="score" stroke="#1E3A8A" strokeWidth={2.5}
                      dot={{ r: 3, fill: "#1E3A8A", strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: "#1E3A8A" }} />
                  </LineChart>
                </ResponsiveContainer>
                <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-risk-600 shrink-0" />
                  <span>This score is a decision-support indicator only and does not constitute a clinical diagnosis.</span>
                </p>
              </Card>
            </div>

            {/* Domain breakdown */}
            <div className="flex flex-col gap-4">
              <Card padding="lg">
                <SectionHeader title="Domain Scores" subtitle="From latest check-in" />
                <div className="space-y-4">
                  {[
                    { label: "Mood & Emotions", score: 74 },
                    { label: "Sleep Quality", score: 68 },
                    { label: "Safety", score: 55 },
                    { label: "Social Support", score: 48 },
                    { label: "Legal Anxiety", score: 82 },
                  ].map(({ label, score }) => (
                    <div key={label}>
                      <div className="flex justify-between mb-1">
                        <span className="text-xs text-slate-600">{label}</span>
                        <span className="text-xs font-bold font-display text-slate-700">{score}</span>
                      </div>
                      <ProgressBar value={score} size="sm" />
                    </div>
                  ))}
                </div>
              </Card>

              <Card padding="lg" className="border-slate-200">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-navy-600 shrink-0" />
                  <p className="text-sm font-bold font-display text-navy-900">Factors contributing to current risk</p>
                </div>
                <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                  AI-generated decision support — counsellor review required.
                </p>
                
                <div className="space-y-4">
                  {[
                    { title: "Voice stress indicators", value: 18, color: "#E11D48", width: "90%" },
                    { title: "Negative sentiment trend", value: 14, color: "#EA580C", width: "70%" },
                    { title: "Reduced sleep", value: 11, color: "#EA580C", width: "55%" },
                    { title: "Upcoming legal milestone", value: 9, color: "#D97706", width: "45%" },
                    { title: "Reduced check-in frequency", value: 6, color: "#D97706", width: "30%" },
                    { title: "Consistent family support", value: -8, color: "#10B981", width: "40%" },
                  ].map((f, i) => (
                    <div key={i}>
                      <div className="flex items-end justify-between mb-1.5">
                        <span className="text-xs font-semibold text-navy-800">{f.title}</span>
                        <span className="text-xs font-bold font-mono-data" style={{ color: f.color }}>
                          {f.value > 0 ? '+' : ''}{f.value}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-1000" style={{ backgroundColor: f.color, width: f.width }} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          {/* Legal Case Timeline + Counsellor Notes */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <Card padding="lg">
                <SectionHeader
                  title="Legal Case Timeline"
                  subtitle="Visualizing how legal case-management data intersects with mental health markers"
                  action={
                    <Button variant="outline" size="sm" onClick={() => setShowHearingModal(true)}>
                      <Plus className="w-3.5 h-3.5" /> Add Hearing
                    </Button>
                  }
                />
                <div className="mt-4">
                  <div className="space-y-0 relative max-w-4xl">
                    <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-slate-200" />
                    {timelineEvents.map((ev, i) => (
                      <div key={i} className="relative flex items-start gap-6 pb-6 group">
                        <div className="relative z-10 w-12 h-12 rounded-full border-4 border-white flex items-center justify-center shrink-0 shadow-sm" style={{
                          backgroundColor: ev.type === 'alert' ? '#FEF2F2' : ev.type === 'health' ? '#FFFBEB' : ev.type === 'intervention' ? '#F0FDF4' : ev.future ? '#F8FAFC' : '#F1F5F9'
                        }}>
                          {ev.type === 'legal' ? (
                            <Scale className="w-5 h-5 text-navy-700" />
                          ) : ev.type === 'health' ? (
                            <TrendingUp className="w-5 h-5 text-orange-600" />
                          ) : ev.type === 'alert' ? (
                            <Sparkles className="w-5 h-5 text-critical-600" />
                          ) : (
                            <Phone className="w-5 h-5 text-safe-600" />
                          )}
                        </div>
                        <div className={`flex-1 p-4 rounded-xl border ${
                          ev.type === 'alert' ? 'border-critical-200 bg-critical-50' :
                          ev.type === 'health' ? 'border-orange-200 bg-orange-50' :
                          ev.type === 'intervention' ? 'border-safe-200 bg-safe-50' :
                          ev.highlight ? 'border-navy-300 bg-navy-50 shadow-sm' :
                          ev.future ? 'border-slate-100 bg-slate-50 opacity-60' : 'border-slate-200 bg-white hover:border-slate-300'
                        } transition-colors`}>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                            <p className={`text-sm font-bold font-display ${
                              ev.type === 'alert' ? 'text-critical-700' :
                              ev.type === 'intervention' ? 'text-safe-700' :
                              ev.type === 'health' ? 'text-orange-800' : 'text-navy-900'
                            }`}>
                              {ev.title}
                            </p>
                            <span className="text-xs font-bold text-slate-400 bg-white/60 px-2 py-0.5 rounded uppercase tracking-wider">{ev.date}</span>
                          </div>
                          <p className={`text-xs ${ev.future ? 'text-slate-400' : 'text-slate-600'} leading-relaxed`}>{ev.desc}</p>
                          {ev.type === 'legal' && (
                            <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mt-2 border-t border-black/5 pt-1 w-fit">
                              Case-management data
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>

            <div>
              <Card padding="lg">
                <SectionHeader
                  title="Counsellor Notes"
                  subtitle={`${notes.length} clinical note${notes.length === 1 ? "" : "s"}`}
                  action={
                    <Button variant="secondary" size="sm" onClick={() => setShowNoteModal(true)}>
                      <Plus className="w-3.5 h-3.5" /> Add
                    </Button>
                  }
                />
                <div className="space-y-3 mt-2 max-h-[520px] overflow-y-auto">
                  {notes.map((n) => (
                    <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">{n.content}</p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-1.5">
                        {n.created_at
                          ? new Date(n.created_at).toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Just now"}
                      </p>
                    </div>
                  ))}
                  {notes.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-6">No notes recorded yet.</p>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {activeTab === "check-ins" && (
        <div className="space-y-4">
          <Card padding="lg" className="border-navy-100 bg-navy-50/50">
            <SectionHeader title="Voice Analysis Trend" subtitle="Emotional markers detected across recent audio check-ins" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mt-2">
              <div className="bg-white p-3 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-500 font-semibold mb-1">Speech Rate</p>
                <p className="text-sm font-bold text-navy-900">Elevated (140 wpm)</p>
                <p className="text-xs text-risk-600 mt-1">↑ 12% vs baseline</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-500 font-semibold mb-1">Vocal Tremor</p>
                <p className="text-sm font-bold text-navy-900">Detected</p>
                <p className="text-xs text-risk-600 mt-1">Moderate intensity</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-500 font-semibold mb-1">Pitch Variance</p>
                <p className="text-sm font-bold text-navy-900">Reduced</p>
                <p className="text-xs text-slate-400 mt-1">Suggests fatigue</p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-500 font-semibold mb-1">Overall Sentiment</p>
                <p className="text-sm font-bold text-navy-900">Negative</p>
                <p className="text-xs text-slate-400 mt-1">Consistent 3 days</p>
              </div>
            </div>
          </Card>

          <SectionHeader title="Recent Check-ins" subtitle="Chronological history of text and voice interactions" className="mt-6 mb-2" />
          
          {counsellorSessions.map((s) => (
            <Card key={s.id} padding="lg">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.mode === "voice" ? "bg-navy-50 text-navy-700" : "bg-slate-100 text-slate-600"}`}>
                    {s.mode === "voice" ? <Mic className="w-5 h-5" /> : <ClipboardList className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold font-display text-navy-900">
                      {new Date(s.date).toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}
                    </p>
                    <p className="text-xs text-slate-500 capitalize">{s.mode} check-in · {s.duration}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-xl font-bold font-display text-navy-900">{s.riskScore}</p>
                    <RiskBadge level={s.riskLevel} size="sm" />
                  </div>
                </div>
              </div>

              <Divider className="my-3" />

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Key Findings</p>
                  <ul className="space-y-1">
                    {s.keyFindings.map((f, i) => (
                      <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-navy-400 mt-1.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">AI Summary</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{s.aiSummary}</p>
                  <p className="text-xs text-slate-400 mt-1">Decision-support indicator only.</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === "interventions" && (
        <div className="flex flex-col gap-6">
          {/* Quick Actions */}
          <Card padding="lg">
            <SectionHeader title="Create Intervention" subtitle="Initiate a new action for this beneficiary" />
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mt-4">
              {[
                { Icon: Phone, label: "Contact beneficiary", action: () => setShowContact(true) },
                { Icon: Calendar, label: "Schedule counselling", action: () => setShowSchedule(true) },
                { Icon: Building2, label: "Refer to support", action: () => openInterventionWithPreset("Refer to mental-health support") },
                { Icon: Scale, label: "Request legal aid", action: () => openInterventionWithPreset("Request legal aid") },
                { Icon: AlertTriangle, label: "Escalate to authority", action: () => setShowEscalateModal(true) },
                { Icon: FileText, label: "Record intervention", action: () => openInterventionWithPreset("Record intervention") },
              ].map(({ Icon, label, action }, i) => (
                <button
                  key={i}
                  onClick={action}
                  className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-navy-400 hover:bg-navy-50 transition-smooth text-center gap-2.5 cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-lg bg-navy-50 text-navy-700 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-navy-900 leading-tight uppercase tracking-wider">{label}</span>
                </button>
              ))}
            </div>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            {/* Active Interventions */}
            <Card padding="lg">
              <SectionHeader title="Active Interventions" subtitle={`${activeInterventions.length} pending or in progress`} />
              <div className="space-y-4 mt-4">
                {activeInterventions.map((inv) => (
                  <div key={inv.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold font-display text-navy-900">{inv.type}</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        inv.status === 'Pending' ? 'bg-orange-100 text-orange-700' : 'bg-navy-100 text-navy-700'
                      }`}>{inv.status}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Priority</span>
                        <span className={`text-xs font-bold ${inv.priority === 'High' ? 'text-risk-600' : 'text-orange-600'}`}>{inv.priority}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Date</span>
                        <span className="text-xs font-bold text-slate-700">{inv.date}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Assigned to</span>
                        <span className="text-xs font-bold text-slate-700">{inv.assigned}</span>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-100 mb-3">
                      <span className="font-semibold text-slate-800">Notes: </span>{inv.notes}
                    </div>

                    <button
                      onClick={() => handleCompleteIntervention(inv.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-safe-700 bg-safe-50 hover:bg-safe-100 border border-safe-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Completed
                    </button>
                  </div>
                ))}
                {activeInterventions.length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-6">No active interventions. Use Quick Actions above to initiate one.</p>
                )}
              </div>
            </Card>

            {/* Intervention History Timeline */}
            <Card padding="lg">
              <SectionHeader title="Intervention History" subtitle={`${completedInterventions.length} completed actions`} />
              <div className="space-y-0 relative mt-4">
                <div className="absolute left-[11px] top-2 bottom-6 w-0.5 bg-slate-200" />
                {completedInterventions.map((inv) => (
                  <div key={inv.id} className="flex gap-4 relative pb-6 group">
                    <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white shrink-0 mt-0.5 relative z-10 flex items-center justify-center shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-safe-500" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-bold font-display text-navy-900">{inv.type}</p>
                        <span className="text-[10px] font-bold bg-safe-100 text-safe-700 px-2 py-0.5 rounded uppercase tracking-wider">{inv.status}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 mb-2">
                        <span className="text-xs text-slate-500"><span className="font-semibold">Priority:</span> {inv.priority}</span>
                        <span className="text-xs text-slate-500"><span className="font-semibold">Assigned:</span> {inv.assigned}</span>
                        <span className="text-xs text-slate-500"><span className="font-semibold">Date:</span> {inv.date}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">{inv.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* AI Modal */}
      <Modal open={showAI} onClose={() => setShowAI(false)} title="AI Risk Explanation" maxWidth="max-w-xl">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-navy-50 rounded-xl">
            <RiskGauge score={caseRiskScore} size={64} />
            <div>
              <p className="text-lg font-bold font-display text-navy-900">Score: {caseRiskScore}/100</p>
              <RiskBadge level={caseRiskLevel} />
            </div>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {counsellorSessions[0].aiSummary}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
            <AlertTriangle className="w-3.5 h-3.5 text-risk-600 shrink-0" />
            <span>This is an AI-generated decision-support indicator. It must not be used as a substitute for professional clinical assessment.</span>
          </p>
          <Button variant="primary" fullWidth onClick={() => setShowAI(false)}>Close</Button>
        </div>
      </Modal>

      {/* Schedule Modal */}
      <Modal open={showSchedule} onClose={() => setShowSchedule(false)} title="Schedule Counselling Session">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {["Today, 2:00 PM", "Today, 4:00 PM", "Fri Sep 6, 10:00 AM", "Fri Sep 6, 2:00 PM", "Mon Sep 9, 11:00 AM", "Mon Sep 9, 3:00 PM"].map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={`p-3 text-sm border rounded-xl text-left font-semibold transition-smooth ${
                  selectedSlot === slot
                    ? "border-navy-600 bg-navy-50 text-navy-900 ring-2 ring-navy-200"
                    : "border-slate-200 hover:border-navy-400 hover:bg-navy-50 text-navy-900"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Session Focus (optional)</label>
            <textarea
              rows={2}
              placeholder="e.g. Pre-hearing grounding and safety plan review"
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="primary" size="md" className="flex-1" onClick={handleConfirmSchedule}>
              Confirm Session
            </Button>
            <Button variant="outline" size="md" onClick={() => setShowSchedule(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Contact Beneficiary Modal */}
      <Modal open={showContact} onClose={() => setShowContact(false)} title="Contact Beneficiary">
        <form onSubmit={handleContactSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(["Phone Call", "Check-in Prompt", "SMS Outreach"] as const).map((channel) => (
              <button
                key={channel}
                type="button"
                onClick={() => setContactChannel(channel)}
                className={`p-2.5 text-xs font-bold rounded-xl border transition-smooth ${
                  contactChannel === channel
                    ? "border-navy-600 bg-navy-50 text-navy-900"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {channel}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Outreach Summary</label>
            <textarea
              rows={3}
              required
              placeholder="Summarize outreach outcome or safety check..."
              value={contactSummary}
              onChange={(e) => setContactSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              Log Outreach
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setShowContact(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Intervention Modal */}
      <Modal open={showInterventionModal} onClose={() => setShowInterventionModal(false)} title="Create Intervention">
        <form onSubmit={handleCreateIntervention} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Intervention Type</label>
            <select
              value={invType}
              onChange={(e) => setInvType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-navy-300"
            >
              <option value="Refer to mental-health support">Refer to mental-health support</option>
              <option value="Request legal aid">Request legal aid</option>
              <option value="Safety plan review">Safety plan review</option>
              <option value="Record intervention">Record intervention</option>
              <option value="Family support coordination">Family support coordination</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
              <select
                value={invPriority}
                onChange={(e) => setInvPriority(e.target.value as "High" | "Moderate" | "Low")}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-navy-300"
              >
                <option value="High">High</option>
                <option value="Moderate">Moderate</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Assigned To</label>
              <input
                type="text"
                value={invAssignee}
                onChange={(e) => setInvAssignee(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Action Notes</label>
            <textarea
              rows={3}
              required
              placeholder="Describe next steps and coordination details..."
              value={invNotes}
              onChange={(e) => setInvNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              Create Intervention
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setShowInterventionModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Note Modal */}
      <Modal open={showNoteModal} onClose={() => setShowNoteModal(false)} title="Add Counsellor Note">
        <form onSubmit={handleAddNoteSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Clinical / Case Note</label>
            <textarea
              rows={4}
              required
              placeholder="Enter objective observations, coping progress, or follow-up actions..."
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" size="md" loading={savingNote} className="flex-1">
              Save Note
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setShowNoteModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Escalate Case Modal */}
      <Modal open={showEscalateModal} onClose={() => setShowEscalateModal(false)} title="Escalate Case">
        <form onSubmit={handleEscalateSubmit} className="space-y-4">
          <div className="p-3 rounded-xl bg-critical-50 border border-critical-200 text-xs text-critical-700 leading-relaxed">
            Escalating marks this case as <strong>Critical</strong>, raises an active high-priority alert, and records an audit note.
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Escalate To</label>
            <select
              value={escalateTarget}
              onChange={(e) => setEscalateTarget(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-critical-300"
            >
              <option value="District Crisis Authority">District Crisis Authority</option>
              <option value="Senior Clinical Supervisor">Senior Clinical Supervisor</option>
              <option value="Emergency Legal Aid Desk">Emergency Legal Aid Desk</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Escalation Reason *</label>
            <textarea
              rows={3}
              required
              minLength={3}
              placeholder="Provide reason for immediate escalation..."
              value={escalateReason}
              onChange={(e) => setEscalateReason(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-critical-300"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="danger" size="md" loading={escalating} className="flex-1">
              Confirm Escalation
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setShowEscalateModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Hearing Modal */}
      <Modal open={showHearingModal} onClose={() => setShowHearingModal(false)} title="Schedule Legal Hearing">
        <form onSubmit={handleAddHearingSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Hearing Date *</label>
              <input
                type="date"
                required
                value={hearingDateInput}
                onChange={(e) => setHearingDateInput(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Hearing Type *</label>
              <input
                type="text"
                required
                value={hearingTypeInput}
                onChange={(e) => setHearingTypeInput(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Court</label>
            <input
              type="text"
              value={hearingCourtInput}
              onChange={(e) => setHearingCourtInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Preparation Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Pre-hearing check-in 48h prior"
              value={hearingNotesInput}
              onChange={(e) => setHearingNotesInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              Add Hearing
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setShowHearingModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function RiskExplanationSection({ caseId }: { caseId: string }) {
  const [data, setData] = useState<ExplainabilityResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getCaseExplanation(caseId)
      .then(setData)
      .catch((e) => {
        console.error(e);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, [caseId]);

  if (loading) return <div className="p-4 text-slate-500">Loading risk explanation...</div>;
  if (error || !data) return <div className="p-4 text-slate-500">Note: API Risk explanation data not available for this sample case.</div>;

  return (
    <Card padding="lg" className="border-purple-100 bg-purple-50/50">
      <SectionHeader title="Phase 3F: AI Decision Support" subtitle="Deterministically derived explainability" />
      <div className="mt-4 space-y-6">
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Current Assessment</h4>
          <p className="text-sm text-slate-700">
            <strong>Score:</strong> {data.risk_score} (Level: {data.risk_level}) <br/>
            <strong>Reliability:</strong> {data.reliability}
          </p>
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Why this score</h4>
          <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
            {data.top_contributing_factors.map((f, i) => (
              <li key={i}><strong>{f.domain.replace('_', ' ')}:</strong> {f.reason} ({f.contribution_level})</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Multimodal Signals</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.modality_contributions.map((m, i) => (
              <div key={i} className="bg-white p-3 rounded shadow-sm border border-slate-100">
                <strong className="capitalize text-navy-800">{m.modality}</strong>
                <p className="text-xs text-slate-500 mt-1">{m.availability}</p>
                {m.availability === 'Available' && <p className="text-xs text-slate-600">Contribution: {m.contribution}</p>}
                <p className="text-xs text-slate-600 mt-1">{m.reason}</p>
              </div>
            ))}
          </div>
        </div>
        {data.temporal_summary && (
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trajectory</h4>
            <p className="text-sm text-slate-700">
              <strong>Trend:</strong> {data.temporal_summary.trend.toUpperCase()} <br/>
              <strong>Status:</strong> {data.temporal_summary.early_warning_status.toUpperCase()} <br/>
              <strong>Explanation:</strong> {data.temporal_summary.explanation}
            </p>
          </div>
        )}
        <div>
           <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Data Quality</h4>
           <p className="text-sm text-slate-700">
             {data.missing_modalities.length > 0 && <span>Missing: {data.missing_modalities.join(', ')}<br/></span>}
             {data.conflicting_modalities && <span className="text-orange-600 font-semibold">Conflict Detected: Signals show disagreement.<br/></span>}
             {!data.conflicting_modalities && data.missing_modalities.length === 0 && <span>All signals available and consistent.</span>}
           </p>
        </div>
        <div className="bg-blue-50 p-3 rounded border border-blue-100">
          <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-1">Counsellor Review Guidance</h4>
          <p className="text-sm text-blue-900">{data.human_review_note}</p>
        </div>
        <div className="bg-slate-100 p-3 rounded border border-slate-200">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Limitations</h4>
          <p className="text-xs text-slate-600 leading-relaxed">{data.limitations}</p>
        </div>
      </div>
    </Card>
  );
}
