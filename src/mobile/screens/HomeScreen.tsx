"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Mic,
  Scale,
  Flame,
  Wind,
  ArrowRight,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { Card, RiskGauge, Button, Skeleton } from "../../components/ds";
import { mobileUserTrend } from "../../data/sampleData";
import { usersService } from "../../services/users";
import { checkInsService } from "../../services/checkIns";
import CalmingToolkitModal from "../components/CalmingToolkitModal";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface HomeScreenProps {
  userId: string;
  onStartCheckIn: () => void;
  onStartVoice: () => void;
  onOpenSupport?: () => void;
}

function getMobileGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function HomeScreen({
  userId,
  onStartCheckIn,
  onStartVoice,
  onOpenSupport,
}: HomeScreenProps) {
  const [user, setUser] = useState<any>(null);
  const [latestCheckIn, setLatestCheckIn] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showToolkit, setShowToolkit] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [userData, history] = await Promise.all([
          usersService.getUser(userId),
          checkInsService.getCheckInHistory(userId),
        ]);
        setUser(userData);
        if (history && history.length > 0) {
          setLatestCheckIn(history[0]);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load your wellbeing space.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4 p-5">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full p-6 text-center">
        <p className="text-sm font-medium text-critical-600">{error}</p>
      </div>
    );
  }

  const firstName = user?.name ? user.name.split(" ")[0] : "Friend";
  const score = latestCheckIn ? latestCheckIn.wellbeing_score || 50 : 0;

  let lastCheckedIn = "No check-ins yet";
  if (latestCheckIn && latestCheckIn.created_at) {
    const date = new Date(latestCheckIn.created_at);
    lastCheckedIn =
      date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) +
      ", " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  const hearingDays = 7;

  return (
    <div className="flex flex-col gap-4 pb-5">
      {/* Greeting */}
      <div className="px-5 pt-5">
        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
          {getMobileGreeting()}
        </p>
        <h1 className="text-2xl font-bold font-display text-navy-950 mt-0.5">{firstName}</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Your wellbeing matters. We are here with you.
        </p>
      </div>

      {/* Wellbeing Card — supportive framing */}
      <div className="px-5">
        <Card padding="lg" className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 border-0 text-white shadow-lg shadow-navy-900/15">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                Latest Check-in
              </p>
              <p className="text-xl font-bold font-display text-white flex items-center gap-1.5">
                {!latestCheckIn
                  ? "Ready when you are"
                  : latestCheckIn.risk_level === "critical" || latestCheckIn.risk_level === "high"
                  ? "Support is here for you"
                  : latestCheckIn.risk_level === "moderate"
                  ? "Taking it step by step"
                  : "You're doing okay"}
                <Sparkles className="w-4 h-4 text-safe-400 shrink-0" />
              </p>
              {latestCheckIn && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-safe-500/20 border border-safe-400/30 text-safe-300 capitalize">
                    <span className="w-1.5 h-1.5 rounded-full bg-safe-400 inline-block" />
                    {latestCheckIn.risk_level} concern
                  </span>
                </div>
              )}
              <p className="text-xs mt-3 text-slate-300">
                Last check-in: {lastCheckedIn}
              </p>
            </div>
            <div className="shrink-0">
              <RiskGauge score={score} size={84} dark />
            </div>
          </div>

          {/* Subtle progress bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1.5 text-slate-300">
              <span>Wellbeing index</span>
              {latestCheckIn && (
                <span className="inline-flex items-center gap-1 text-safe-300 font-semibold">
                  <TrendingDown className="w-3 h-3" /> Improving
                </span>
              )}
            </div>
            <div className="h-1.5 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-1.5 rounded-full transition-all duration-1000"
                style={{ width: `${score}%`, backgroundColor: "#4ADE80" }}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Today's Check-in CTA */}
      <div className="px-5">
        <Card padding="md" className="border-safe-200 bg-safe-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-safe-100 text-safe-700 rounded-xl flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-navy-950 font-display">Daily Check-in Due</p>
              <p className="text-xs text-slate-600">Takes 3–5 minutes at your own pace</p>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <Button variant="primary" size="md" className="flex-1" onClick={onStartCheckIn}>
              <ClipboardList className="w-4 h-4" />
              Questions
            </Button>
            <Button variant="outline" size="md" className="flex-1" onClick={onStartVoice}>
              <Mic className="w-4 h-4 text-navy-700" />
              Voice
            </Button>
          </div>
        </Card>
      </div>

      {/* Hearing reminder */}
      <div className="px-5">
        <Card padding="md" className="border-risk-200 bg-risk-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-risk-100 text-risk-700 rounded-xl flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-navy-950 font-display">Court Hearing</p>
              <p className="text-xs text-slate-600">
                Next hearing in <span className="font-bold text-risk-700">{hearingDays} days</span> — Sep 18, 2026
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Feeling anxious before a hearing is completely normal. Reach out to your counsellor anytime.
          </p>
          <button
            type="button"
            onClick={() => onOpenSupport?.()}
            className="inline-flex items-center gap-1 text-xs text-navy-800 font-semibold mt-2 hover:underline cursor-pointer"
          >
            <span>Contact Dr. Meera Iyer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </Card>
      </div>

      {/* Check-in streak */}
      <div className="px-5">
        <Card padding="md">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-navy-950 font-display inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-risk-600" />
              Your Check-in Streak
            </p>
            <span className="text-xs text-slate-500 font-medium">34 sessions</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-risk-50 border border-risk-200 rounded-xl flex items-center justify-center">
              <span className="text-2xl font-bold font-display text-risk-600 tabular-nums">12</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-navy-950">12 Days in a Row</p>
              <p className="text-xs text-slate-500">Every small check-in counts</p>
            </div>
          </div>
          {/* Week dots */}
          <div className="flex gap-2 mt-3.5">
            {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
              <div key={i} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    i < 6
                      ? "bg-safe-100 text-safe-700 ring-1 ring-inset ring-safe-200"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {i < 6 ? "✓" : "–"}
                </div>
                <span className="text-[11px] text-slate-400 font-medium">{day}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Mini trend chart */}
      <div className="px-5">
        <Card padding="md">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-navy-950 font-display">30-Day Wellbeing Trend</p>
            <span className="inline-flex items-center gap-1 text-xs text-safe-700 font-semibold bg-safe-50 px-2.5 py-0.5 rounded-full">
              <TrendingDown className="w-3 h-3" /> Improving
            </span>
          </div>
          <ResponsiveContainer width="100%" height={84}>
            <LineChart data={mobileUserTrend} margin={{ top: 4, right: 4, left: -30, bottom: 0 }}>
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#64748B" }}
                tickLine={false}
                axisLine={false}
                interval={4}
              />
              <YAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #E2E8F0" }}
                formatter={(v) => [`${v ?? ""}`, "Risk Score"]}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#1E3A8A"
                strokeWidth={2.25}
                dot={false}
                activeDot={{ r: 4, fill: "#1E3A8A" }}
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-slate-500 mt-1">Lower score indicates calmer wellbeing</p>
        </Card>
      </div>

      {/* Quick Grounding Toolkit */}
      <div className="px-5">
        <Card padding="md" className="bg-navy-50/80 border-navy-100">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-navy-700 border border-navy-100 shrink-0">
                <Wind className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-navy-950 font-display">Need a calm moment?</p>
                <p className="text-xs text-slate-600">Breathing &amp; 5-4-3-2-1 Grounding</p>
              </div>
            </div>
            <Button variant="primary" size="sm" onClick={() => setShowToolkit(true)}>
              Open
            </Button>
          </div>
        </Card>
      </div>

      <CalmingToolkitModal open={showToolkit} onClose={() => setShowToolkit(false)} />
    </div>
  );
}
