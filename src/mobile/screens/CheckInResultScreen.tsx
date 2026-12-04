"use client";

import React, { useState } from "react";
import {
  Leaf,
  Sun,
  HeartHandshake,
  CheckCircle2,
  PhoneCall,
  Wind,
  ArrowRight,
} from "lucide-react";
import { Card } from "../../components/ds";
import CalmingToolkitModal from "../components/CalmingToolkitModal";

interface Props {
  riskLevel: "low" | "medium" | "high";
  factors?: string[];
  onComplete: () => void;
  onOpenSupport?: () => void;
}

export default function CheckInResultScreen({
  riskLevel,
  factors = [],
  onComplete,
  onOpenSupport,
}: Props) {
  const [showToolkit, setShowToolkit] = useState(false);

  const content = {
    low: {
      status: "Doing okay",
      color: "bg-safe-50 border-safe-200 text-safe-700",
      Icon: Leaf,
      message: "You appear to be managing fairly well right now. Keep up your steady routines.",
      showEmergency: false,
    },
    medium: {
      status: "Needs gentle care",
      color: "bg-risk-50 border-risk-200 text-risk-700",
      Icon: Sun,
      message:
        "Your recent responses suggest you may benefit from extra support. Consider taking a quiet pause or speaking with your counsellor.",
      showEmergency: false,
    },
    high: {
      status: "High concern",
      color: "bg-critical-50 border-critical-200 text-critical-700",
      Icon: HeartHandshake,
      message:
        "It sounds like you are carrying a heavy load right now. Support is ready — would you like to connect with someone?",
      showEmergency: true,
    },
  };

  const current = content[riskLevel];
  const StatusIcon = current.Icon;

  const displayFactors =
    factors.length > 0
      ? factors
      : [
          "Your sleep quality over the last few days",
          "Current stress related to your legal case",
          "Your reported feelings of support from family",
        ];

  return (
    <div className="max-w-xl mx-auto w-full flex flex-col min-h-full bg-surface px-4 sm:px-6 pt-7 pb-8">
      {/* Header */}
      <div className="flex flex-col items-center justify-center mb-6">
        <div className="w-16 h-16 bg-safe-50 text-safe-600 rounded-2xl shadow-sm flex items-center justify-center mb-4 border border-safe-200">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold font-display text-navy-950 text-center">
          Your check-in is complete
        </h1>
        <p className="text-sm text-slate-600 text-center mt-1.5 px-4 leading-relaxed">
          Thank you for taking the time to share how you&apos;re feeling today.
        </p>
      </div>

      <div className="space-y-4 flex-1">
        {/* Status Card */}
        <Card padding="lg" className={`${current.color} shadow-sm relative overflow-hidden`}>
          <div className="flex items-center gap-3 mb-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center shrink-0">
              <StatusIcon className="w-5 h-5" />
            </div>
            <p className="font-bold font-display text-lg tracking-tight">{current.status}</p>
          </div>
          <p className="text-sm font-medium leading-relaxed">{current.message}</p>
        </Card>

        <p className="text-xs text-slate-500 text-center px-4">
          Supportive wellbeing summary — not a medical diagnosis.
        </p>

        {/* High Risk Override Area */}
        {current.showEmergency && (
          <a
            href="tel:112"
            className="block w-full text-left active:scale-[0.98] transition-transform"
          >
            <Card
              padding="md"
              className="bg-critical-600 border-0 text-white shadow-lg shadow-critical-600/25"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                  <PhoneCall className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-base font-bold font-display">24/7 Emergency Support</p>
                  <p className="text-xs text-rose-100">Tap to call helpline (112) immediately</p>
                </div>
              </div>
            </Card>
          </a>
        )}

        {/* What influenced this result? */}
        <div className="pt-1">
          <p className="text-sm font-bold text-navy-950 mb-2.5 px-1">What influenced this result?</p>
          <Card padding="md" className="bg-white border-slate-200/80">
            <ul className="space-y-2.5">
              {displayFactors.map((f, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-navy-400 mt-1.5 shrink-0" />
                  <p className="text-sm text-slate-700 leading-snug">{f}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Recommended Support */}
        <div className="pt-1 space-y-2.5">
          <p className="text-sm font-bold text-navy-950 px-1">Recommended support</p>
          <button
            type="button"
            onClick={() => (onOpenSupport ? onOpenSupport() : onComplete())}
            className="w-full text-left active:scale-[0.98] transition-transform cursor-pointer block"
          >
            <Card padding="md" className="bg-navy-50 border-navy-100 hover:bg-navy-100/70 transition-colors">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-navy-700 rounded-xl flex items-center justify-center text-white font-bold font-display shrink-0">
                  MI
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold font-display text-navy-950">Talk to a counsellor</p>
                  <p className="text-xs text-slate-600">Send a message to Dr. Meera Iyer</p>
                </div>
                <ArrowRight className="w-4 h-4 text-navy-600" />
              </div>
            </Card>
          </button>

          <button
            type="button"
            onClick={() => setShowToolkit(true)}
            className="w-full text-left active:scale-[0.98] transition-transform cursor-pointer block"
          >
            <Card padding="md" className="bg-white border-slate-200/80 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 bg-safe-50 text-safe-700 border border-safe-200 rounded-xl flex items-center justify-center shrink-0">
                  <Wind className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold font-display text-navy-950">Relaxation Exercises</p>
                  <p className="text-xs text-slate-600">Guided breathing &amp; sensory grounding</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>
            </Card>
          </button>
        </div>
      </div>

      <div className="pt-6 pb-2">
        <button
          onClick={onComplete}
          className="w-full py-4 bg-navy-800 hover:bg-navy-900 text-white rounded-2xl font-bold text-base font-display shadow-lg shadow-navy-900/20 active:scale-[0.98] transition-all cursor-pointer"
        >
          Back to Home
        </button>
      </div>

      <CalmingToolkitModal open={showToolkit} onClose={() => setShowToolkit(false)} />
    </div>
  );
}
