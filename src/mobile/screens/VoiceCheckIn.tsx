"use client";

import React, { useState, useEffect } from "react";
import { ArrowLeft, Lock, Mic, Square, Sparkles, AlertCircle } from "lucide-react";
import { Button, Card } from "../../components/ds";
import { checkInsService } from "../../services/checkIns";
import CheckInResultScreen from "./CheckInResultScreen";

interface VoiceCheckInProps {
  userId: string;
  onComplete: () => void;
  onBack: () => void;
  onOpenSupport?: () => void;
}

type Stage = "ready" | "recording" | "processing" | "done";

const WAVE_HEIGHTS = [12, 22, 16, 26, 14, 24, 18, 28, 12, 20, 26, 15, 22, 10, 25, 19, 14, 24, 16, 12];

export default function VoiceCheckIn({
  userId,
  onComplete,
  onBack,
  onOpenSupport,
}: VoiceCheckInProps) {
  const [stage, setStage] = useState<Stage>("ready");
  const [seconds, setSeconds] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState("Hindi");
  const [resultData, setResultData] = useState<any>(null);
  const [micError, setMicError] = useState<string | null>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (stage === "recording") {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [stage]);

  const mediaRecorder = React.useRef<MediaRecorder | null>(null);
  const audioChunks = React.useRef<Blob[]>([]);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const languages = ["Hindi", "Tamil", "Kannada", "Bengali", "Marathi", "Telugu", "English"];

  const submitVoiceBlob = async (audioBlob: Blob, duration: number) => {
    try {
      const domainScores = [
        { domain: "mood", score: 6 },
        { domain: "sleep", score: 5 },
        { domain: "safety", score: 2 },
        { domain: "social_support", score: 4 },
        { domain: "legal_anxiety", score: 6 },
      ];
      const result = await checkInsService.submitVoiceCheckIn(
        userId,
        audioBlob,
        domainScores,
        "neutral",
        duration
      );
      setResultData(result);
    } catch (err) {
      console.error("Voice check-in submission failed", err);
    } finally {
      setStage("done");
    }
  };

  const handleRecord = async () => {
    setMicError(null);
    if (stage === "ready") {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder.current = new MediaRecorder(stream);
        audioChunks.current = [];

        mediaRecorder.current.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunks.current.push(event.data);
          }
        };

        mediaRecorder.current.onstop = async () => {
          const audioBlob = new Blob(audioChunks.current, { type: "audio/webm" });
          await submitVoiceBlob(audioBlob, seconds || 120);
        };

        mediaRecorder.current.start();
        setStage("recording");
        setSeconds(0);
      } catch (err) {
        console.error("Microphone access denied", err);
        setMicError(
          "Microphone access was unavailable or denied. You can allow mic permissions in browser settings or submit a sample voice check-in below."
        );
      }
    } else if (stage === "recording") {
      setStage("processing");
      if (mediaRecorder.current && mediaRecorder.current.state === "recording") {
        mediaRecorder.current.stop();
        mediaRecorder.current.stream.getTracks().forEach((track) => track.stop());
      }
    }
  };

  const handleSampleFallback = async () => {
    setMicError(null);
    setStage("processing");
    await submitVoiceBlob(new Blob([], { type: "audio/webm" }), 95);
  };

  if (stage === "done") {
    let risk: "low" | "medium" | "high" = "low";
    let factors: string[] = [];

    if (resultData) {
      if (resultData.risk_level === "critical" || resultData.risk_level === "high") risk = "high";
      else if (resultData.risk_level === "moderate") risk = "medium";
      else risk = "low";
      factors = resultData.contributing_factors || [];
    } else {
      risk = "medium";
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
    <div className="flex flex-col min-h-full bg-surface sm:py-6">
      <div className="flex flex-col flex-1 max-w-xl mx-auto w-full bg-white sm:rounded-3xl sm:border sm:border-slate-200/80 sm:shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <button
          onClick={onBack}
          aria-label="Back"
          className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-smooth cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-lg font-bold font-display text-navy-950">Voice Check-in</h2>
          <p className="text-xs text-slate-500">Speak freely — your words remain private</p>
        </div>
      </div>

      {/* Language selector */}
      <div className="px-5 mb-4">
        <p className="text-xs text-slate-600 font-semibold mb-2">Select language / भाषा चुनें</p>
        <div className="flex flex-wrap gap-2">
          {languages.map((lang) => (
            <button
              key={lang}
              onClick={() => setSelectedLanguage(lang)}
              className={`text-xs px-3 py-1.5 rounded-full border font-semibold transition-smooth cursor-pointer ${
                selectedLanguage === lang
                  ? "bg-navy-700 text-white border-navy-700"
                  : "bg-white text-slate-600 border-slate-200 hover:border-navy-300"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Privacy notice */}
      <div className="mx-5 mb-4">
        <Card padding="sm" className="bg-navy-50 border-navy-100">
          <div className="flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
            <p className="text-xs text-navy-800 leading-relaxed">
              Your voice check-in is <strong>encrypted and processed ephemerally</strong>. Raw audio is never stored permanently.
            </p>
          </div>
        </Card>
      </div>

      {/* Main recording area */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 gap-5">
        {stage === "ready" && (
          <>
            <div className="text-center">
              <p className="text-base font-bold text-navy-950 font-display mb-1">
                How are you feeling today?
              </p>
              <p className="text-sm text-slate-600 leading-relaxed px-3">
                Speak in {selectedLanguage}. Share how you&apos;ve been feeling, sleeping, and any worries on your mind.
              </p>
            </div>

            {/* Idle mic visual */}
            <div className="relative flex items-center justify-center my-1">
              <div className="w-24 h-24 rounded-full bg-navy-50 border-2 border-navy-200 flex items-center justify-center text-navy-700 shadow-sm">
                <Mic className="w-10 h-10" />
              </div>
            </div>

            {micError && (
              <div className="w-full rounded-2xl bg-risk-50 border border-risk-200 p-3.5 text-left space-y-2.5">
                <div className="flex items-start gap-2 text-xs text-risk-700 font-medium leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{micError}</span>
                </div>
                <Button variant="outline" size="sm" fullWidth onClick={handleSampleFallback}>
                  Submit Sample Voice Check-in
                </Button>
              </div>
            )}

            <Button variant="primary" size="lg" onClick={handleRecord} className="px-8">
              <Mic className="w-4 h-4" />
              Tap to Start Recording
            </Button>

            <p className="text-xs text-slate-500 text-center">
              Recommended: speak for 2–5 minutes
            </p>
          </>
        )}

        {stage === "recording" && (
          <>
            <div className="text-center">
              <p className="text-base font-bold text-critical-700 font-display mb-1">Recording…</p>
              <p className="text-sm text-slate-600">Tap below when you are done speaking</p>
            </div>

            <div className="relative flex items-center justify-center">
              <div className="absolute w-32 h-32 rounded-full bg-critical-100 animate-pulse-ring" />
              <div className="w-24 h-24 rounded-full bg-critical-50 border-2 border-critical-400 flex items-center justify-center relative z-10 shadow-lg text-critical-600">
                <Mic className="w-10 h-10" />
              </div>
            </div>

            {/* Deterministic waveform */}
            <div className="flex items-center gap-1.5 h-9">
              {WAVE_HEIGHTS.map((height, i) => (
                <div
                  key={i}
                  className={`w-1.5 rounded-full bg-critical-400 animate-wave-${(i % 5) + 1}`}
                  style={{ height }}
                />
              ))}
            </div>

            <div className="font-mono-data text-2xl font-bold text-navy-950 tabular-nums">
              {formatTime(seconds)}
            </div>

            <Button variant="danger" size="lg" onClick={handleRecord} className="px-8">
              <Square className="w-4 h-4 fill-current" />
              Stop Recording
            </Button>
          </>
        )}

        {stage === "processing" && (
          <div className="flex flex-col items-center justify-center flex-1 w-full animate-fade-in -mt-6">
            <div className="relative w-40 h-40 flex items-center justify-center mb-6">
              <div
                className="absolute w-28 h-28 bg-navy-100 rounded-full blur-xl opacity-80 animate-pulse"
                style={{ animationDuration: "4s" }}
              />
              <div
                className="absolute w-24 h-24 bg-safe-100 rounded-full blur-xl opacity-80 translate-x-4 animate-pulse"
                style={{ animationDuration: "4s", animationDelay: "1s" }}
              />
              <div className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center text-navy-700 z-10 border border-slate-100">
                <Sparkles className="w-7 h-7 animate-pulse" />
              </div>
            </div>

            <h2 className="text-xl font-bold font-display text-navy-950 mb-2 text-center">
              Understanding your check-in...
            </h2>
            <p className="text-sm text-slate-500 text-center max-w-[240px]">
              Preparing a calm summary for you and your counsellor.
            </p>
          </div>
        )}
      </div>

      {stage === "ready" && (
        <div className="px-5 pb-6 pt-3">
          <Card padding="md" className="border-slate-200/80 bg-slate-50/70">
            <p className="text-xs font-semibold text-slate-700 font-display mb-2">
              Prompt ideas to get started:
            </p>
            <ul className="text-xs text-slate-600 space-y-1">
              <li>• How have you been feeling this week?</li>
              <li>• How is your sleep and appetite?</li>
              <li>• Are there any worries about your case?</li>
              <li>• Is there anyone supporting you right now?</li>
            </ul>
          </Card>
        </div>
      )}
      </div>
    </div>
  );
}
