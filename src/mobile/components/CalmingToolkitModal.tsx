"use client";

import React, { useEffect, useState } from "react";
import { Button, Card, Modal } from "../../components/ds";

interface CalmingToolkitModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: "breathing" | "grounding";
}

type BreathPhase = "inhale" | "hold" | "exhale";

const BREATH_PHASES: Array<{ key: BreathPhase; label: string; duration: number; instruction: string }> = [
  { key: "inhale", label: "Inhale Slowly", duration: 4, instruction: "Breathe in gently through your nose" },
  { key: "hold", label: "Hold Gently", duration: 4, instruction: "Let your shoulders drop and stay still" },
  { key: "exhale", label: "Exhale Long", duration: 6, instruction: "Breathe out slowly through your mouth" },
];

const GROUNDING_STEPS = [
  { id: "see", count: 5, emoji: "👀", title: "5 things you can see", prompt: "Look around and notice five calm details (a colour, light, or object)." },
  { id: "feel", count: 4, emoji: "✋", title: "4 things you can feel", prompt: "Notice four physical sensations — your feet on the floor, fabric, or chair." },
  { id: "hear", count: 3, emoji: "👂", title: "3 things you can hear", prompt: "Listen gently for three ambient sounds near or far." },
  { id: "smell", count: 2, emoji: "🌿", title: "2 calming scents or breaths", prompt: "Take two slow breaths and notice any scent or fresh air around you." },
  { id: "safe", count: 1, emoji: "🛡️", title: "1 reassuring truth", prompt: "Remind yourself: \"I am safe in this moment, and support is available.\"" },
];

export default function CalmingToolkitModal({
  open,
  onClose,
  initialTab = "breathing",
}: CalmingToolkitModalProps) {
  const [activeTab, setActiveTab] = useState<"breathing" | "grounding">(initialTab);
  const [isRunning, setIsRunning] = useState(false);
  const [breathState, setBreathState] = useState({
    phaseIdx: 0,
    secondsLeft: BREATH_PHASES[0].duration,
    completedCycles: 0,
  });
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);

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
        const nextIdx = (prev.phaseIdx + 1) % BREATH_PHASES.length;
        return {
          phaseIdx: nextIdx,
          secondsLeft: BREATH_PHASES[nextIdx].duration,
          completedCycles: nextIdx === 0 ? prev.completedCycles + 1 : prev.completedCycles,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [open, isRunning]);

  const currentPhase = BREATH_PHASES[breathState.phaseIdx];

  const resetBreathing = () => {
    setIsRunning(false);
    setBreathState({
      phaseIdx: 0,
      secondsLeft: BREATH_PHASES[0].duration,
      completedCycles: 0,
    });
  };

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const groundingProgress = Math.round((checkedSteps.length / GROUNDING_STEPS.length) * 100);

  return (
    <Modal open={open} onClose={onClose} title="🌿 Calming & Grounding Toolkit" maxWidth="max-w-md">
      <div className="space-y-4">
        {/* Mode switcher */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab("breathing")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold font-display transition-smooth ${
              activeTab === "breathing" ? "bg-white shadow-sm text-navy-900" : "text-slate-500"
            }`}
          >
            🌬️ 4-4-6 Breathing
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("grounding")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold font-display transition-smooth ${
              activeTab === "grounding" ? "bg-white shadow-sm text-navy-900" : "text-slate-500"
            }`}
          >
            ✋ 5-4-3-2-1 Grounding
          </button>
        </div>

        {activeTab === "breathing" ? (
          <div className="space-y-4">
            <Card padding="lg" className="bg-gradient-to-br from-navy-900 to-navy-700 border-0 text-white text-center">
              <div className="flex flex-col items-center py-3">
                <div
                  className="w-32 h-32 rounded-full flex flex-col items-center justify-center border-4 border-safe-400/70 bg-white/10 transition-transform duration-1000"
                  style={{
                    transform:
                      currentPhase.key === "inhale"
                        ? "scale(1.12)"
                        : currentPhase.key === "hold"
                        ? "scale(1.12)"
                        : "scale(0.92)",
                  }}
                >
                  <span className="text-3xl font-bold font-display tabular-nums">{breathState.secondsLeft}s</span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-safe-200 mt-1">
                    {currentPhase.label}
                  </span>
                </div>
                <p className="text-sm font-semibold mt-4 text-white">{currentPhase.instruction}</p>
                <p className="text-xs text-navy-200 mt-1">
                  Completed cycles: <span className="font-bold text-white">{breathState.completedCycles}</span>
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
                {isRunning ? "⏸ Pause" : "▶ Start Breathing"}
              </Button>
              <Button type="button" variant="outline" size="md" onClick={resetBreathing}>
                Reset
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Tap each step as you complete it</span>
              <span className="font-bold text-navy-700">{checkedSteps.length}/{GROUNDING_STEPS.length}</span>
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
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-smooth flex items-start gap-3 ${
                      done
                        ? "bg-safe-50 border-safe-200"
                        : "bg-white border-slate-200 hover:border-navy-300"
                    }`}
                  >
                    <span className="text-xl mt-0.5">{done ? "✅" : step.emoji}</span>
                    <div className="flex-1">
                      <p className={`text-sm font-bold font-display ${done ? "text-safe-800 line-through" : "text-navy-900"}`}>
                        {step.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{step.prompt}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {checkedSteps.length === GROUNDING_STEPS.length && (
              <div className="p-3 rounded-xl bg-safe-50 border border-safe-200 text-xs text-safe-800 font-medium text-center">
                🌿 Well done. Take a slow breath — you are grounded in the present moment.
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
