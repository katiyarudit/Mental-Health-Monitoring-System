"use client";

import React, { useEffect, useState } from "react";
import {
  Wind,
  Hand,
  Eye,
  Ear,
  ShieldCheck,
  CheckCircle2,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  RefreshCw,
  Feather,
  Trash2,
  Sun,
  Moon,
  Heart,
  ClipboardCheck,
  Activity,
  ArrowRight,
  BookmarkCheck,
} from "lucide-react";
import { Button, Card, ProgressBar, SectionHeader } from "../../components/ds";
import { DAILY_MICRO_ACTIVITIES, WELLNESS_AFFIRMATIONS } from "../../data/sampleData";

interface ActivitiesScreenProps {
  onStartCheckIn?: () => void;
}

type PatternKey = "calm" | "box" | "sleep";

interface BreathPhase {
  key: "inhale" | "hold" | "exhale";
  label: string;
  duration: number;
  instruction: string;
}

const BREATH_PATTERNS: Record<PatternKey, { title: string; subtitle: string; phases: BreathPhase[] }> = {
  calm: {
    title: "4-4-6 Calm",
    subtitle: "Steady stress relief",
    phases: [
      { key: "inhale", label: "Inhale", duration: 4, instruction: "Breathe in gently through your nose" },
      { key: "hold", label: "Hold Softly", duration: 4, instruction: "Relax your shoulders and jaw" },
      { key: "exhale", label: "Exhale Long", duration: 6, instruction: "Breathe out slowly like fogging glass" },
    ],
  },
  box: {
    title: "4-4-4-4 Box",
    subtitle: "Focus & steadiness",
    phases: [
      { key: "inhale", label: "Inhale", duration: 4, instruction: "Draw a slow, even breath in" },
      { key: "hold", label: "Hold", duration: 4, instruction: "Hold lightly without straining" },
      { key: "exhale", label: "Exhale", duration: 4, instruction: "Empty your lungs smoothly" },
      { key: "hold", label: "Rest", duration: 4, instruction: "Pause gently before inhaling" },
    ],
  },
  sleep: {
    title: "4-7-8 Sleep",
    subtitle: "Evening wind-down",
    phases: [
      { key: "inhale", label: "Inhale", duration: 4, instruction: "Quietly breathe in for 4 counts" },
      { key: "hold", label: "Hold", duration: 7, instruction: "Let your whole body soften" },
      { key: "exhale", label: "Exhale", duration: 8, instruction: "Slowly let the day go" },
    ],
  },
};

const GROUNDING_STEPS = [
  { id: "see", Icon: Eye, title: "5 things you can see", prompt: "Name five quiet objects or colours in front of you." },
  { id: "feel", Icon: Hand, title: "4 things you can feel", prompt: "Feel your feet on the floor, cool air, or warm fabric." },
  { id: "hear", Icon: Ear, title: "3 things you can hear", prompt: "Notice three gentle sounds near you or outside." },
  { id: "breath", Icon: Wind, title: "2 calm breaths", prompt: "Take two slow, unhurried breaths and notice the air." },
  { id: "truth", Icon: ShieldCheck, title: "1 steady truth", prompt: "Remind yourself: I am present in this moment, and help is available." },
];

const BODY_SCAN_STEPS = [
  {
    id: "shoulders",
    area: "Shoulders & Neck",
    cue: "Raise your shoulders up toward your ears for 4 seconds, then let them drop completely heavy.",
  },
  {
    id: "hands",
    area: "Hands & Wrists",
    cue: "Gently curl your fingers into soft fists for 4 seconds, then spread your palms wide open.",
  },
  {
    id: "jaw",
    area: "Jaw & Forehead",
    cue: "Unclench your back teeth, let your tongue rest softly, and smooth the space between your eyebrows.",
  },
  {
    id: "chest",
    area: "Chest & Belly",
    cue: "Place one warm palm over your chest and notice three slow rises and falls of your breath.",
  },
  {
    id: "feet",
    area: "Legs & Feet",
    cue: "Press both soles gently into the ground and feel the solid floor supporting your full weight.",
  },
];

const ACTIVITY_ICONS = {
  body: Activity,
  checkin: ClipboardCheck,
  breath: Wind,
  mind: Sun,
  rest: Moon,
};

function getTodayKey() {
  return `mindsafe_wellness_tasks_${new Date().toISOString().slice(0, 10)}`;
}

export default function ActivitiesScreen({ onStartCheckIn }: ActivitiesScreenProps) {
  // 1. Daily checklist persisted per day
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);

  // 2. Breathing studio
  const [pattern, setPattern] = useState<PatternKey>("calm");
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathState, setBreathState] = useState({
    phaseIdx: 0,
    secondsLeft: BREATH_PATTERNS.calm.phases[0].duration,
    cycles: 0,
  });

  // 3. Exercise tab: grounding vs body scan
  const [exerciseTab, setExerciseTab] = useState<"grounding" | "body">("grounding");
  const [groundingDone, setGroundingDone] = useState<string[]>([]);
  const [bodyStepIdx, setBodyStepIdx] = useState(0);
  const [bodyTimerRunning, setBodyTimerRunning] = useState(false);
  const [bodySeconds, setBodySeconds] = useState(15);

  // 4. Affirmation & Worry Release
  const [affirmationIdx, setAffirmationIdx] = useState(0);
  const [thoughtInput, setThoughtInput] = useState("");
  const [savedWins, setSavedWins] = useState<string[]>([]);
  const [releaseBanner, setReleaseBanner] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const rawTasks = window.localStorage.getItem(getTodayKey());
      if (rawTasks) setCompletedTasks(JSON.parse(rawTasks));
      const rawWins = window.localStorage.getItem("mindsafe_private_wins");
      if (rawWins) setSavedWins(JSON.parse(rawWins));
    } catch {
      // Ignore invalid JSON
    }
  }, []);

  const toggleTask = (id: string) => {
    setCompletedTasks((prev) => {
      const next = prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id];
      if (typeof window !== "undefined") {
        window.localStorage.setItem(getTodayKey(), JSON.stringify(next));
      }
      return next;
    });
  };

  // Breathing timer effect
  const phases = BREATH_PATTERNS[pattern].phases;
  useEffect(() => {
    if (!isBreathing) return;
    const timer = window.setInterval(() => {
      setBreathState((prev) => {
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        const nextIdx = (prev.phaseIdx + 1) % phases.length;
        return {
          phaseIdx: nextIdx,
          secondsLeft: phases[nextIdx].duration,
          cycles: nextIdx === 0 ? prev.cycles + 1 : prev.cycles,
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isBreathing, phases]);

  // Body scan 15s step timer
  useEffect(() => {
    if (!bodyTimerRunning) return;
    const timer = window.setInterval(() => {
      setBodySeconds((prev) => {
        if (prev > 1) return prev - 1;
        if (bodyStepIdx < BODY_SCAN_STEPS.length - 1) {
          setBodyStepIdx((idx) => idx + 1);
          return 15;
        }
        setBodyTimerRunning(false);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [bodyTimerRunning, bodyStepIdx]);

  const currentPhase = phases[breathState.phaseIdx] ?? phases[0];
  const phasePct = ((currentPhase.duration - breathState.secondsLeft + 1) / currentPhase.duration) * 100;
  const r = 56;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - Math.min(1, phasePct / 100));

  const switchPattern = (next: PatternKey) => {
    setPattern(next);
    setIsBreathing(false);
    setBreathState({
      phaseIdx: 0,
      secondsLeft: BREATH_PATTERNS[next].phases[0].duration,
      cycles: 0,
    });
  };

  const toggleGrounding = (id: string) => {
    setGroundingDone((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSaveWin = () => {
    const trimmed = thoughtInput.trim();
    if (!trimmed) return;
    const next = [trimmed, ...savedWins].slice(0, 5);
    setSavedWins(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("mindsafe_private_wins", JSON.stringify(next));
    }
    setThoughtInput("");
    setReleaseBanner("Saved privately to your reflection notes.");
  };

  const handleReleaseWorry = () => {
    if (!thoughtInput.trim()) return;
    setThoughtInput("");
    setReleaseBanner("Breathe out — let that weight go for this moment.");
  };

  const taskPct = Math.round((completedTasks.length / DAILY_MICRO_ACTIVITIES.length) * 100);
  const currentAffirmation = WELLNESS_AFFIRMATIONS[affirmationIdx];

  return (
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-6">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-safe-700 mb-0.5">
            Calm &amp; Care Activities
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-navy-950">
            Wellness &amp; Exercises
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Short, gentle practices to help settle anxiety before court dates or difficult days.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 bg-safe-50 border border-safe-200 text-safe-700 px-3.5 py-2 rounded-2xl text-xs font-bold self-start sm:self-auto">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="tabular-nums">
            {completedTasks.length}/{DAILY_MICRO_ACTIVITIES.length} habits done today
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Guided Breathing Studio + Daily Self-Care Checklist */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Guided Breathing Studio */}
          <Card padding="lg" className="overflow-hidden">
            <SectionHeader
              title="Guided Breathing Studio"
              subtitle="Choose a rhythm and follow the visual pace"
              action={
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 bg-navy-50 px-2.5 py-1 rounded-full">
                  <Wind className="w-3.5 h-3.5" /> Live Timer
                </span>
              }
            />

            {/* Pattern Switcher */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {(Object.keys(BREATH_PATTERNS) as PatternKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => switchPattern(key)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    pattern === key
                      ? "bg-navy-50 border-navy-500 text-navy-950 shadow-2xs"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <p className="text-xs font-bold font-display">{BREATH_PATTERNS[key].title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{BREATH_PATTERNS[key].subtitle}</p>
                </button>
              ))}
            </div>

            {/* Breathing Visual Orb */}
            <div className="rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-6 text-white text-center relative overflow-hidden">
              <div
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full opacity-25 blur-2xl"
                style={{ background: "radial-gradient(circle, rgba(74,222,128,0.6) 0%, transparent 70%)" }}
              />
              <div className="relative z-10 flex flex-col items-center">
                <div
                  className="relative w-36 h-36 flex items-center justify-center transition-transform duration-1000"
                  style={{
                    transform:
                      currentPhase.key === "inhale" || currentPhase.key === "hold"
                        ? "scale(1.07)"
                        : "scale(0.93)",
                  }}
                >
                  <svg width={136} height={136} className="-rotate-90">
                    <circle
                      cx={68}
                      cy={68}
                      r={r}
                      fill="rgba(255,255,255,0.06)"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth={6}
                    />
                    <circle
                      cx={68}
                      cy={68}
                      r={r}
                      fill="none"
                      stroke="#6CBF7C"
                      strokeWidth={6}
                      strokeDasharray={circ}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                      style={{ transition: "stroke-dashoffset 0.9s linear" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold font-display tabular-nums leading-none">
                      {breathState.secondsLeft}s
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-safe-300 mt-1">
                      {currentPhase.label}
                    </span>
                  </div>
                </div>

                <p className="text-sm font-semibold text-white mt-3">{currentPhase.instruction}</p>
                <p className="text-xs text-slate-300 mt-1">
                  Completed cycles: <span className="font-bold text-white tabular-nums">{breathState.cycles}</span>
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 mt-4">
              <Button
                type="button"
                variant="primary"
                size="md"
                className="flex-1"
                onClick={() => setIsBreathing((b) => !b)}
              >
                {isBreathing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isBreathing ? "Pause Session" : "Start Breathing"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => switchPattern(pattern)}
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>
          </Card>

          {/* Daily Self-Care Checklist */}
          <Card padding="lg">
            <SectionHeader
              title="Daily Care Rituals"
              subtitle="Small gentle steps saved for today"
              action={
                <span className="text-xs font-bold font-mono-data text-safe-700 bg-safe-50 border border-safe-200 px-2.5 py-0.5 rounded-full">
                  {taskPct}%
                </span>
              }
            />
            <div className="mb-4">
              <ProgressBar value={taskPct} color="#378A4A" size="sm" />
            </div>

            <div className="space-y-2.5">
              {DAILY_MICRO_ACTIVITIES.map((task) => {
                const done = completedTasks.includes(task.id);
                const Icon = ACTIVITY_ICONS[task.kind];
                return (
                  <div
                    key={task.id}
                    className={`rounded-2xl border p-3.5 flex items-start gap-3 transition-all ${
                      done
                        ? "bg-safe-50/80 border-safe-200"
                        : "bg-white border-slate-200/80 hover:border-navy-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={`Mark ${task.title} complete`}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors cursor-pointer ${
                        done ? "bg-safe-600 text-white" : "bg-navy-50 text-navy-700 hover:bg-navy-100"
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </button>
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => toggleTask(task.id)}>
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-sm font-bold font-display ${
                            done ? "text-safe-700 line-through" : "text-navy-950"
                          }`}
                        >
                          {task.title}
                        </p>
                        <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full shrink-0">
                          {task.duration}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{task.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {onStartCheckIn && (
              <button
                type="button"
                onClick={onStartCheckIn}
                className="mt-4 w-full py-2.5 px-4 rounded-xl bg-navy-50 hover:bg-navy-100 text-navy-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Open Today&apos;s Daily Questions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </Card>
        </div>

        {/* Right Column: Grounding & Body Scan Exercises + Affirmations & Worry Release */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Interactive Grounding & Body Scan Card */}
          <Card padding="lg">
            <SectionHeader
              title="Calming Exercises"
              subtitle="Step-by-step tools for acute overwhelm"
            />

            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/70 mb-4">
              <button
                type="button"
                onClick={() => setExerciseTab("grounding")}
                className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold font-display transition-smooth cursor-pointer ${
                  exerciseTab === "grounding" ? "bg-white shadow-sm text-navy-950" : "text-slate-600"
                }`}
              >
                <Hand className="w-3.5 h-3.5 text-safe-600" />
                5-4-3-2-1 Grounding
              </button>
              <button
                type="button"
                onClick={() => setExerciseTab("body")}
                className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold font-display transition-smooth cursor-pointer ${
                  exerciseTab === "body" ? "bg-white shadow-sm text-navy-950" : "text-slate-600"
                }`}
              >
                <Heart className="w-3.5 h-3.5 text-navy-600" />
                Body Release Scan
              </button>
            </div>

            {exerciseTab === "grounding" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Tap each sense as you ground yourself</span>
                  <span className="font-bold text-navy-800 tabular-nums">
                    {groundingDone.length}/{GROUNDING_STEPS.length}
                  </span>
                </div>
                <ProgressBar
                  value={(groundingDone.length / GROUNDING_STEPS.length) * 100}
                  color="#378A4A"
                  size="sm"
                />
                <div className="space-y-2 pt-1">
                  {GROUNDING_STEPS.map((step) => {
                    const done = groundingDone.includes(step.id);
                    const StepIcon = step.Icon;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => toggleGrounding(step.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                          done
                            ? "bg-safe-50 border-safe-200"
                            : "bg-white border-slate-200 hover:border-navy-300"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            done ? "bg-safe-100 text-safe-700" : "bg-navy-50 text-navy-700"
                          }`}
                        >
                          {done ? <CheckCircle2 className="w-4 h-4" /> : <StepIcon className="w-4 h-4" />}
                        </div>
                        <div className="flex-1">
                          <p
                            className={`text-sm font-bold font-display ${
                              done ? "text-safe-700 line-through" : "text-navy-950"
                            }`}
                          >
                            {step.title}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{step.prompt}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {groundingDone.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setGroundingDone([])}
                    className="text-xs font-semibold text-navy-700 hover:underline cursor-pointer"
                  >
                    Reset grounding checklist
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>
                    Step {bodyStepIdx + 1} of {BODY_SCAN_STEPS.length}
                  </span>
                  <span className="font-mono-data font-bold text-navy-800">{bodySeconds}s cue</span>
                </div>

                <div className="flex gap-1.5">
                  {BODY_SCAN_STEPS.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setBodyStepIdx(idx);
                        setBodyTimerRunning(false);
                        setBodySeconds(15);
                      }}
                      className={`h-2 flex-1 rounded-full transition-colors cursor-pointer ${
                        idx <= bodyStepIdx ? "bg-navy-700" : "bg-slate-200"
                      }`}
                      aria-label={`Jump to ${s.area}`}
                    />
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-navy-50/70 border border-navy-100 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy-700">
                    Focus Area: {BODY_SCAN_STEPS[bodyStepIdx].area}
                  </p>
                  <p className="text-sm text-navy-950 leading-relaxed font-medium">
                    {BODY_SCAN_STEPS[bodyStepIdx].cue}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => setBodyTimerRunning((r) => !r)}
                  >
                    {bodyTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {bodyTimerRunning ? "Pause 15s Cue" : "Start 15s Guided Cue"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setBodyTimerRunning(false);
                      setBodySeconds(15);
                      setBodyStepIdx((i) => (i + 1) % BODY_SCAN_STEPS.length);
                    }}
                  >
                    Next Area <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Affirmation & Private Worry Release Pad */}
          <Card padding="lg" className="space-y-5">
            {/* Gentle Affirmation */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#F7F4EE] to-safe-50/50 border border-navy-100">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy-700">
                  <Sparkles className="w-3.5 h-3.5 text-safe-600" />
                  {currentAffirmation.focus}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setAffirmationIdx((i) => (i + 1) % WELLNESS_AFFIRMATIONS.length)
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  New thought
                </button>
              </div>
              <p className="text-sm font-medium text-navy-950 leading-relaxed">
                &ldquo;{currentAffirmation.quote}&rdquo;
              </p>
            </div>

            {/* Worry Release / Small Win Pad */}
            <div className="space-y-3">
              <div>
                <p className="text-sm font-bold font-display text-navy-950 flex items-center gap-1.5">
                  <Feather className="w-4 h-4 text-navy-600" />
                  Mind Unload &amp; Small Wins
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Write a worry to let go of it, or save a small win privately on your device.
                </p>
              </div>

              {releaseBanner && (
                <div className="p-2.5 rounded-xl bg-safe-50 border border-safe-200 text-xs font-semibold text-safe-700">
                  {releaseBanner}
                </div>
              )}

              <textarea
                rows={3}
                placeholder="What is sitting heavy on your mind, or one small thing you handled today?"
                value={thoughtInput}
                onChange={(e) => {
                  setThoughtInput(e.target.value);
                  if (releaseBanner) setReleaseBanner(null);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-500"
              />

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  disabled={!thoughtInput.trim()}
                  onClick={handleSaveWin}
                >
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  Save Note
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  disabled={!thoughtInput.trim()}
                  onClick={handleReleaseWorry}
                >
                  <Wind className="w-3.5 h-3.5" />
                  Let It Go
                </Button>
              </div>

              {savedWins.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Saved Notes ({savedWins.length})
                  </p>
                  {savedWins.map((note, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-2 text-xs text-slate-700 bg-slate-50 border border-slate-200/70 px-3 py-2 rounded-xl"
                    >
                      <span className="leading-relaxed">{note}</span>
                      <button
                        type="button"
                        aria-label="Delete note"
                        onClick={() => {
                          const next = savedWins.filter((_, i) => i !== idx);
                          setSavedWins(next);
                          if (typeof window !== "undefined") {
                            window.localStorage.setItem("mindsafe_private_wins", JSON.stringify(next));
                          }
                        }}
                        className="text-slate-400 hover:text-critical-600 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
