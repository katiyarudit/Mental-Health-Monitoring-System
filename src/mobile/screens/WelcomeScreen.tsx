"use client";

import React from "react";
import { Globe, HeartHandshake, Lock, ArrowRight } from "lucide-react";

interface Props {
  onNext: () => void;
}

export default function WelcomeScreen({ onNext }: Props) {
  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 px-6 pt-8 pb-7">
      {/* Top Bar: Language Indicator */}
      <div className="flex justify-end shrink-0 mb-6">
        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-navy-200 transition-smooth cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-navy-600" />
          <span>English / हिंदी</span>
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center -mt-6">
        {/* Serene Wellness Emblem */}
        <div className="relative w-40 h-40 flex items-center justify-center mb-8">
          <div
            className="absolute w-36 h-36 bg-navy-100/70 rounded-full animate-pulse"
            style={{ animationDuration: "4s" }}
          />
          <div className="absolute w-28 h-28 bg-safe-100/80 rounded-full" />
          <div className="relative w-20 h-20 bg-white rounded-3xl shadow-md shadow-navy-900/10 flex items-center justify-center z-10 border border-slate-100 text-navy-700">
            <HeartHandshake className="w-10 h-10 stroke-[1.75]" />
          </div>
        </div>

        {/* Messaging */}
        <div className="text-center px-2 mb-8">
          <h1 className="text-3xl font-bold font-display text-navy-950 mb-3 tracking-tight">
            Your well-being matters.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-[285px] mx-auto">
            Gentle daily check-ins help connect you with timely, confidential care whenever you need it.
          </p>
        </div>
      </div>

      {/* Action Area */}
      <div className="shrink-0 space-y-3">
        {/* Privacy reassurance */}
        <div className="flex items-center justify-center gap-2 mb-1">
          <Lock className="w-3.5 h-3.5 text-safe-600" />
          <p className="text-xs font-semibold text-slate-600">
            100% Private &amp; Confidential
          </p>
        </div>

        {/* CTAs */}
        <button
          onClick={onNext}
          className="w-full py-4 bg-navy-800 hover:bg-navy-900 text-white rounded-2xl font-bold text-base font-display shadow-lg shadow-navy-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={onNext}
          className="w-full py-3.5 bg-transparent hover:bg-slate-100 text-navy-700 rounded-2xl font-bold text-sm font-display transition-colors cursor-pointer"
        >
          I already have an account
        </button>
      </div>
    </div>
  );
}
