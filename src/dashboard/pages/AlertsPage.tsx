"use client";

import React, { useState, useEffect } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  Info,
  CheckCircle2,
  Search,
  Sparkles,
  ArrowRight,
  Eye,
} from "lucide-react";
import { Card, Chip, StatCard, Modal, Button, RiskBadge } from "../../components/ds";
import { alerts as initialAlerts } from "../../data/sampleData";
import { acknowledgeAlert, getAlerts, resolveAlert } from "../../services/counsellor";

interface AlertsPageProps {
  onSelectCase: (id: string) => void;
  onAlertsChanged?: () => void;
}

export default function AlertsPage({ onSelectCase, onAlertsChanged }: AlertsPageProps) {
  const [alertList, setAlertList] = useState(initialAlerts);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSeverity, setFilterSeverity] = useState<"all" | "critical" | "high" | "moderate" | "low">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "resolved">("active");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [selectedAlert, setSelectedAlert] = useState<typeof initialAlerts[0] | null>(null);

  useEffect(() => {
    getAlerts()
      .then((remote) => {
        if (!Array.isArray(remote) || remote.length === 0) return;
        const mapped = remote.map((r) => ({
          id: r.id,
          caseId: r.case_id,
          victimName: "Anonymized Beneficiary",
          caseNumber: r.case_id,
          severity: (["low", "moderate", "high", "critical"].includes(r.severity)
            ? r.severity
            : "moderate") as "low" | "moderate" | "high" | "critical",
          type: r.type,
          message: r.message,
          triggeredAt: r.created_at,
          isRead: r.is_read,
          isResolved: r.is_resolved,
          aiExplanation: r.ai_explanation || "",
        }));
        setAlertList(mapped);
      })
      .catch(() => {
        // Offline / demo mode keeps sampleData alerts
      });
  }, []);

  const markResolved = async (id: string) => {
    setAlertList((prev) => prev.map((a) => (a.id === id ? { ...a, isResolved: true, isRead: true } : a)));
    if (selectedAlert?.id === id) setSelectedAlert(null);
    try {
      await resolveAlert(id);
      onAlertsChanged?.();
    } catch {
      // Optimistic fallback when offline
    }
  };

  const markRead = async (id: string) => {
    setAlertList((prev) => prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)));
    try {
      await acknowledgeAlert(id);
      onAlertsChanged?.();
    } catch {
      // Optimistic fallback when offline
    }
  };

  const markAllRead = async () => {
    const unreadIds = alertList.filter((a) => !a.isRead && !a.isResolved).map((a) => a.id);
    setAlertList((prev) => prev.map((a) => ({ ...a, isRead: true })));
    await Promise.allSettled(unreadIds.map((id) => acknowledgeAlert(id)));
    onAlertsChanged?.();
  };

  const filtered = alertList
    .filter((a) => {
      const q = searchQuery.trim().toLowerCase();
      const searchOk =
        !q ||
        a.caseNumber.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q);
      const severityOk = filterSeverity === "all" || a.severity === filterSeverity;
      const statusOk =
        filterStatus === "all" ||
        (filterStatus === "active" && !a.isResolved) ||
        (filterStatus === "resolved" && a.isResolved);
      return searchOk && severityOk && statusOk;
    })
    .sort((a, b) => {
      const timeA = new Date(a.triggeredAt).getTime();
      const timeB = new Date(b.triggeredAt).getTime();
      return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
    });

  const stats = {
    critical: alertList.filter((a) => a.severity === "critical" && !a.isResolved).length,
    high: alertList.filter((a) => a.severity === "high" && !a.isResolved).length,
    moderate: alertList.filter((a) => a.severity === "moderate" && !a.isResolved).length,
    resolved: alertList.filter((a) => a.isResolved).length,
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-navy-950">Alerts</h1>
        <p className="text-sm text-slate-500 mt-1">
          {alertList.filter((a) => !a.isResolved).length} active alerts require attention
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Critical"
          value={stats.critical}
          icon={<AlertOctagon className="w-5 h-5" />}
          color="critical"
        />
        <StatCard
          label="High Risk"
          value={stats.high}
          icon={<AlertTriangle className="w-5 h-5" />}
          color="orange"
        />
        <StatCard
          label="Moderate"
          value={stats.moderate}
          icon={<Info className="w-5 h-5" />}
          color="risk"
        />
        <StatCard
          label="Resolved"
          value={stats.resolved}
          icon={<CheckCircle2 className="w-5 h-5" />}
          color="safe"
        />
      </div>

      {/* Filters */}
      <Card padding="md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search case no., type, or message..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-500"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-600 font-semibold">Status:</span>
            {(["all", "active", "resolved"] as const).map((s) => (
              <Chip key={s} active={filterStatus === s} onClick={() => setFilterStatus(s)}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Chip>
            ))}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-600 font-semibold">Severity:</span>
            {(["all", "critical", "high", "moderate", "low"] as const).map((s) => (
              <Chip key={s} active={filterSeverity === s} onClick={() => setFilterSeverity(s)}>
                {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              </Chip>
            ))}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-600 font-semibold">Sort:</span>
            <select
              value={sortOrder}
              aria-label="Sort alerts"
              onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
              className="text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-3 py-1.5 outline-none cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
          {alertList.some((a) => !a.isRead && !a.isResolved) && (
            <button
              onClick={markAllRead}
              className="text-xs text-navy-700 font-semibold hover:underline ml-auto cursor-pointer"
            >
              Mark all read
            </button>
          )}
        </div>
      </Card>

      {/* Alert list */}
      <div className="space-y-8">
        {filtered.length === 0 ? (
          <Card padding="lg">
            <div className="py-12 text-center">
              <CheckCircle2 className="w-10 h-10 text-safe-500 mx-auto mb-3" />
              <p className="text-base font-semibold font-display text-slate-700">No alerts in this view</p>
              <p className="text-sm text-slate-400 mt-1">Try adjusting the filters above</p>
            </div>
          </Card>
        ) : (
          (["critical", "high", "moderate", "low"] as const).map((group) => {
            const groupAlerts = filtered.filter((a) => a.severity === group);
            if (groupAlerts.length === 0) return null;

            const groupMeta = {
              critical: { title: "Critical Alerts", dot: "bg-critical-600", border: "border-l-critical-500" },
              high: { title: "High Priority", dot: "bg-orange-500", border: "border-l-orange-500" },
              moderate: { title: "Moderate Attention", dot: "bg-risk-500", border: "border-l-risk-400" },
              low: { title: "Information", dot: "bg-navy-500", border: "border-l-navy-400" },
            }[group];

            return (
              <div key={group} className="space-y-3.5">
                <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
                  <span className={`w-2 h-2 rounded-full ${groupMeta.dot}`} />
                  <h2 className="text-xs font-bold font-display text-slate-600 uppercase tracking-widest">
                    {groupMeta.title}
                  </h2>
                  <span className="text-[11px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full tabular-nums">
                    {groupAlerts.length}
                  </span>
                </div>

                {groupAlerts.map((alert) => (
                  <Card
                    key={alert.id}
                    padding="lg"
                    className={`border-l-[5px] ${groupMeta.border} ${
                      group === "low" ? "bg-slate-50/70" : "bg-white"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row gap-5 md:items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="text-xs font-bold uppercase tracking-wider text-navy-800 bg-navy-50 border border-navy-100 px-2.5 py-1 rounded-lg">
                            {alert.type}
                          </span>
                          <span className="text-xs font-semibold font-mono-data text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                            {alert.caseNumber}
                          </span>
                          <RiskBadge level={alert.severity} size="sm" />
                          <span className="text-xs font-medium text-slate-500 ml-auto md:ml-0">
                            {new Date(alert.triggeredAt).toLocaleString("en-IN", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-navy-950 leading-snug">
                          {alert.message}
                        </p>

                        {alert.aiExplanation && (
                          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200/70 p-3 rounded-xl leading-relaxed">
                            <span className="font-bold text-navy-800">AI Reasoning: </span>
                            {alert.aiExplanation}
                          </div>
                        )}

                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-safe-700 bg-safe-50 border border-safe-200 px-3 py-1.5 rounded-lg">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Recommended:{" "}
                            {group === "critical"
                              ? "Contact counsellor immediately"
                              : group === "high"
                              ? "Review intervention plan"
                              : "Monitor closely"}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-row md:flex-col gap-2 min-w-[160px] shrink-0 w-full md:w-auto mt-2 md:mt-0">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            markRead(alert.id);
                            onSelectCase(alert.caseId);
                          }}
                        >
                          Review case <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            markRead(alert.id);
                            setSelectedAlert(alert);
                          }}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect details
                        </Button>
                        {!alert.isResolved && (
                          <button
                            onClick={() => markResolved(alert.id)}
                            className="px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors text-center cursor-pointer"
                          >
                            Dismiss
                          </button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            );
          })
        )}
      </div>

      {/* Alert detail modal */}
      <Modal
        open={!!selectedAlert}
        onClose={() => setSelectedAlert(null)}
        title={`Alert: ${selectedAlert?.type}`}
        maxWidth="max-w-xl"
      >
        {selectedAlert && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <RiskBadge level={selectedAlert.severity} size="lg" />
              <div>
                <p className="text-sm font-bold font-display text-navy-950">{selectedAlert.victimName}</p>
                <p className="text-xs font-mono-data text-slate-500">{selectedAlert.caseNumber}</p>
              </div>
            </div>

            <Card padding="md" className="bg-slate-50 border-slate-200/70">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Alert Message
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">{selectedAlert.message}</p>
            </Card>

            <Card padding="md" className="bg-navy-50 border-navy-100">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-navy-700" />
                <p className="text-xs font-semibold text-navy-800 uppercase tracking-wider">
                  AI Explanation
                </p>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{selectedAlert.aiExplanation}</p>
              <p className="text-xs text-slate-500 mt-2">
                Decision-support indicator · Not a clinical assessment
              </p>
            </Card>

            <div className="text-xs text-slate-400">
              Triggered:{" "}
              {new Date(selectedAlert.triggeredAt).toLocaleString("en-IN", {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>

            <div className="flex gap-2 flex-wrap">
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  onSelectCase(selectedAlert.caseId);
                  setSelectedAlert(null);
                }}
              >
                View Case <ArrowRight className="w-4 h-4" />
              </Button>
              {!selectedAlert.isResolved && (
                <Button variant="secondary" size="md" onClick={() => markResolved(selectedAlert.id)}>
                  <CheckCircle2 className="w-4 h-4 text-safe-600" /> Mark Resolved
                </Button>
              )}
              <Button variant="outline" size="md" onClick={() => setSelectedAlert(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
