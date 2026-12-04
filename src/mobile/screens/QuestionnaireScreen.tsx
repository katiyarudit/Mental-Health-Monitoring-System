"use client";

import React, { useEffect, useState } from "react";
import {
  Sparkles,
  ArrowLeft,
  Lock,
  ArrowRight,
  Smile,
  Moon,
  ShieldCheck,
  Users,
  Scale,
  Check,
  Tag,
} from "lucide-react";
import { Button } from "../../components/ds";
import { questions, type DailyQuestion } from "../../data/sampleData";
import { checkInsService } from "../../services/checkIns";
import CheckInResultScreen from "./CheckInResultScreen";

interface QuestionnaireScreenProps {
  userId: string;
  onComplete: () => void;
  onBack: () => void;
  onOpenSupport?: () => void;
}

const DOMAIN_META: Record<
  DailyQuestion["accent"],
  { banner: string; pill: string; iconBg: string; dotActive: string }
> = {
  indigo: {
    banner: "from-navy-50 via-indigo-50/60 to-white border-navy-100",
    pill: "bg-navy-100 text-navy-800",
    iconBg: "bg-navy-700 text-white",
    dotActive: "bg-navy-700",
  },
  violet: {
    banner: "from-purple-50 via-indigo-50/50 to-white border-purple-200/70",
    pill: "bg-purple-100 text-purple-800",
    iconBg: "bg-purple-700 text-white",
    dotActive: "bg-purple-600",
  },
  emerald: {
    banner: "from-safe-50 via-emerald-50/60 to-white border-safe-200/80",
    pill: "bg-safe-100 text-safe-700",
    iconBg: "bg-safe-600 text-white",
    dotActive: "bg-safe-600",
  },
  sky: {
    banner: "from-sky-50 via-blue-50/50 to-white border-sky-200/70",
    pill: "bg-sky-100 text-sky-800",
    iconBg: "bg-sky-600 text-white",
    dotActive: "bg-sky-600",
  },
  amber: {
    banner: "from-risk-50 via-amber-50/50 to-white border-risk-200/80",
    pill: "bg-risk-100 text-risk-700",
    iconBg: "bg-risk-600 text-white",
    dotActive: "bg-risk-600",
  },
};

const DOMAIN_ICONS: Record<DailyQuestion["domain"], React.ReactNode> = {
  mood: <Smile className="w-5 h-5" />,
  sleep: <Moon className="w-5 h-5" />,
  safety: <ShieldCheck className="w-5 h-5" />,
  social_support: <Users className="w-5 h-5" />,
  legal_anxiety: <Scale className="w-5 h-5" />,
};

const VALUE_TONE: Record<number, { dot: string; ring: string }> = {
  1: { dot: "bg-critical-500", ring: "border-critical-300 bg-critical-50/40" },
  2: { dot: "bg-orange-500", ring: "border-orange-300 bg-orange-50/40" },
  3: { dot: "bg-risk-500", ring: "border-risk-300 bg-risk-50/40" },
  4: { dot: "bg-teal-500", ring: "border-teal-300 bg-teal-50/40" },
  5: { dot: "bg-safe-500", ring: "border-safe-400 bg-safe-50/50" },
};

const CONTEXT_TAGS = [
  "Court date on mind",
  "Tired / poor sleep",
  "Spoke to family",
  "Breathing helped",
  "Took a walk",
  "Would like counsellor call",
];

export default function QuestionnaireScreen({
  userId,
  onComplete,
  onBack,
  onOpenSupport,
}: QuestionnaireScreenProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [reflectionNote, setReflectionNote] = useState("");
  const [stage, setStage] = useState<"questions" | "processing" | "done">("questions");
  const [resultData, setResultData] = useState<any>(null);

  const q = questions[currentQ];
  const selected = answers[q?.id];
  const theme = DOMAIN_META[q.accent];
  const isLast = currentQ === questions.length - 1;

  const handleSelect = (value: number) => {
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleNext = async () => {
    if (!isLast) {
      setCurrentQ((p) => p + 1);
      return;
    }

    setStage("processing");
    if (typeof window !== "undefined" && (selectedTags.length > 0 || reflectionNote.trim())) {
      try {
        window.localStorage.setItem(
          "mindsafe_last_reflection",
          JSON.stringify({
            tags: selectedTags,
            note: reflectionNote.trim(),
            savedAt: new Date().toISOString(),
          })
        );
      } catch {
        // Ignore storage quota errors
      }
    }

    try {
      const mapScore = (val: number) => Math.round((5 - val) * 2.5);
      const payload = {
        mode: "questionnaire",
        mood: answers["q1"] >= 3 ? "positive" : "negative",
        domain_scores: [
          { domain: "mood", score: mapScore(answers["q1"] || 3) },
          { domain: "sleep", score: mapScore(answers["q2"] || 3) },
          { domain: "safety", score: mapScore(answers["q3"] || 3) },
          { domain: "social_support", score: mapScore(answers["q4"] || 3) },
          { domain: "legal_anxiety", score: mapScore(answers["q5"] || 3) },
        ],
        duration_seconds: 120,
      };

      const result = await checkInsService.submitCheckIn(userId, payload);
      setResultData(result);
      setStage("done");
    } catch (err) {
      console.error("Check-in submission failed", err);
      setStage("done");
    }
  };

  const handleBack = () => {
    if (currentQ > 0) setCurrentQ((p) => p - 1);
    else onBack();
  };

  // Keyboard shortcuts 1-5 and Enter during question flow
  useEffect(() => {
    if (stage !== "questions") return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      if (e.key >= "1" && e.key <= "5") {
        handleSelect(Number(e.key));
      } else if (e.key === "Enter" && answers[q.id] !== undefined) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (stage === "processing") {
    return (
      <div className="flex flex-col min-h-full bg-surface px-6">
        <div className="flex flex-col items-center justify-center flex-1 w-full animate-fade-in -mt-6">
          <div className="relative w-44 h-44 flex items-center justify-center mb-6">
            <div
              className="absolute w-36 h-36 bg-navy-100 rounded-full blur-xl opacity-80 animate-pulse"
              style={{ animationDuration: "3.5s" }}
            />
            <div
              className="absolute w-28 h-28 bg-safe-100 rounded-full blur-xl opacity-80 translate-x-4 animate-pulse"
              style={{ animationDuration: "4s", animationDelay: "0.8s" }}
            />
            <div className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center text-navy-700 z-10 border border-slate-100">
              <Sparkles className="w-7 h-7 animate-pulse" />
            </div>
          </div>

          <h2 className="text-xl font-bold font-display text-navy-950 mb-2 text-center">
            Reflecting on your check-in...
          </h2>
          <p className="text-sm text-slate-600 text-center max-w-[260px]">
            Preparing a calm, supportive summary and saving it privately.
          </p>
        </div>
      </div>
    );
  }

  if (stage === "done") {
    let risk: "low" | "medium" | "high" = "low";
    let factors: string[] = [];

    if (resultData) {
      if (resultData.risk_level === "critical" || resultData.risk_level === "high") risk = "high";
      else if (resultData.risk_level === "moderate") risk = "medium";
      else risk = "low";

      factors = resultData.contributing_factors || [];
    }

    return (
      <CheckInResultScreen
        riskLevel={risk}
        factors={factors}
        onComplete={onComplete}
        onOpenSupport={onOpenSupport}
      />
    );
  }

  return (
    <div className="flex flex-col min-h-full bg-surface sm:py-6 sm:px-4">
      <div className="flex flex-col flex-1 max-w-2xl mx-auto w-full bg-white sm:rounded-3xl sm:border sm:border-slate-200/80 sm:shadow-sm overflow-hidden">
        {/* Tinted Domain Header */}
        <div className={`bg-gradient-to-b ${theme.banner} border-b px-5 pt-5 pb-4`}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <button
              onClick={handleBack}
              aria-label="Back"
              className="w-9 h-9 rounded-xl bg-white/90 border border-slate-200/70 flex items-center justify-center text-slate-700 hover:bg-white transition-smooth cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${theme.pill}`}>
              {q.category}
            </span>

            <span className="text-xs font-bold font-mono-data text-slate-600 bg-white/80 border border-slate-200/70 px-2.5 py-1 rounded-lg">
              {currentQ + 1}/{questions.length}
            </span>
          </div>

          {/* Step pills */}
          <div className="flex gap-2 mb-4">
            {questions.map((item, i) => (
              <div
                key={item.id}
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  i < currentQ
                    ? theme.dotActive
                    : i === currentQ
                    ? `${theme.dotActive} opacity-60`
                    : "bg-slate-200/80"
                }`}
              />
            ))}
          </div>

          <div className="flex items-start gap-3.5 animate-fade-in" key={q.id}>
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${theme.iconBg}`}>
              {DOMAIN_ICONS[q.domain]}
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-display text-navy-950 leading-snug">
                {q.text}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{q.hint}</p>
            </div>
          </div>
        </div>

        {/* Options Area */}
        <div className="flex-1 flex flex-col px-5 pt-4 pb-5 animate-fade-in" key={`body-${currentQ}`}>
          <div className="flex flex-col gap-2.5">
            {q.options.map((opt) => {
              const isSelected = selected === opt.value;
              const tone = VALUE_TONE[opt.value] ?? VALUE_TONE[3];
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={`flex items-center gap-3.5 p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer active:scale-[0.99] ${
                    isSelected
                      ? `${tone.ring} shadow-sm`
                      : "border-slate-200/80 bg-white hover:border-navy-200 hover:bg-slate-50/70"
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-2xl shrink-0">
                    {opt.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${tone.dot}`} />
                      <p className="text-sm font-bold font-display text-navy-950">{opt.label}</p>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-snug">{opt.sublabel}</p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "border-navy-700 bg-navy-700 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Optional Context Tags + Private Reflection on Final Question */}
          {isLast && (
            <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-950">
                  <Tag className="w-3.5 h-3.5 text-navy-600" />
                  <span>Anything shaping today? (Optional)</span>
                </p>
                <span className="text-[11px] text-slate-500">Private note</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CONTEXT_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`text-xs font-semibold px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                        active
                          ? "bg-navy-700 text-white border-navy-700"
                          : "bg-white text-slate-600 border-slate-200 hover:border-navy-300"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              <textarea
                rows={2}
                placeholder="Add a brief note for yourself about today..."
                value={reflectionNote}
                onChange={(e) => setReflectionNote(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-500"
              />
            </div>
          )}

          <div className="flex-1 min-h-4" />

          <div className="pt-4 space-y-2.5">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={selected === undefined}
              onClick={handleNext}
            >
              <span>{isLast ? "Complete Check-in" : "Continue"}</span>
              {!isLast && <ArrowRight className="w-4 h-4" />}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <Lock className="w-3.5 h-3.5 text-safe-600" />
              <span>Private &amp; encrypted · Press 1–5 on desktop keyboard</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
