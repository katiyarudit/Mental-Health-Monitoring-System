"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Users,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal,
  RotateCcw,
  CalendarClock,
  ChevronRight,
  Activity,
} from "lucide-react";
import {
  StatCard,
  AlertCard,
  Card,
  SectionHeader,
  RiskBadge,
  TrendChip,
  Avatar,
  RiskGauge,
} from "../../components/ds";
import { cases, alerts, weeklyCheckIns } from "../../data/sampleData";
import { getDashboardSummary, type DashboardSummary } from "../../services/counsellor";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

interface OverviewPageProps {
  onSelectCase: (id: string) => void;
  onGoAlerts: () => void;
  onViewAllCases?: () => void;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function OverviewPage({ onSelectCase, onGoAlerts, onViewAllCases }: OverviewPageProps) {
  const [alertList, setAlertList] = useState(alerts);
  const [districtFilter, setDistrictFilter] = useState("all");
  const [riskFilter, setRiskFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [liveSummary, setLiveSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    getDashboardSummary()
      .then(setLiveSummary)
      .catch(() => {
        // Offline / demo fallback: silently rely on local sample data
      });
  }, []);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    []
  );

  const districts = useMemo(
    () => Array.from(new Set(cases.map((c) => c.city))).sort(),
    []
  );

  const hasActiveFilters =
    districtFilter !== "all" ||
    riskFilter !== "all" ||
    statusFilter !== "all" ||
    dateFilter !== "";

  const resetFilters = () => {
    setDistrictFilter("all");
    setRiskFilter("all");
    setStatusFilter("all");
    setDateFilter("");
  };

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      if (districtFilter !== "all" && c.city !== districtFilter) return false;
      if (riskFilter !== "all" && c.riskLevel !== riskFilter) return false;
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (dateFilter && c.lastCheckIn < dateFilter && c.hearingDate < dateFilter) return false;
      return true;
    });
  }, [districtFilter, riskFilter, statusFilter, dateFilter]);

  const filteredCaseIds = useMemo(() => new Set(filteredCases.map((c) => c.id)), [filteredCases]);

  const unresolvedAlerts = alertList.filter(
    (a) => !a.isResolved && (!hasActiveFilters || filteredCaseIds.has(a.caseId))
  );
  const criticalCases = filteredCases.filter(
    (c) => c.riskLevel === "critical" || c.riskLevel === "high"
  );

  const dynamicDistribution = useMemo(() => {
    const counts = { stable: 0, moderate: 0, high: 0, critical: 0 };
    for (const c of filteredCases) {
      counts[c.riskLevel] += 1;
    }
    return [
      { name: "Stable", value: counts.stable, color: "#16A34A" },
      { name: "Moderate", value: counts.moderate, color: "#D97706" },
      { name: "High", value: counts.high, color: "#EA580C" },
      { name: "Critical", value: counts.critical, color: "#E11D48" },
    ];
  }, [filteredCases]);

  const statCounts = useMemo(() => {
    const total = hasActiveFilters
      ? filteredCases.length
      : (liveSummary?.total_active_cases ?? filteredCases.length);
    const criticalAndHigh = filteredCases.filter(
      (c) => c.riskLevel === "critical" || c.riskLevel === "high"
    ).length;
    const moderate = filteredCases.filter((c) => c.riskLevel === "moderate").length;
    const stable = filteredCases.filter((c) => c.riskLevel === "stable").length;
    return { total, criticalAndHigh, moderate, stable };
  }, [filteredCases, hasActiveFilters, liveSummary]);

  const markResolved = (id: string) => {
    setAlertList((prev) => prev.map((a) => (a.id === id ? { ...a, isResolved: true } : a)));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page title */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold font-display text-navy-950">
            {getTimeGreeting()}, Counsellor
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {todayFormatted} ·{" "}
            {hasActiveFilters
              ? `${filteredCases.length} matching cases`
              : "All cases under your supervision"}
          </p>
        </div>
        {liveSummary && (
          <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-safe-50 text-safe-700 border border-safe-200">
            <span className="w-2 h-2 rounded-full bg-safe-500 animate-pulse" />
            Live API Connected ({liveSummary.open_alerts} open alerts)
          </span>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Total Active Cases"
          value={statCounts.total}
          sub={`Across ${districts.length} districts`}
          icon={<Users className="w-5 h-5" />}
          color="navy"
        />
        <StatCard
          label="Critical & High Risk"
          value={statCounts.criticalAndHigh}
          sub="Requires immediate review"
          icon={<ShieldAlert className="w-5 h-5" />}
          color="critical"
          trend="up"
          trendValue={`${liveSummary?.open_alerts ?? unresolvedAlerts.length} open alerts`}
        />
        <StatCard
          label="Needs Attention"
          value={statCounts.moderate}
          sub="Monitoring closely (Moderate)"
          icon={<AlertTriangle className="w-5 h-5" />}
          color="risk"
          trend="neutral"
          trendValue="Pre-hearing watch"
        />
        <StatCard
          label="Stable"
          value={statCounts.stable}
          sub="Doing well"
          icon={<CheckCircle2 className="w-5 h-5" />}
          color="safe"
          trend="down"
          trendValue={`${liveSummary?.cases_improving ?? filteredCases.filter((c) => c.trend === "improving").length} improving`}
        />
      </div>

      {/* Global Filters */}
      <div className="flex flex-wrap items-center gap-2.5 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2 text-slate-500 pl-2 pr-1">
          <SlidersHorizontal className="w-4 h-4 text-navy-600" />
          <span className="text-xs font-bold uppercase tracking-wider">Filters</span>
        </div>
        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium rounded-xl px-3.5 py-2 outline-none focus:border-navy-500 focus:bg-white transition-colors cursor-pointer"
        >
          <option value="all">All Districts</option>
          {districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium rounded-xl px-3.5 py-2 outline-none focus:border-navy-500 focus:bg-white transition-colors cursor-pointer"
        >
          <option value="all">All Risk Levels</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="moderate">Moderate</option>
          <option value="stable">Stable</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium rounded-xl px-3.5 py-2 outline-none focus:border-navy-500 focus:bg-white transition-colors cursor-pointer"
        >
          <option value="all">All Case Statuses</option>
          <option value="active">Active</option>
          <option value="monitoring">Monitoring</option>
          <option value="resolved">Resolved</option>
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter from date"
          className="bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium rounded-xl px-3.5 py-2 outline-none focus:border-navy-500 focus:bg-white transition-colors cursor-pointer"
        />
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 bg-navy-50 hover:bg-navy-100 px-3 py-2 rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Upcoming Legal Milestones */}
      <Card padding="lg">
        <SectionHeader
          title="Upcoming Legal Milestones"
          subtitle="Cases with hearings in the next 14 days — click any row to open the case profile"
          action={
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 bg-navy-50 px-2.5 py-1 rounded-full">
              <CalendarClock className="w-3.5 h-3.5" />
              Pre-hearing priority
            </span>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-slate-100">
                {["Case ID", "Upcoming Event", "Days Left", "Current Risk", "Trend", "Suggested Action", ""].map((h) => (
                  <th
                    key={h}
                    className="text-[11px] font-bold text-slate-500 text-left pb-3 pr-4 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                {
                  id: "MH-2026-0041",
                  event: "Final hearing",
                  days: 5,
                  risk: "high" as const,
                  trend: "declining" as const,
                  action: "Schedule proactive counselling session before hearing",
                },
                {
                  id: "MH-2026-0028",
                  event: "Cross-examination",
                  days: 8,
                  risk: "critical" as const,
                  trend: "declining" as const,
                  action: "Immediate counsellor contact + safety protocol review",
                },
                {
                  id: "MH-2026-0015",
                  event: "Mediation session",
                  days: 10,
                  risk: "moderate" as const,
                  trend: "stable" as const,
                  action: "Check-in call 2 days before; provide coping resources",
                },
                {
                  id: "MH-2026-0037",
                  event: "Witness deposition",
                  days: 13,
                  risk: "moderate" as const,
                  trend: "improving" as const,
                  action: "Continue current support plan; monitor check-in frequency",
                },
              ].map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onSelectCase(row.id)}
                  className="group border-b border-slate-100/80 last:border-0 hover:bg-navy-50/40 transition-smooth cursor-pointer"
                >
                  <td className="py-3.5 pr-4">
                    <span className="text-xs font-mono-data text-navy-800 font-semibold bg-slate-100 px-2 py-1 rounded-md">
                      {row.id}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="text-sm font-semibold text-navy-950">{row.event}</span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full tabular-nums ${
                        row.days <= 7
                          ? "bg-critical-50 text-critical-700 ring-1 ring-inset ring-critical-200"
                          : "bg-risk-50 text-risk-700 ring-1 ring-inset ring-risk-200"
                      }`}
                    >
                      {row.days} days
                    </span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <RiskBadge level={row.risk} size="sm" />
                  </td>
                  <td className="py-3.5 pr-4">
                    <TrendChip trend={row.trend} />
                  </td>
                  <td className="py-3.5 pr-4">
                    <span className="text-xs text-slate-600 leading-relaxed">{row.action}</span>
                  </td>
                  <td className="py-3.5 text-right">
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-navy-600 group-hover:translate-x-0.5 transition-all inline" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Alerts column */}
        <div className="xl:col-span-2 flex flex-col gap-6">
          {/* Active Alerts */}
          <Card padding="lg">
            <SectionHeader
              title="Active Alerts"
              subtitle={`${unresolvedAlerts.length} alerts require attention`}
              action={
                <button
                  onClick={onGoAlerts}
                  className="text-xs text-navy-700 font-semibold hover:underline cursor-pointer"
                >
                  View all →
                </button>
              }
            />
            <div className="space-y-3">
              {unresolvedAlerts.slice(0, 4).map((alert) => (
                <AlertCard
                  key={alert.id}
                  severity={alert.severity}
                  type={alert.type}
                  message={alert.message}
                  victimName={alert.victimName}
                  caseNumber={alert.caseNumber}
                  time={alert.triggeredAt}
                  isRead={alert.isRead}
                  isResolved={alert.isResolved}
                  onView={() => onSelectCase(alert.caseId)}
                  onResolve={() => markResolved(alert.id)}
                />
              ))}
              {unresolvedAlerts.length === 0 && (
                <div className="py-8 text-center text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-safe-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-600">No active alerts</p>
                </div>
              )}
            </div>
          </Card>

          {/* Recent Interventions */}
          <Card padding="lg">
            <SectionHeader title="Recent Interventions" subtitle="Actions taken in the last 24 hours" />
            <div className="pt-2">
              {[
                {
                  time: "10:30 AM",
                  type: "Emergency Call",
                  case: "MH-2026-0028",
                  note: "Connected with victim. De-escalated panic attack. Local support notified.",
                },
                {
                  time: "09:15 AM",
                  type: "Counselling Session",
                  case: "MH-2026-0041",
                  note: "Completed pre-hearing coping strategy session.",
                },
                {
                  time: "Yesterday",
                  type: "Resource Sent",
                  case: "MH-2026-0015",
                  note: "Sent guided meditation and legal FAQ via text.",
                },
              ].map((inv, idx, arr) => (
                <div key={idx} className="flex gap-4 relative">
                  {idx !== arr.length - 1 && (
                    <div className="absolute left-[85px] top-6 bottom-0 w-0.5 bg-slate-100 -mb-2" />
                  )}
                  <div className="w-[60px] shrink-0 text-right text-xs text-slate-400 font-semibold pt-1">
                    {inv.time}
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-navy-500 shrink-0 mt-1.5 ring-4 ring-white" />
                  <div className="flex-1 pb-6">
                    <p className="text-sm font-bold text-navy-950">
                      {inv.type} <span className="font-normal text-slate-400 mx-1">·</span>{" "}
                      <span className="font-mono-data text-xs font-semibold text-slate-600">{inv.case}</span>
                    </p>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">{inv.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Weekly check-in chart */}
          <Card padding="lg">
            <SectionHeader
              title="Weekly Check-in Completion"
              subtitle="Daily completed vs missed check-ins"
            />
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={weeklyCheckIns} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#64748B" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 12,
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 8px 20px rgba(15,23,42,0.08)",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="completed" name="Completed" fill="#16A34A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="missed" name="Missed" fill="#FCA5A5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          {/* Risk Overview */}
          <Card padding="lg">
            <SectionHeader title="Risk Overview" subtitle={`${filteredCases.length} matching cases`} />
            <div className="relative">
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie
                    data={dynamicDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={74}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {dynamicDistribution.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 10,
                      border: "1px solid #E2E8F0",
                      boxShadow: "0 6px 16px rgba(15,23,42,0.08)",
                    }}
                    formatter={(v, name) => [`${v ?? ""} cases`, String(name)]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold font-display text-navy-950 tabular-nums leading-none">
                  {filteredCases.length}
                </span>
                <span className="text-[11px] text-slate-500 font-medium mt-0.5">Cases</span>
              </div>
            </div>
            <div className="space-y-2 mt-2">
              {dynamicDistribution.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                    <span className="text-slate-600 font-medium">{d.name}</span>
                  </div>
                  <span className="font-bold font-display text-slate-800 tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* High-priority cases */}
          <Card padding="lg">
            <SectionHeader
              title="High-priority cases"
              subtitle="High & critical risk"
              action={<RiskBadge level="critical" size="sm" />}
            />
            <div className="space-y-2.5">
              {criticalCases.map((c) => (
                <div
                  key={c.id}
                  onClick={() => onSelectCase(c.id)}
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/70 hover:border-navy-300 hover:bg-slate-50 cursor-pointer transition-smooth"
                >
                  <Avatar name={c.victimName} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-navy-950 font-display truncate">
                      {c.victimName}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <RiskGauge score={c.riskScore} size={32} />
                      <TrendChip trend={c.trend} />
                    </div>
                  </div>
                  {c.alertCount > 0 && (
                    <span className="text-xs bg-critical-600 text-white px-2 py-0.5 rounded-full font-bold shrink-0 tabular-nums">
                      {c.alertCount}
                    </span>
                  )}
                </div>
              ))}
              {criticalCases.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">
                  No high or critical cases match the active filters.
                </p>
              )}
            </div>
          </Card>

          {/* Quick stats — Today at a Glance */}
          <Card padding="lg">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-navy-950">
                Today at a Glance
              </p>
              <Activity className="w-4 h-4 text-navy-600" />
            </div>
            <div className="space-y-4">
              {[
                {
                  label: "Counsellors on duty",
                  value: String(liveSummary?.counsellors_on_duty ?? 6),
                  accent: "#3B5BDB",
                },
                {
                  label: "Active monitored cases",
                  value: String(liveSummary?.total_active_cases ?? cases.length),
                  accent: "#16A34A",
                },
                {
                  label: "Avg response time",
                  value: liveSummary?.avg_response_time ?? "5m",
                  accent: "#D97706",
                },
                {
                  label: "Cases improving",
                  value: String(liveSummary?.cases_improving ?? 1),
                  accent: "#3B5BDB",
                },
              ].map(({ label, value, accent }) => (
                <div
                  key={label}
                  className="flex items-center justify-between pl-3 py-0.5"
                  style={{ borderLeft: `3px solid ${accent}` }}
                >
                  <span className="text-xs font-medium text-slate-600">{label}</span>
                  <span className="text-xl font-bold font-display tabular-nums text-navy-950">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Recent cases table */}
      <Card padding="lg">
        <SectionHeader
          title="Recent Cases"
          subtitle={`Showing ${filteredCases.length} of ${cases.length} cases`}
          action={
            <button
              onClick={onViewAllCases}
              className="text-xs text-navy-700 font-semibold hover:underline cursor-pointer"
            >
              View all cases →
            </button>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-100">
                {["Victim", "Case No.", "Case Type", "Risk Score", "Last Check-in", "Trend", "Alerts"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-[11px] font-bold text-slate-500 text-left pb-3 pr-4 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {filteredCases.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => onSelectCase(c.id)}
                  className="border-b border-slate-100/80 last:border-0 hover:bg-navy-50/40 cursor-pointer transition-smooth"
                >
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={c.victimName} size="sm" />
                      <div>
                        <p className="text-sm font-semibold font-display text-navy-950">
                          {c.victimName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {c.city} · {c.language}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-xs font-mono-data text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                      {c.caseNumber}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-xs text-slate-600">{c.caseType}</span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <RiskGauge score={c.riskScore} size={36} />
                      <RiskBadge level={c.riskLevel} size="sm" />
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-xs text-slate-600">{c.lastCheckIn}</span>
                  </td>
                  <td className="py-3 pr-4">
                    <TrendChip trend={c.trend} />
                  </td>
                  <td className="py-3">
                    {c.alertCount > 0 ? (
                      <span className="text-xs bg-critical-50 text-critical-700 ring-1 ring-inset ring-critical-200 font-bold px-2.5 py-0.5 rounded-full">
                        {c.alertCount} alert{c.alertCount > 1 ? "s" : ""}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
