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
} from "lucide-react";
import { Button, Card, Modal } from "../../components/ds";

interface CalmingToolkitModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: "breathing" | "grounding";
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
    subtitle: "Gentle stress relief",
    phases: [
      { key: "inhale", label: "Inhale Slowly", duration: 4, instruction: "Breathe in gently through your nose" },
      { key: "hold", label: "Hold Softly", duration: 4, instruction: "Let your shoulders drop and stay still" },
      { key: "exhale", label: "Exhale Long", duration: 6, instruction: "Breathe out slowly through your mouth" },
    ],
  },
  box: {
    title: "4-4-4-4 Box",
    subtitle: "Steadies racing thoughts",
    phases: [
      { key: "inhale", label: "Inhale", duration: 4, instruction: "Draw a steady breath in" },
      { key: "hold", label: "Hold", duration: 4, instruction: "Pause gently without tension" },
      { key: "exhale", label: "Exhale", duration: 4, instruction: "Release the air smoothly" },
      { key: "hold", label: "Rest Empty", duration: 4, instruction: "Rest before the next cycle" },
    ],
  },
  sleep: {
    title: "4-7-8 Rest",
    subtitle: "Deep evening wind-down",
    phases: [
      { key: "inhale", label: "Inhale", duration: 4, instruction: "Quietly breathe in through your nose" },
      { key: "hold", label: "Hold", duration: 7, instruction: "Let your whole body soften" },
      { key: "exhale", label: "Slow Exhale", duration: 8, instruction: "Let go of tension on a long exhale" },
    ],
  },
};

const GROUNDING_STEPS = [
  { id: "see", Icon: Eye, title: "5 things you can see", prompt: "Look around and notice five calm details (a colour, light, or object)." },
  { id: "feel", Icon: Hand, title: "4 things you can feel", prompt: "Notice four physical sensations — your feet on the floor, fabric, or chair." },
  { id: "hear", Icon: Ear, title: "3 things you can hear", prompt: "Listen gently for three ambient sounds near or far." },
  { id: "smell", Icon: Wind, title: "2 calming scents or breaths", prompt: "Take two slow breaths and notice any scent or fresh air around you." },
  { id: "safe", Icon: ShieldCheck, title: "1 reassuring truth", prompt: 'Remind yourself: "I am safe in this moment, and support is available."' },
];

export default function CalmingToolkitModal({
  open,
  onClose,
  initialTab = "breathing",
}: CalmingToolkitModalProps) {
  const [activeTab, setActiveTab] = useState<"breathing" | "grounding">(initialTab);
  const [pattern, setPattern] = useState<PatternKey>("calm");
  const [isRunning, setIsRunning] = useState(false);
  const [breathState, setBreathState] = useState({
    phaseIdx: 0,
    secondsLeft: BREATH_PATTERNS.calm.phases[0].duration,
    completedCycles: 0,
  });
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);

  const phases = BREATH_PATTERNS[pattern].phases;

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) {
      setIsRunning(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !isRunning) return;

    const timer = window.setInterval(() => {
      setBreathState((prev) => {
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        const nextIdx = (prev.phaseIdx + 1) % phases.length;
        return {
          phaseIdx: nextIdx,
          secondsLeft: phases[nextIdx].duration,
          completedCycles: nextIdx === 0 ? prev.completedCycles + 1 : prev.completedCycles,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [open, isRunning, phases]);

  const currentPhase = phases[breathState.phaseIdx] ?? phases[0];

  const selectPattern = (nextPattern: PatternKey) => {
    setPattern(nextPattern);
    setIsRunning(false);
    setBreathState({
      phaseIdx: 0,
      secondsLeft: BREATH_PATTERNS[nextPattern].phases[0].duration,
      completedCycles: 0,
    });
  };

  const resetBreathing = () => {
    setIsRunning(false);
    setBreathState({
      phaseIdx: 0,
      secondsLeft: phases[0].duration,
      completedCycles: 0,
    });
  };

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const groundingProgress = Math.round((checkedSteps.length / GROUNDING_STEPS.length) * 100);
  const phaseProgress =
    ((currentPhase.duration - breathState.secondsLeft + 1) / currentPhase.duration) * 100;
  const ringR = 54;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - Math.min(1, phaseProgress / 100));

  return (
    <Modal open={open} onClose={onClose} title="Calming & Grounding Toolkit" maxWidth="max-w-md">
      <div className="space-y-4">
        {/* Mode switcher */}
        <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/70">
          <button
            type="button"
            onClick={() => setActiveTab("breathing")}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold font-display transition-smooth cursor-pointer ${
              activeTab === "breathing" ? "bg-white shadow-sm text-navy-950" : "text-slate-600"
            }`}
          >
            <Wind className="w-3.5 h-3.5 text-navy-600" />
            Guided Breathing
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("grounding")}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold font-display transition-smooth cursor-pointer ${
              activeTab === "grounding" ? "bg-white shadow-sm text-navy-950" : "text-slate-600"
            }`}
          >
            <Hand className="w-3.5 h-3.5 text-safe-600" />
            5-4-3-2-1 Grounding
          </button>
        </div>

        {activeTab === "breathing" ? (
          <div className="space-y-4">
            {/* Pattern selector */}
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(BREATH_PATTERNS) as PatternKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectPattern(key)}
                  className={`px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                    pattern === key
                      ? "bg-navy-50 border-navy-400 text-navy-950"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <p className="text-xs font-bold font-display">{BREATH_PATTERNS[key].title}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{BREATH_PATTERNS[key].subtitle}</p>
                </button>
              ))}
            </div>

            <Card padding="lg" className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 border-0 text-white text-center relative overflow-hidden">
              <div className="flex flex-col items-center py-2 relative z-10">
                <div
                  className="relative w-36 h-36 flex items-center justify-center transition-transform duration-1000"
                  style={{
                    transform:
                      currentPhase.key === "inhale" || currentPhase.key === "hold"
                        ? "scale(1.06)"
                        : "scale(0.94)",
                  }}
                >
                  <svg width={132} height={132} className="-rotate-90">
                    <circle
                      cx={66}
                      cy={66}
                      r={ringR}
                      fill="rgba(255,255,255,0.06)"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth={6}
                    />
                    <circle
                      cx={66}
                      cy={66}
                      r={ringR}
                      fill="none"
                      stroke="#6CBF7C"
                      strokeWidth={6}
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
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

                <p className="text-sm font-semibold mt-3 text-white">{currentPhase.instruction}</p>
                <p className="text-xs text-slate-300 mt-1">
                  Completed cycles: <span className="font-bold text-white tabular-nums">{breathState.completedCycles}</span>
                </p>
              </div>
            </Card>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="primary"
                size="md"
                className="flex-1"
                onClick={() => setIsRunning((r) => !r)}
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? "Pause" : "Start Breathing"}
              </Button>
              <Button type="button" variant="outline" size="md" onClick={resetBreathing}>
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Tap each step as you notice it around you</span>
              <span className="font-bold text-navy-800 tabular-nums">
                {checkedSteps.length}/{GROUNDING_STEPS.length}
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-safe-500 rounded-full transition-all duration-500"
                style={{ width: `${groundingProgress}%` }}
              />
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {GROUNDING_STEPS.map((step) => {
                const done = checkedSteps.includes(step.id);
                const StepIcon = step.Icon;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-smooth flex items-start gap-3 cursor-pointer ${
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

            {checkedSteps.length === GROUNDING_STEPS.length && (
              <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-safe-50 border border-safe-200 text-xs text-safe-700 font-semibold">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Well done — you are grounded in the present moment.</span>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setCheckedSteps([])}
              >
                Reset Checklist
              </Button>
              <Button type="button" variant="primary" size="sm" className="flex-1" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
