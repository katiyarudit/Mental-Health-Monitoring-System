"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, Sparkles } from "lucide-react";
import {
  buildDailyPlan,
  getCompleted,
  setTaskDone,
  weeklyShowUps,
  type DailyTask,
  type TaskAction,
} from "../../lib/carePlan";
import type { CitizenProfile } from "../../services/users";
import CalmingToolkitModal from "./CalmingToolkitModal";
import SafetyPlanModal from "./SafetyPlanModal";

interface Props {
  userId: string;
  profile: CitizenProfile | null;
  /** compact = Home card (shows the first 3 + progress); full = Wellness tab (all tasks + weekly view). */
  variant?: "compact" | "full";
  onCheckIn?: () => void;
  onSupport?: () => void;
  onSeeAll?: () => void;
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative w-14 h-14 shrink-0">
      <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--color-navy-100)" strokeWidth="6" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="var(--color-navy-600)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - (total ? done / total : 0))}
          style={{ transition: "stroke-dashoffset .6s ease" }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-ink tabular-nums">
        {done}/{total}
      </span>
    </div>
  );
}

export default function DailyPlanCard({ userId, profile, variant = "compact", onCheckIn, onSupport, onSeeAll }: Props) {
  const plan = useMemo(() => buildDailyPlan(profile, userId), [profile, userId]);
  const [done, setDone] = useState<string[]>([]);
  const [week, setWeek] = useState<ReturnType<typeof weeklyShowUps>>([]);
  const [toolkit, setToolkit] = useState<"breathing" | "grounding" | null>(null);
  const [safetyOpen, setSafetyOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      setDone(getCompleted(userId));
      setWeek(weeklyShowUps(userId));
    };
    sync();
    window.addEventListener("mindsafe-tasks", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("mindsafe-tasks", sync);
      window.removeEventListener("storage", sync);
    };
  }, [userId]);

  const toggle = (t: DailyTask) => setTaskDone(userId, t.id, !done.includes(t.id));

  const open = (t: DailyTask) => {
    const handlers: Record<TaskAction, (() => void) | undefined> = {
      checkin: onCheckIn,
      breathing: () => setToolkit("breathing"),
      grounding: () => setToolkit("grounding"),
      "safety-plan": () => setSafetyOpen(true),
      support: onSupport,
      wellness: onSeeAll,
      none: undefined,
    };
    const h = handlers[t.action];
    // Opening a guided tool counts as doing it; plain tasks are ticked by hand.
    if (h) {
      if (t.action !== "checkin") setTaskDone(userId, t.id, true);
      h();
    } else toggle(t);
  };

  const shown = variant === "compact" ? plan.slice(0, 3) : plan;
  const count = plan.filter((t) => done.includes(t.id)).length;
  const allDone = count === plan.length;
  const showUps = week.filter((d) => d.done > 0).length;

  return (
    <section className="rounded-3xl bg-white border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(26,36,34,0.04)]">
      <div className="flex items-center gap-4">
        <ProgressRing done={count} total={plan.length} />
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-navy-600">Today&apos;s plan</p>
          <h2 className="font-display text-xl font-semibold text-ink leading-tight">
            {allDone ? "You did everything today 🌱" : count === 0 ? "Small steps for today" : "Nice — keep going"}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {profile?.goals?.length ? "Picked from your goals" : "Personalise it from your Profile"} · about{" "}
            {plan.reduce((a, t) => a + (done.includes(t.id) ? 0 : t.minutes), 0)} min left
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {shown.map((t) => {
          const isDone = done.includes(t.id);
          return (
            <li key={t.id} className={`flex items-center gap-3 rounded-2xl border p-3 transition-smooth ${isDone ? "bg-safe-50/60 border-safe-200" : "bg-surface/60 border-slate-200/70"}`}>
              <button
                type="button"
                onClick={() => toggle(t)}
                aria-label={isDone ? `Mark "${t.title}" as not done` : `Mark "${t.title}" as done`}
                aria-pressed={isDone}
                className={`w-7 h-7 rounded-full border-2 shrink-0 flex items-center justify-center cursor-pointer ${
                  isDone ? "bg-safe-600 border-safe-600 text-white" : "border-slate-300 bg-white hover:border-navy-400"
                }`}
              >
                {isDone && <Check className="w-4 h-4" strokeWidth={3} />}
              </button>
              <button type="button" onClick={() => open(t)} className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer">
                <span className="text-xl leading-none">{t.emoji}</span>
                <span className="flex-1 min-w-0">
                  <span className={`block text-sm font-semibold ${isDone ? "text-slate-500 line-through decoration-slate-300" : "text-ink"}`}>{t.title}</span>
                  <span className="block text-[11px] text-slate-500 truncate">
                    {t.minutes} min{t.reason ? ` · ${t.reason}` : ""}
                  </span>
                  {variant === "full" && !isDone && <span className="block text-xs text-slate-600 mt-1 leading-snug">{t.detail}</span>}
                </span>
                {t.action !== "none" && <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />}
              </button>
            </li>
          );
        })}
      </ul>

      {variant === "compact" && plan.length > shown.length && onSeeAll && (
        <button type="button" onClick={onSeeAll} className="mt-3 w-full text-sm font-semibold text-navy-700 hover:underline cursor-pointer">
          See all {plan.length} tasks
        </button>
      )}

      {variant === "full" && (
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">This week</p>
            <p className="text-xs text-slate-500">
              You showed up {showUps} of 7 days
            </p>
          </div>
          <div className="mt-2.5 grid grid-cols-7 gap-1.5">
            {week.map((d) => (
              <div key={d.key} className="flex flex-col items-center gap-1">
                <span
                  className={`w-full h-9 rounded-xl flex items-center justify-center text-xs font-bold ${
                    d.done >= 3 ? "bg-navy-600 text-white" : d.done > 0 ? "bg-navy-100 text-navy-800" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {d.done || ""}
                </span>
                <span className="text-[10px] font-semibold text-slate-500">{d.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500 flex items-start gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-navy-500 shrink-0 mt-0.5" />
            Missing a day is okay. What matters is coming back — not a perfect streak.
          </p>
        </div>
      )}

      <CalmingToolkitModal open={!!toolkit} onClose={() => setToolkit(null)} initialTab={toolkit ?? "breathing"} />
      <SafetyPlanModal open={safetyOpen} onClose={() => setSafetyOpen(false)} />
    </section>
  );
}
