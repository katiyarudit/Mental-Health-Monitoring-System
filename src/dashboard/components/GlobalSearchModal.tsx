"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Modal, RiskBadge } from "../../components/ds";
import { cases as sampleCases, alerts as sampleAlerts } from "../../data/sampleData";
import { globalSearch, type GlobalSearchResult } from "../../services/counsellor";

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectCase: (caseId: string) => void;
  onGoAlerts: () => void;
}

interface SearchActionItem {
  key: string;
  group: "Cases" | "Alerts" | "Counsellor Notes" | "Hearings";
  title: string;
  subtitle: string;
  badge?: string;
  onSelect: () => void;
}

export default function GlobalSearchModal({
  open,
  onClose,
  onSelectCase,
  onGoAlerts,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [remoteResult, setRemoteResult] = useState<GlobalSearchResult | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setRemoteResult(null);
      setActiveIndex(0);
      return;
    }
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(focusTimer);
  }, [open]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!open || !trimmed) {
      setRemoteResult(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(() => {
      globalSearch(trimmed)
        .then((res) => {
          if (!cancelled) {
            setRemoteResult(res);
            setActiveIndex(0);
          }
        })
        .catch(() => {
          if (!cancelled) setRemoteResult(null);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const items: SearchActionItem[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return sampleCases.slice(0, 4).map((c) => ({
        key: `quick-${c.id}`,
        group: "Cases",
        title: `${c.caseNumber} · ${c.caseType}`,
        subtitle: `${c.city} · Risk ${c.riskScore}/100 · Status: ${c.status}`,
        badge: c.riskLevel,
        onSelect: () => {
          onSelectCase(c.caseNumber);
          onClose();
        },
      }));
    }

    const out: SearchActionItem[] = [];
    if (remoteResult) {
      for (const c of remoteResult.cases) {
        out.push({
          key: `case-${c.caseNumber}`,
          group: "Cases",
          title: `${c.caseNumber} · ${c.caseType}`,
          subtitle: `${c.city || "District"} · Risk ${c.riskScore}/100 · ${c.status}`,
          badge: c.riskLevel,
          onSelect: () => {
            onSelectCase(c.caseNumber);
            onClose();
          },
        });
      }
      for (const a of remoteResult.alerts) {
        out.push({
          key: `alert-${a.id}`,
          group: "Alerts",
          title: `${a.title} (${a.caseNumber})`,
          subtitle: a.message,
          badge: a.severity,
          onSelect: () => {
            if (a.caseNumber) onSelectCase(a.caseNumber);
            else onGoAlerts();
            onClose();
          },
        });
      }
      for (const n of remoteResult.notes) {
        out.push({
          key: `note-${n.id}`,
          group: "Counsellor Notes",
          title: `Note on ${n.caseNumber}`,
          subtitle: n.content,
          onSelect: () => {
            onSelectCase(n.caseNumber);
            onClose();
          },
        });
      }
      for (const h of remoteResult.hearings) {
        out.push({
          key: `hearing-${h.id}`,
          group: "Hearings",
          title: `${h.hearingType} (${h.hearingDate})`,
          subtitle: `${h.caseNumber}${h.court ? ` · ${h.court}` : ""}`,
          onSelect: () => {
            onSelectCase(h.caseNumber);
            onClose();
          },
        });
      }
      return out;
    }

    // Offline fallback search
    for (const c of sampleCases) {
      if (
        c.caseNumber.toLowerCase().includes(q) ||
        c.caseType.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.riskLevel.toLowerCase().includes(q)
      ) {
        out.push({
          key: `local-case-${c.id}`,
          group: "Cases",
          title: `${c.caseNumber} · ${c.caseType}`,
          subtitle: `${c.city} · Risk ${c.riskScore}/100 · ${c.status}`,
          badge: c.riskLevel,
          onSelect: () => {
            onSelectCase(c.id);
            onClose();
          },
        });
      }
    }
    for (const a of sampleAlerts) {
      if (
        a.type.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        a.caseNumber.toLowerCase().includes(q)
      ) {
        out.push({
          key: `local-alert-${a.id}`,
          group: "Alerts",
          title: `${a.type} (${a.caseNumber})`,
          subtitle: a.message,
          badge: a.severity,
          onSelect: () => {
            onSelectCase(a.caseId);
            onClose();
          },
        });
      }
    }
    return out;
  }, [query, remoteResult, onSelectCase, onGoAlerts, onClose]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === "Enter" && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].onSelect();
    }
  };

  const groups: Array<SearchActionItem["group"]> = [
    "Cases",
    "Alerts",
    "Counsellor Notes",
    "Hearings",
  ];

  return (
    <Modal open={open} onClose={onClose} title="🔍 Quick Search (Cases, Alerts, Notes, Hearings)" maxWidth="max-w-xl">
      <div className="space-y-4">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search by case number, city (e.g. Mumbai), note, or hearing..."
            className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-300"
          />
          {loading && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
              Searching...
            </span>
          )}
        </div>

        <div className="max-h-[360px] overflow-y-auto space-y-4 pr-1">
          {items.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <p className="text-2xl mb-1">🔎</p>
              <p className="text-sm font-medium">No matching records for &ldquo;{query}&rdquo;</p>
            </div>
          ) : (
            groups.map((groupName) => {
              const groupItems = items.filter((item) => item.group === groupName);
              if (groupItems.length === 0) return null;
              return (
                <div key={groupName} className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                    {groupName} ({groupItems.length})
                  </p>
                  {groupItems.map((item) => {
                    const idx = items.findIndex((x) => x.key === item.key);
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={item.onSelect}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-smooth flex items-center justify-between gap-3 ${
                          active
                            ? "border-navy-400 bg-navy-50"
                            : "border-slate-100 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-navy-900 truncate">{item.title}</p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                        </div>
                        {item.badge && <RiskBadge level={item.badge} size="sm" />}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 pt-2">
          <span>↑↓ Navigate · ↵ Open · Esc Close</span>
          <span>Powered by MongoDB Search</span>
        </div>
      </div>
    </Modal>
  );
}
