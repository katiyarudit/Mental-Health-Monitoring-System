"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Smile,
  Moon,
  Shield,
  Users,
  Scale,
  Mic,
  ClipboardList,
  Award,
  ArrowLeft,
} from "lucide-react";
import { Card, RiskBadge, ProgressBar, SectionHeader, Skeleton } from "../../components/ds";
import { mobileUserTrend } from "../../data/sampleData";
import { checkInsService } from "../../services/checkIns";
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

interface TrendsScreenProps {
  userId: string;
  onBack?: () => void;
}

const DOMAIN_DISPLAY = [
  { key: "mood", label: "Mood & Emotions", Icon: Smile, fallback: 72 },
  { key: "sleep", label: "Sleep Quality", Icon: Moon, fallback: 45 },
  { key: "safety", label: "Sense of Safety", Icon: Shield, fallback: 80 },
  { key: "social_support", label: "Social Support", Icon: Users, fallback: 55 },
  { key: "legal_anxiety", label: "Legal Calmness", Icon: Scale, fallback: 60 },
];

export default function TrendsScreen({ userId, onBack }: TrendsScreenProps) {
  const [period, setPeriod] = useState<"7d" | "30d">("30d");
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const data = await checkInsService.getCheckInHistory(userId);
        setHistory(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setError("Failed to load past check-ins.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [userId]);

  const hasLiveChart = history.length >= 2;

  const data = useMemo(() => {
    if (hasLiveChart) {
      const chronological = [...history].reverse().map((s) => ({
        label: new Date(s.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        score: s.risk_score ?? (typeof s.wellbeing_score === "number" ? 100 - s.wellbeing_score : 50),
      }));
      return period === "7d" ? chronological.slice(-7) : chronological;
    }
    return period === "7d" ? mobileUserTrend.slice(-7) : mobileUserTrend;
  }, [hasLiveChart, history, period]);

  const latest = data[data.length - 1]?.score ?? 0;
  const earliest = data[0]?.score ?? 0;
  const change = earliest - latest;

  const domainAreas = useMemo(() => {
    const latestSession = history[0];
    const map = new Map<string, number>();
    if (latestSession?.domain_scores) {
      for (const ds of latestSession.domain_scores) {
        map.set(ds.domain, Math.max(0, Math.min(100, Math.round((10 - ds.score) * 10))));
      }
    }
    return DOMAIN_DISPLAY.map((d) => ({
      ...d,
      score: map.has(d.key) ? (map.get(d.key) as number) : d.fallback,
    }));
  }, [history]);

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-smooth shrink-0 cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-navy-950">My Progress</h1>
          <p className="text-sm text-slate-600 mt-0.5">Track your wellbeing over time</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card padding="sm" className="text-center bg-navy-50 border-navy-100">
          <p className="text-xl font-bold font-display text-navy-950 tabular-nums">{latest}</p>
          <p className="text-xs text-slate-600 mt-0.5">Latest Risk</p>
        </Card>
        <Card padding="sm" className="text-center bg-safe-50 border-safe-200">
          <p className="text-xl font-bold font-display text-safe-700 tabular-nums">
            {change >= 0 ? `-${change}` : `+${Math.abs(change)}`}
          </p>
          <p className="text-xs text-slate-600 mt-0.5">{change >= 0 ? "Risk Reduced" : "Risk Change"}</p>
        </Card>
        <Card padding="sm" className="text-center bg-white border-slate-200/80">
          <p className="text-xl font-bold font-display text-navy-950 tabular-nums">{history.length}</p>
          <p className="text-xs text-slate-600 mt-0.5">Check-ins</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Trend chart */}
        <div className="lg:col-span-7">
          <Card padding="lg">
            <div className="flex items-center justify-between mb-3">
              <SectionHeader
                title={hasLiveChart ? "Your Risk Score Trend" : "Wellbeing Score Trend"}
                className="mb-0"
              />
              <div className="flex gap-1">
                {(["7d", "30d"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-smooth cursor-pointer ${
                      period === p ? "bg-navy-700 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F2EEE7" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#75807D" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#75807D" }} tickLine={false} axisLine={false} />
                <ReferenceLine y={60} stroke="#D9703A" strokeDasharray="3 3" strokeOpacity={0.4} label={{ value: "High", position: "insideTopRight", fontSize: 9, fill: "#D9703A" }} />
                <ReferenceLine y={40} stroke="#C2831B" strokeDasharray="3 3" strokeOpacity={0.4} label={{ value: "Mod", position: "insideTopRight", fontSize: 9, fill: "#C2831B" }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #E6E1D6", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                  formatter={(v) => [`${v ?? ""}`, "Risk Score"]}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#245B4E"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#245B4E", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#245B4E" }}
                />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-xs text-slate-500 mt-1 text-center">Lower score = better wellbeing · Not a clinical diagnosis</p>
          </Card>
        </div>

        {/* Domain breakdown */}
        <div className="lg:col-span-5">
          <Card padding="lg">
            <p className="text-sm font-bold font-display text-navy-950 mb-4">
              {history.length > 0 ? "Latest Wellbeing Areas" : "This Week's Areas"}
            </p>
            <div className="space-y-4">
              {domainAreas.map(({ label, score, Icon }) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-navy-50 text-navy-700 flex items-center justify-center">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-sm text-slate-700 font-medium">{label}</span>
                    </div>
                    <span className="text-sm font-bold font-display text-navy-950 tabular-nums">{score}%</span>
                  </div>
                  <ProgressBar value={score} size="sm" color="#378A4A" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Past check-ins */}
      <div>
        <SectionHeader title="Past Check-ins" subtitle="Your recent sessions" />

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        ) : error ? (
          <div className="py-4 text-center text-critical-600 text-sm">{error}</div>
        ) : history.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-sm">No check-ins yet.</div>
        ) : (
          <div className="space-y-3">
            {history.map((session) => {
              const displayScore =
                session.risk_score ??
                (typeof session.wellbeing_score === "number" ? 100 - session.wellbeing_score : 0);
              return (
                <Card key={session.id} padding="md" hoverable>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          session.mode === "voice" ? "bg-navy-50 text-navy-700" : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {session.mode === "voice" ? (
                          <Mic className="w-5 h-5" />
                        ) : (
                          <ClipboardList className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-navy-950 font-display">
                          {new Date(session.created_at).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                        <p className="text-xs text-slate-500 capitalize">{session.mode} check-in</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold font-display text-navy-950 tabular-nums">{displayScore}</p>
                      <RiskBadge level={session.risk_level || "stable"} size="sm" showDot={false} />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {session.domain_scores?.map((d: any, i: number) => (
                      <span key={i} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">
                        {d.domain.replace("_", " ")} ({d.score}/10)
                      </span>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Milestone */}
      <div>
        <Card padding="md" className="bg-gradient-to-br from-navy-900 to-navy-800 border-0 text-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center text-amber-300 shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold font-display">{history.length} Check-ins Completed</p>
              <p className="text-xs text-slate-300 mt-0.5">Every step builds your resilience.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
