"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Download,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Table2,
  LayoutGrid,
  RotateCcw,
} from "lucide-react";
import {
  Card,
  RiskBadge,
  TrendChip,
  Avatar,
  RiskGauge,
  Modal,
  Button,
} from "../../components/ds";
import { cases as initialCases, type Case, type RiskLevel } from "../../data/sampleData";
import { createCase, getCases } from "../../services/counsellor";

interface CasesPageProps {
  onSelectCase: (id: string) => void;
}

function getBeneficiaryCode(c: Case): string {
  const suffix = c.caseNumber.split("/").pop() || c.id.split("-").pop() || c.id;
  return `BEN-${suffix}`;
}

function getStatusBadgeClass(status: Case["status"]): string {
  if (status === "resolved") {
    return "bg-safe-50 text-safe-700 ring-1 ring-inset ring-safe-200";
  }
  if (status === "monitoring") {
    return "bg-risk-50 text-risk-700 ring-1 ring-inset ring-risk-200";
  }
  return "bg-navy-50 text-navy-700 ring-1 ring-inset ring-navy-200";
}

export default function CasesPage({ onSelectCase }: CasesPageProps) {
  const [caseList, setCaseList] = useState<Case[]>(initialCases);
  const [isLiveCaseload, setIsLiveCaseload] = useState(false);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<"all" | RiskLevel>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | Case["status"]>("all");
  const [dateFilter, setDateFilter] = useState("");
  const [eventFilter, setEventFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"risk-desc" | "risk-asc" | "hearing-asc" | "checkin-desc">("risk-desc");
  const [view, setView] = useState<"table" | "cards">("table");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add Case Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [newCaseNumber, setNewCaseNumber] = useState("");
  const [newCaseType, setNewCaseType] = useState("Domestic Violence");
  const [newCourtName, setNewCourtName] = useState("");
  const [newCity, setNewCity] = useState("Mumbai");
  const [newRiskLevel, setNewRiskLevel] = useState<RiskLevel>("moderate");
  const [newHearingDate, setNewHearingDate] = useState("");
  const [newLanguage, setNewLanguage] = useState("Hindi");

  useEffect(() => {
    getCases()
      .then((remote) => {
        if (!Array.isArray(remote) || remote.length === 0) return;
        const mapped: Case[] = remote.map((r) => {
          const caseNum = r.caseNumber || r.id;
          const normalizedRisk = (r.riskLevel?.toLowerCase() || "stable") as RiskLevel;
          const normalizedTrend =
            r.trend === "worsening" || r.trend === "declining"
              ? "declining"
              : r.trend === "improving"
              ? "improving"
              : "stable";
          const normalizedStatus = (
            r.status === "monitoring" || r.status === "resolved" ? r.status : "active"
          ) as Case["status"];
          return {
            id: r.id,
            caseNumber: caseNum,
            victimName: "Anonymized Beneficiary",
            victimAge: 30,
            gender: "Female",
            caseType: r.caseType || "Support Case",
            courtName: r.court || "District Court",
            assignedCounsellor: "Dr. Meera Iyer",
            riskScore: r.riskScore ?? 25,
            riskLevel: ["stable", "moderate", "high", "critical"].includes(normalizedRisk)
              ? normalizedRisk
              : "stable",
            lastCheckIn: new Date().toISOString().slice(0, 10),
            nextCheckIn: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
            checkInStreak: r.streak ?? 0,
            totalSessions: 1,
            caseStartDate: new Date().toISOString().slice(0, 10),
            hearingDate: r.nextSession ? r.nextSession.slice(0, 10) : "TBD",
            language: "Hindi",
            city: r.city || "Mumbai",
            status: normalizedStatus,
            trend: normalizedTrend,
            alertCount: 0,
          };
        });
        setCaseList(mapped);
        setIsLiveCaseload(true);
      })
      .catch(() => {
        // Offline/demo mode keeps sampleData cases
      });
  }, []);

  const caseTypes = useMemo(
    () => Array.from(new Set(caseList.map((c) => c.caseType))).sort(),
    [caseList]
  );

  const hasActiveFilters =
    search !== "" ||
    riskFilter !== "all" ||
    statusFilter !== "all" ||
    dateFilter !== "" ||
    eventFilter !== "all";

  const resetFilters = () => {
    setSearch("");
    setRiskFilter("all");
    setStatusFilter("all");
    setDateFilter("");
    setEventFilter("all");
  };

  const filtered = useMemo(() => {
    return caseList
      .filter((c) => {
        const q = search.trim().toLowerCase();
        const searchOk =
          !q ||
          c.victimName.toLowerCase().includes(q) ||
          c.caseNumber.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.caseType.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q);
        const riskOk = riskFilter === "all" || c.riskLevel === riskFilter;
        const statusOk = statusFilter === "all" || c.status === statusFilter;
        const eventOk = eventFilter === "all" || c.caseType === eventFilter;
        const dateOk =
          !dateFilter ||
          c.lastCheckIn >= dateFilter ||
          (c.hearingDate !== "TBD" && c.hearingDate >= dateFilter);
        return searchOk && riskOk && statusOk && eventOk && dateOk;
      })
      .sort((a, b) => {
        if (sortBy === "risk-desc") return b.riskScore - a.riskScore;
        if (sortBy === "risk-asc") return a.riskScore - b.riskScore;
        if (sortBy === "hearing-asc") return a.hearingDate.localeCompare(b.hearingDate);
        return b.lastCheckIn.localeCompare(a.lastCheckIn);
      });
  }, [caseList, search, riskFilter, statusFilter, eventFilter, dateFilter, sortBy]);

  const handleExportCsv = () => {
    const headers = [
      "Beneficiary ID",
      "Case Number",
      "Case Type",
      "Risk Level",
      "Risk Score",
      "Trend",
      "Status",
      "City",
      "Last Check-in",
      "Next Hearing",
    ];
    const escapeCsv = (val: string | number) => {
      const s = String(val);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = filtered.map((c) =>
      [
        getBeneficiaryCode(c),
        c.caseNumber,
        c.caseType,
        c.riskLevel,
        c.riskScore,
        c.trend,
        c.status,
        c.city,
        c.lastCheckIn,
        c.hearingDate,
      ]
        .map(escapeCsv)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mindsafe-cases-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setFeedback(`Exported ${filtered.length} case${filtered.length === 1 ? "" : "s"} to CSV.`);
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedNumber = newCaseNumber.trim();
    if (!trimmedNumber) {
      setFormError("Case number is required.");
      return;
    }
    if (caseList.some((c) => c.caseNumber.toLowerCase() === trimmedNumber.toLowerCase())) {
      setFormError("A case with this case number already exists.");
      return;
    }

    const defaultScoreMap: Record<RiskLevel, number> = {
      stable: 20,
      moderate: 52,
      high: 74,
      critical: 88,
    };

    setSubmitting(true);
    setFormError(null);
    const today = new Date().toISOString().slice(0, 10);

    try {
      await createCase({
        case_number: trimmedNumber,
        case_type: newCaseType,
        court: newCourtName.trim() || `Family Court, ${newCity}`,
        city: newCity,
        risk_level: newRiskLevel,
        risk_score: defaultScoreMap[newRiskLevel],
        status: "active",
        next_hearing_date: newHearingDate || undefined,
      });
    } catch {
      // Fallback to local state creation when backend is offline or unauthenticated
    }

    const created: Case = {
      id: `c-${Date.now()}`,
      caseNumber: trimmedNumber,
      victimName: "Anonymized Beneficiary",
      victimAge: 30,
      gender: "Female",
      caseType: newCaseType,
      courtName: newCourtName.trim() || `Family Court, ${newCity}`,
      assignedCounsellor: "Dr. Meera Iyer",
      riskScore: defaultScoreMap[newRiskLevel],
      riskLevel: newRiskLevel,
      lastCheckIn: today,
      nextCheckIn: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      checkInStreak: 0,
      totalSessions: 0,
      caseStartDate: today,
      hearingDate: newHearingDate || "TBD",
      language: newLanguage,
      city: newCity,
      status: "active",
      trend: "stable",
      alertCount: newRiskLevel === "critical" || newRiskLevel === "high" ? 1 : 0,
    };

    setCaseList((prev) => [created, ...prev]);
    setSubmitting(false);
    setShowAddModal(false);
    setNewCaseNumber("");
    setNewCourtName("");
    setNewHearingDate("");
    setFeedback(`Case ${created.caseNumber} created and added to your caseload.`);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold font-display text-navy-950">All Cases</h1>
            {isLiveCaseload && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-safe-700 bg-safe-50 border border-safe-200 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-safe-500" />
                Live Atlas Caseload
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {filtered.length} of {caseList.length} cases shown
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
          <Button variant="primary" size="sm" onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" />
            Add New Case
          </Button>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-safe-50 border border-safe-200 text-safe-700 text-sm font-medium">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {feedback}
          </span>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs font-bold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}
      <Card padding="md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Case ID, city, or type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-500 transition-smooth placeholder-slate-400 font-medium"
            />
          </div>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value as "all" | RiskLevel)}
            className="text-xs sm:text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2 bg-slate-50 focus:bg-white text-slate-700 outline-none focus:border-navy-500 cursor-pointer"
          >
            <option value="all">All Risk Levels</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="moderate">Moderate</option>
            <option value="stable">Stable</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter from date"
            className="text-xs sm:text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2 bg-slate-50 focus:bg-white text-slate-700 outline-none focus:border-navy-500 cursor-pointer"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | Case["status"])}
            className="text-xs sm:text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2 bg-slate-50 focus:bg-white text-slate-700 outline-none focus:border-navy-500 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="monitoring">Monitoring</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="text-xs sm:text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2 bg-slate-50 focus:bg-white text-slate-700 outline-none focus:border-navy-500 cursor-pointer"
          >
            <option value="all">All Case Types</option>
            {caseTypes.map((ct) => (
              <option key={ct} value={ct}>{ct}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="text-xs sm:text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2 bg-slate-50 focus:bg-white text-slate-700 outline-none focus:border-navy-500 cursor-pointer"
          >
            <option value="risk-desc">Sort: Highest Risk</option>
            <option value="risk-asc">Sort: Lowest Risk</option>
            <option value="hearing-asc">Sort: Next Hearing</option>
            <option value="checkin-desc">Sort: Latest Check-in</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-navy-700 bg-navy-50 hover:bg-navy-100 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}

          {/* View toggle */}
          <div className="flex bg-slate-100 rounded-xl p-0.5 shrink-0 ml-auto border border-slate-200/70">
            <button
              onClick={() => setView("table")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-smooth cursor-pointer ${
                view === "table" ? "bg-white shadow-2xs text-navy-900" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              Table
            </button>
            <button
              onClick={() => setView("cards")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-smooth cursor-pointer ${
                view === "cards" ? "bg-white shadow-2xs text-navy-900" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Cards
            </button>
          </div>
        </div>
      </Card>

      {/* Table view */}
      {view === "table" ? (
        <Card padding="lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px]">
              <thead>
                <tr className="border-b border-slate-100">
                  {[
                    "Case ID",
                    "Beneficiary",
                    "Risk Level",
                    "Risk Trend",
                    "Last Check-in",
                    "Upcoming Event",
                    "Assigned Counsellor",
                    "Status",
                    "Action",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-[11px] font-bold text-slate-500 text-left pb-3 pr-4 uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const benCode = getBeneficiaryCode(c);
                  return (
                    <tr
                      key={c.id}
                      onClick={() => onSelectCase(c.id)}
                      className="border-b border-slate-100/80 last:border-0 hover:bg-navy-50/40 cursor-pointer transition-smooth"
                    >
                      <td className="py-3.5 pr-4">
                        <span className="text-xs font-mono-data text-navy-800 font-semibold bg-slate-100 px-2 py-0.5 rounded whitespace-nowrap">
                          {c.caseNumber}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-navy-50 text-navy-700 flex items-center justify-center text-xs font-bold">
                            {benCode.replace("BEN-", "").slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-navy-950 font-display whitespace-nowrap">
                              {benCode}
                            </p>
                            <p className="text-xs text-slate-500">Anonymized · {c.city}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <RiskBadge level={c.riskLevel} size="sm" />
                      </td>
                      <td className="py-3.5 pr-4">
                        <TrendChip trend={c.trend} />
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="text-xs text-slate-600 whitespace-nowrap">{c.lastCheckIn}</span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="text-xs text-risk-700 font-semibold whitespace-nowrap">
                          {c.hearingDate}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="text-xs text-slate-600 whitespace-nowrap">
                          {c.assignedCounsellor}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${getStatusBadgeClass(
                            c.status
                          )}`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <button className="text-xs font-bold text-navy-700 hover:text-navy-900 bg-navy-50 hover:bg-navy-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
                          View Profile
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      <Search className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm font-medium text-slate-600">No cases match your filters</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <Card key={c.id} padding="lg" hoverable onClick={() => onSelectCase(c.id)}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <Avatar name={c.victimName} />
                  <div>
                    <p className="text-sm font-bold font-display text-navy-950">{c.victimName}</p>
                    <p className="text-xs text-slate-500">
                      {c.victimAge} yrs · {c.city}
                    </p>
                  </div>
                </div>
                <RiskGauge score={c.riskScore} size={56} />
              </div>

              <div className="flex flex-wrap gap-1.5 mb-3">
                <RiskBadge level={c.riskLevel} size="sm" />
                <TrendChip trend={c.trend} />
                <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-medium">
                  {c.caseType}
                </span>
              </div>

              <div className="text-xs text-slate-500 space-y-1.5 border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span>Case No.</span>
                  <span className="font-mono-data text-navy-800 font-semibold">{c.caseNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Last Check-in</span>
                  <span className="text-slate-700">{c.lastCheckIn}</span>
                </div>
                <div className="flex justify-between">
                  <span>Next Hearing</span>
                  <span className="text-risk-700 font-semibold">{c.hearingDate}</span>
                </div>
              </div>

              {c.alertCount > 0 && (
                <div className="mt-3 inline-flex items-center gap-1.5 bg-critical-50 text-critical-700 ring-1 ring-inset ring-critical-200 text-xs font-semibold px-3 py-1.5 rounded-xl w-full">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {c.alertCount} active alert{c.alertCount > 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Add New Case Modal */}
      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Anonymized Case">
        <form onSubmit={handleCreateCase} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-critical-50 border border-critical-200 text-xs font-semibold text-critical-700">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Case Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. DV/MH/2026/0912"
                value={newCaseNumber}
                onChange={(e) => setNewCaseNumber(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Case Type</label>
              <select
                value={newCaseType}
                onChange={(e) => setNewCaseType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-navy-300"
              >
                <option value="Domestic Violence">Domestic Violence</option>
                <option value="Sexual Violence">Sexual Violence</option>
                <option value="Harassment">Harassment</option>
                <option value="Child Protection">Child Protection</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">City / District</label>
              <input
                type="text"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Court</label>
              <input
                type="text"
                placeholder="e.g. Family Court, Mumbai"
                value={newCourtName}
                onChange={(e) => setNewCourtName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Initial Risk Level</label>
              <select
                value={newRiskLevel}
                onChange={(e) => setNewRiskLevel(e.target.value as RiskLevel)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-navy-300"
              >
                <option value="stable">Stable</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Next Hearing Date</label>
              <input
                type="date"
                value={newHearingDate}
                onChange={(e) => setNewHearingDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Preferred Language</label>
              <select
                value={newLanguage}
                onChange={(e) => setNewLanguage(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-navy-300"
              >
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
                <option value="Tamil">Tamil</option>
                <option value="Kannada">Kannada</option>
                <option value="Bengali">Bengali</option>
                <option value="Marathi">Marathi</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="submit" variant="primary" size="md" loading={submitting} className="flex-1">
              Create Case
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
