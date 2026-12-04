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
import DailyPlanCard from "../components/DailyPlanCard";
import { daysUntil } from "../../lib/carePlan";
import type { CitizenProfile } from "../../services/users";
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
  onOpenWellness?: () => void;
  profile?: CitizenProfile | null;
  nickname?: string;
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
  onOpenWellness,
  profile = null,
  nickname,
}: HomeScreenProps) {
  const [user, setUser] = useState<any>(null);
  const [latestCheckIn, setLatestCheckIn] = useState<any>(null);
  const [history, setHistory] = useState<{ risk_score: number; created_at: string }[]>([]);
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
        if (Array.isArray(history)) setHistory(history);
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
      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        </div>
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

  const firstName = nickname || (user?.name ? user.name.split(" ")[0] : "Friend");
  const score = latestCheckIn ? latestCheckIn.wellbeing_score || 50 : 0;

  let lastCheckedIn = "No check-ins yet";
  if (latestCheckIn && latestCheckIn.created_at) {
    const date = new Date(latestCheckIn.created_at);
    lastCheckedIn =
      date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) +
      ", " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  const hearingDays = daysUntil(profile?.hearingDate) ?? 7;

  // Real trend + check-in days from history (oldest → newest); demo data only for the seeded demo account.
  const isDemo = userId === "11111111-1111-1111-1111-111111111111";
  const trend = history.length
    ? [...history]
        .slice(0, 30)
        .reverse()
        .map((h) => {
          const label = new Date(h.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
          return { date: label, label, score: h.risk_score };
        })
    : isDemo
      ? mobileUserTrend
      : [];
  const trendDir =
    trend.length >= 2 ? (trend[trend.length - 1].score < trend[0].score ? "down" : trend[trend.length - 1].score > trend[0].score ? "up" : "flat") : null;
  const checkInDays = new Set(history.map((h) => new Date(h.created_at).toDateString()));
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { label: d.toLocaleDateString("en-IN", { weekday: "narrow" }), done: checkInDays.has(d.toDateString()) };
  });
  let runLength = 0;
  for (let i = 0; ; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    if (checkInDays.has(d.toDateString())) runLength++;
    else if (i > 0) break;
    if (i > 365) break;
  }

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-5">
      {/* Greeting */}
      <div>
        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
          {getMobileGreeting()}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-navy-950 mt-0.5">
          Welcome, {firstName}
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Your wellbeing matters. Take each day at your own pace.
        </p>
      </div>

      {/* Main Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left / Primary Column */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <DailyPlanCard
            userId={userId}
            profile={profile}
            onCheckIn={onStartCheckIn}
            onSupport={onOpenSupport}
            onSeeAll={onOpenWellness}
          />
          {/* Wellbeing Hero Card */}
          <Card
            padding="lg"
            className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 border-0 text-white shadow-lg shadow-navy-900/15"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                  Latest Check-in
                </p>
                <p className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-1.5">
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
                <p className="text-xs mt-3 text-slate-300">Last check-in: {lastCheckedIn}</p>
              </div>
              <div className="shrink-0">
                <RiskGauge score={score} size={88} dark />
              </div>
            </div>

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
                  style={{ width: `${score}%`, backgroundColor: "#6CBF7C" }}
                />
              </div>
            </div>
          </Card>

          {/* Daily Check-in CTA */}
          <Card padding="lg" className="border-safe-200 bg-safe-50/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-safe-100 text-safe-700 rounded-xl flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-navy-950 font-display">Daily Check-in Due</p>
                <p className="text-xs text-slate-600">Takes 3–5 minutes at your own pace</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <Button variant="primary" size="md" onClick={onStartCheckIn}>
                <ClipboardList className="w-4 h-4" />
                Questions
              </Button>
              <Button variant="outline" size="md" onClick={onStartVoice}>
                <Mic className="w-4 h-4 text-navy-700" />
                Voice
              </Button>
            </div>
          </Card>

          {/* 30-Day Trend */}
          <Card padding="lg">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-navy-950 font-display">30-Day Wellbeing Trend</p>
              {trendDir === "down" && (
                <span className="inline-flex items-center gap-1 text-xs text-safe-700 font-semibold bg-safe-50 px-2.5 py-0.5 rounded-full">
                  <TrendingDown className="w-3 h-3" /> Easing
                </span>
              )}
              {trendDir === "up" && (
                <span className="inline-flex items-center gap-1 text-xs text-risk-700 font-semibold bg-risk-50 px-2.5 py-0.5 rounded-full">
                  Rising — be gentle with yourself
                </span>
              )}
            </div>
            {trend.length < 2 ? (
              <div className="h-[110px] rounded-2xl bg-surface border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-6">
                <p className="text-sm font-semibold text-ink">Your trend appears after 2 check-ins</p>
                <p className="text-xs text-slate-500 mt-0.5">Each check-in adds a point, so you can see how things change.</p>
              </div>
            ) : (
            <ResponsiveContainer width="100%" height={110}>
              <LineChart data={trend} margin={{ top: 4, right: 4, left: -30, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: "#75807D" }}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #E6E1D6" }}
                  formatter={(v) => [`${v ?? ""}`, "Risk Score"]}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#245B4E"
                  strokeWidth={2.25}
                  dot={false}
                  activeDot={{ r: 4, fill: "#245B4E" }}
                />
              </LineChart>
            </ResponsiveContainer>
            )}
            <p className="text-xs text-slate-500 mt-1">Lower score indicates calmer wellbeing</p>
          </Card>
        </div>

        {/* Right / Side Column */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Hearing reminder (hidden when the person said there's no date yet) */}
          {!(profile?.completedAt && !profile?.hearingDate) && hearingDays >= 0 && (
          <Card padding="lg" className="border-risk-200 bg-risk-50/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-risk-100 text-risk-700 rounded-xl flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-navy-950 font-display">Court Hearing</p>
                <p className="text-xs text-slate-600">
                  Next hearing in <span className="font-bold text-risk-700">{hearingDays} days</span> —{" "}
                  {(profile?.hearingDate ? new Date(profile.hearingDate) : new Date(Date.now() + hearingDays * 86_400_000)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
              Feeling anxious before a hearing is completely normal. Reach out to your counsellor anytime.
            </p>
            <button
              type="button"
              onClick={() => onOpenSupport?.()}
              className="inline-flex items-center gap-1 text-xs text-navy-800 font-semibold mt-2.5 hover:underline cursor-pointer"
            >
              <span>Contact Dr. Meera Iyer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Card>
          )}

          {/* Check-in days (real) */}
          <Card padding="lg">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-navy-950 font-display inline-flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-risk-600" />
                Check-in days
              </p>
              <span className="text-xs text-slate-500 font-medium">{history.length} total</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-risk-50 border border-risk-200 rounded-xl flex items-center justify-center">
                <span className="text-2xl font-bold font-display text-risk-600 tabular-nums">{last7.filter((d) => d.done).length}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-navy-950">
                  {history.length === 0
                    ? "Your first check-in starts this"
                    : runLength > 1
                      ? `${runLength} days in a row`
                      : `${last7.filter((d) => d.done).length} of the last 7 days`}
                </p>
                <p className="text-xs text-slate-500">Missing a day is okay — coming back is what counts</p>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              {last7.map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-1 flex-1">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      d.done ? "bg-safe-100 text-safe-700 ring-1 ring-inset ring-safe-200" : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {d.done ? "✓" : "–"}
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium">{d.label}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Grounding Toolkit */}
          <Card padding="lg" className="bg-navy-50/80 border-navy-100 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-navy-700 border border-navy-100 shrink-0">
                  <Wind className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-navy-950 font-display">Need a calm moment?</p>
                  <p className="text-xs text-slate-600">Breathing, grounding &amp; daily exercises</p>
                </div>
              </div>
              <Button variant="primary" size="sm" onClick={() => setShowToolkit(true)}>
                Quick Breath
              </Button>
            </div>
            {onOpenWellness && (
              <button
                type="button"
                onClick={onOpenWellness}
                className="w-full py-2 px-3 rounded-xl bg-white hover:bg-navy-100/50 border border-navy-100 text-xs font-bold text-navy-800 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-safe-600" />
                <span>Explore All Exercises &amp; Activities</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </Card>
        </div>
      </div>

      <CalmingToolkitModal open={showToolkit} onClose={() => setShowToolkit(false)} />
    </div>
  );
}
