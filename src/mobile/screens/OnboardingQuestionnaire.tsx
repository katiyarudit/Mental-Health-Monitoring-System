"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Lock, PhoneCall, Sparkles } from "lucide-react";
import {
  AGE_RANGES,
  CHECKIN_TIMES,
  COPING,
  GENDERS,
  GOALS,
  PHQ4_ANSWERS,
  PHQ4_ITEMS,
  SLEEP,
  STRESSORS,
  SUPPORT,
  buildDailyPlan,
  phq4Score,
  type Choice,
} from "../../lib/carePlan";
import { usersService, type CitizenAuthUser, type CitizenProfile } from "../../services/users";

interface Props {
  user: CitizenAuthUser;
  /** Re-running from Profile: start from saved answers and don't show the intro. */
  editing?: boolean;
  onDone: (user: CitizenAuthUser) => void;
  onCancel?: () => void;
}

type StepId =
  | "intro"
  | "about"
  | "gender"
  | "goals"
  | "stressors"
  | "sleep"
  | "phq0"
  | "phq1"
  | "phq2"
  | "phq3"
  | "support"
  | "hearing"
  | "coping"
  | "time"
  | "plan";

function Chip({ choice, selected, onClick, disabled }: { choice: Choice; selected: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled && !selected}
      aria-pressed={selected}
      className={`flex items-center gap-2.5 w-full text-left px-4 py-3.5 rounded-2xl border-2 text-[15px] font-medium transition-smooth cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        selected ? "border-navy-600 bg-navy-50 text-navy-900" : "border-slate-200 bg-white text-slate-700 hover:border-navy-200"
      }`}
    >
      {choice.emoji && <span className="text-lg leading-none">{choice.emoji}</span>}
      <span className="flex-1">{choice.label}</span>
      <span
        className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${
          selected ? "border-navy-600 bg-navy-600 text-white" : "border-slate-300"
        }`}
      >
        {selected && <Check className="w-3 h-3" strokeWidth={3} />}
      </span>
    </button>
  );
}

function Q({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-[26px] leading-tight font-semibold text-ink">{title}</h1>
      {hint && <p className="text-sm text-slate-600 mt-1.5">{hint}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

export default function OnboardingQuestionnaire({ user, editing, onDone, onCancel }: Props) {
  const [p, setP] = useState<CitizenProfile>(() => ({
    nickname: user.name?.split(" ")[0] ?? "",
    goals: [],
    stressors: [],
    supportPeople: [],
    copingPrefs: [],
    ...(user.profile ?? {}),
  }));
  const [phq, setPhq] = useState<(number | undefined)[]>(() => user.profile?.phq4 ?? [undefined, undefined, undefined, undefined]);
  const [hearingUnknown, setHearingUnknown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const steps: StepId[] = useMemo(
    () => [
      ...(editing ? [] : (["intro"] as StepId[])),
      "about",
      "gender",
      "goals",
      "stressors",
      "sleep",
      "phq0",
      "phq1",
      "phq2",
      "phq3",
      "support",
      "hearing",
      "coping",
      "time",
      "plan",
    ],
    [editing]
  );
  const [i, setI] = useState(0);
  const step = steps[i];
  const progress = Math.round((i / (steps.length - 1)) * 100);

  const set = <K extends keyof CitizenProfile>(k: K, v: CitizenProfile[K]) => setP((prev) => ({ ...prev, [k]: v }));
  const toggle = (k: "goals" | "stressors" | "supportPeople" | "copingPrefs", id: string, max?: number) =>
    setP((prev) => {
      const cur = prev[k] ?? [];
      if (cur.includes(id)) return { ...prev, [k]: cur.filter((x) => x !== id) };
      if (max && cur.length >= max) return prev;
      // "No one right now" is exclusive of the other support options.
      if (k === "supportPeople") return { ...prev, [k]: id === "none" ? ["none"] : [...cur.filter((x) => x !== "none"), id] };
      return { ...prev, [k]: [...cur, id] };
    });

  const next = () => setI((n) => Math.min(n + 1, steps.length - 1));
  const back = () => (i === 0 ? onCancel?.() : setI((n) => n - 1));

  const phqComplete = phq.every((v) => v !== undefined) ? (phq as number[]) : undefined;
  const score = phq4Score(phqComplete);
  const plan = buildDailyPlan({ ...p, phq4: phqComplete }, user.id);

  const save = async () => {
    setSaving(true);
    setError(null);
    const payload = { ...p, phq4: phqComplete, hearingDate: hearingUnknown ? null : p.hearingDate || null, complete: true };
    try {
      const updated = await usersService.updateProfile(user.id, payload);
      onDone(updated);
    } catch {
      // Keep the person moving even offline; answers are kept on this device and can be re-saved from Profile.
      setError(null);
      onDone({ ...user, onboarding_completed: true, profile: { ...payload } });
    } finally {
      setSaving(false);
    }
  };

  const canContinue =
    step === "about" ? !!p.nickname?.trim() : step.startsWith("phq") ? phq[Number(step.slice(3))] !== undefined : true;
  const optional = !["intro", "about", "plan"].includes(step);

  const body = () => {
    switch (step) {
      case "intro":
        return (
          <div className="animate-fade-in flex flex-col items-center text-center pt-6">
            <span className="w-16 h-16 rounded-3xl bg-navy-50 text-navy-700 flex items-center justify-center">
              <Sparkles className="w-8 h-8" />
            </span>
            <h1 className="font-display text-[28px] leading-tight font-semibold text-ink mt-5">
              Welcome, {user.name?.split(" ")[0] || "friend"}.
              <br />
              Let&apos;s make this space yours.
            </h1>
            <p className="text-[15px] text-slate-600 mt-3 max-w-sm">
              A few quick questions — about 3 minutes — so we can build a daily plan that fits your life. You can skip
              anything you don&apos;t want to answer.
            </p>
            <div className="mt-6 w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-4 text-left space-y-2.5">
              {["Your answers stay private", "Only your counsellor can see your check-ins", "Change your answers any time in Profile"].map((t) => (
                <p key={t} className="flex items-center gap-2.5 text-sm text-slate-700">
                  <Lock className="w-4 h-4 text-navy-600 shrink-0" /> {t}
                </p>
              ))}
            </div>
          </div>
        );
      case "about":
        return (
          <Q title="What should we call you?" hint="A first name or nickname is fine.">
            <input
              autoFocus
              value={p.nickname ?? ""}
              onChange={(e) => set("nickname", e.target.value)}
              placeholder="e.g. Priya"
              maxLength={40}
              className="w-full h-14 px-4 rounded-2xl border-2 border-slate-200 bg-white text-lg font-medium focus:outline-none focus:border-navy-600"
            />
            <p className="text-sm font-semibold text-slate-700 mt-6 mb-2.5">Your age</p>
            <div className="grid grid-cols-3 gap-2">
              {AGE_RANGES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => set("ageRange", a.id)}
                  aria-pressed={p.ageRange === a.id}
                  className={`h-12 rounded-xl border-2 text-sm font-semibold cursor-pointer ${
                    p.ageRange === a.id ? "border-navy-600 bg-navy-50 text-navy-900" : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </Q>
        );
      case "gender":
        return (
          <Q title="How do you describe yourself?" hint="This helps us suggest the right helplines and support.">
            <div className="space-y-2">
              {GENDERS.map((g) => (
                <Chip key={g.id} choice={g} selected={p.gender === g.id} onClick={() => set("gender", g.id)} />
              ))}
            </div>
          </Q>
        );
      case "goals":
        return (
          <Q title="What would you like help with?" hint={`Pick up to 3 · ${(p.goals ?? []).length}/3 chosen`}>
            <div className="space-y-2">
              {GOALS.map((g) => (
                <Chip
                  key={g.id}
                  choice={g}
                  selected={!!p.goals?.includes(g.id)}
                  disabled={(p.goals ?? []).length >= 3}
                  onClick={() => toggle("goals", g.id, 3)}
                />
              ))}
            </div>
          </Q>
        );
      case "stressors":
        return (
          <Q title="What's weighing on you most right now?" hint="Choose any that apply.">
            <div className="space-y-2">
              {STRESSORS.map((s) => (
                <Chip key={s.id} choice={s} selected={!!p.stressors?.includes(s.id)} onClick={() => toggle("stressors", s.id)} />
              ))}
            </div>
          </Q>
        );
      case "sleep":
        return (
          <Q title="How have you been sleeping lately?">
            <div className="space-y-2">
              {SLEEP.map((s) => (
                <Chip key={s.id} choice={s} selected={p.sleep === s.id} onClick={() => set("sleep", s.id)} />
              ))}
            </div>
          </Q>
        );
      case "phq0":
      case "phq1":
      case "phq2":
      case "phq3": {
        const n = Number(step.slice(3));
        return (
          <Q title={PHQ4_ITEMS[n]} hint={`Over the last 2 weeks, how often has this bothered you? · ${n + 1} of 4`}>
            <div className="space-y-2">
              {PHQ4_ANSWERS.map((label, v) => (
                <Chip
                  key={label}
                  choice={{ id: String(v), label }}
                  selected={phq[n] === v}
                  onClick={() => {
                    setPhq((prev) => prev.map((x, j) => (j === n ? v : x)));
                    setTimeout(next, 180);
                  }}
                />
              ))}
            </div>
          </Q>
        );
      }
      case "support":
        return (
          <Q title="Who do you have around you?" hint="People you could talk to if things get hard.">
            <div className="space-y-2">
              {SUPPORT.map((s) => (
                <Chip key={s.id} choice={s} selected={!!p.supportPeople?.includes(s.id)} onClick={() => toggle("supportPeople", s.id)} />
              ))}
            </div>
            <div className="mt-5 rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
              <p className="text-sm font-semibold text-ink">Trusted contact (optional)</p>
              <p className="text-xs text-slate-500 -mt-2">Someone we can show on your SOS screen. We never contact them without you.</p>
              <input
                value={p.trustedContactName ?? ""}
                onChange={(e) => set("trustedContactName", e.target.value)}
                placeholder="Name"
                maxLength={60}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-navy-600"
              />
              <input
                value={p.trustedContactPhone ?? ""}
                onChange={(e) => set("trustedContactPhone", e.target.value.replace(/[^\d+\s-]/g, ""))}
                placeholder="Phone number"
                inputMode="tel"
                maxLength={20}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-navy-600"
              />
            </div>
          </Q>
        );
      case "hearing":
        return (
          <Q title="Do you have a court hearing coming up?" hint="We'll give you extra support in the days before it.">
            <input
              type="date"
              value={hearingUnknown ? "" : p.hearingDate ?? ""}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => {
                setHearingUnknown(false);
                set("hearingDate", e.target.value);
              }}
              className="w-full h-14 px-4 rounded-2xl border-2 border-slate-200 bg-white text-base font-medium focus:outline-none focus:border-navy-600"
            />
            <div className="mt-3">
              <Chip
                choice={{ id: "unknown", label: "No date yet / not sure" }}
                selected={hearingUnknown}
                onClick={() => {
                  setHearingUnknown((v) => !v);
                  set("hearingDate", null);
                }}
              />
            </div>
          </Q>
        );
      case "coping":
        return (
          <Q title="What usually helps you feel calmer?" hint="We'll put more of these in your daily plan.">
            <div className="grid grid-cols-1 gap-2">
              {COPING.map((c) => (
                <Chip key={c.id} choice={c} selected={!!p.copingPrefs?.includes(c.id)} onClick={() => toggle("copingPrefs", c.id)} />
              ))}
            </div>
          </Q>
        );
      case "time":
        return (
          <Q title="When is a good time for your daily check-in?" hint="We'll remind you gently at this time.">
            <div className="grid grid-cols-2 gap-2">
              {CHECKIN_TIMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => set("checkInTime", t.id)}
                  aria-pressed={p.checkInTime === t.id}
                  className={`h-24 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    p.checkInTime === t.id ? "border-navy-600 bg-navy-50" : "border-slate-200 bg-white"
                  }`}
                >
                  <span className="text-2xl">{t.emoji}</span>
                  <span className="text-sm font-semibold text-ink">{t.label}</span>
                </button>
              ))}
            </div>
          </Q>
        );
      case "plan":
        return (
          <div className="animate-fade-in">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-navy-600">All set</p>
            <h1 className="font-display text-[26px] leading-tight font-semibold text-ink mt-1">
              Here&apos;s your plan for today, {p.nickname || "friend"}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">Small steps, picked from your answers. Do what you can — every step counts.</p>

            {score && (score.band === "moderate" || score.band === "severe") && (
              <div className="mt-5 rounded-2xl bg-critical-50 border border-critical-200 p-4">
                <p className="font-semibold text-ink">It sounds like the last two weeks have been really hard.</p>
                <p className="text-sm text-slate-700 mt-1">
                  If you have an assigned counsellor, we&apos;ll ask them to call you. You can also talk to someone right now — it&apos;s free.
                </p>
                <a href="tel:14416" className="mt-3 inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-critical-600 text-white text-sm font-semibold">
                  <PhoneCall className="w-4 h-4" /> Call Tele-MANAS 14416
                </a>
              </div>
            )}
            {score && score.band === "mild" && (
              <div className="mt-5 rounded-2xl bg-risk-50 border border-risk-200 p-4 text-sm text-slate-700">
                You&apos;ve been carrying some stress. Your daily check-ins will help you and your counsellor spot what helps.
              </div>
            )}

            <div className="mt-5 space-y-2">
              {plan.map((t) => (
                <div key={t.id} className="flex items-center gap-3 rounded-2xl bg-white border border-slate-200 p-3.5">
                  <span className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-xl">{t.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink">{t.title}</p>
                    <p className="text-xs text-slate-500">
                      {t.minutes} min{t.reason ? ` · ${t.reason}` : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {error && <p className="text-sm text-critical-700 mt-3">{error}</p>}
          </div>
        );
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-surface">
      <div className="shrink-0 px-5 pt-4 pb-3 max-w-lg w-full mx-auto">
        <div className="flex items-center gap-3">
          {(i > 0 || onCancel) && (
            <button type="button" onClick={back} aria-label="Back" className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 cursor-pointer">
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-navy-600 rounded-full transition-all duration-500" style={{ width: `${Math.max(progress, 4)}%` }} />
          </div>
          {optional && (
            <button type="button" onClick={next} className="text-sm font-semibold text-slate-500 hover:text-ink px-1 cursor-pointer">
              Skip
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        <div className="max-w-lg mx-auto pt-4" key={step}>
          {body()}
        </div>
      </div>

      <div className="shrink-0 px-5 py-4 bg-surface/95 border-t border-slate-200/70">
        <div className="max-w-lg mx-auto">
          {step === "plan" ? (
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="w-full h-14 rounded-2xl bg-navy-700 hover:bg-navy-800 text-white font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving…" : editing ? "Save my answers" : "Start my plan"} <ArrowRight className="w-4 h-4" />
            </button>
          ) : step.startsWith("phq") ? (
            <p className="text-center text-xs text-slate-500">Tap an answer to continue. There are no right or wrong answers.</p>
          ) : (
            <button
              type="button"
              onClick={next}
              disabled={!canContinue}
              className="w-full h-14 rounded-2xl bg-navy-700 hover:bg-navy-800 text-white font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
            >
              {step === "intro" ? "Let's begin" : "Continue"} <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
