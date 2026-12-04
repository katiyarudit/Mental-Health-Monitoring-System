"use client";

import React from "react";
import { Mic, ClipboardList, Lightbulb, ArrowRight, Clock } from "lucide-react";
import { Card } from "../../components/ds";

interface Props {
  onStartText: () => void;
  onStartVoice: () => void;
}

export default function CheckInMenuScreen({ onStartText, onStartVoice }: Props) {
  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-navy-950">Daily Check-in</h1>
        <p className="text-sm text-slate-600 mt-1">
          Take a few minutes to share how you&apos;re feeling today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={onStartVoice}
          className="w-full text-left active:scale-[0.98] transition-transform cursor-pointer flex"
        >
          <Card
            padding="lg"
            className="w-full flex flex-col justify-between bg-gradient-to-br from-navy-800 to-navy-700 border-0 text-white hover:from-navy-900 hover:to-navy-800 transition-colors shadow-lg shadow-navy-900/15"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/15 border border-white/20 rounded-2xl flex items-center justify-center shrink-0">
                <Mic className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-lg font-bold font-display mb-1">Voice Check-in</p>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Speak naturally in your own language. Fast and supportive.
                </p>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 px-3 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" /> ~3 mins
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold">
                Start <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Card>
        </button>

        <button
          onClick={onStartText}
          className="w-full text-left active:scale-[0.98] transition-transform cursor-pointer flex"
        >
          <Card
            padding="lg"
            className="w-full flex flex-col justify-between bg-white border-2 border-slate-200/80 hover:border-navy-300 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-navy-50 border border-navy-100 text-navy-700 rounded-2xl flex items-center justify-center shrink-0">
                <ClipboardList className="w-7 h-7" />
              </div>
              <div>
                <p className="text-lg font-bold font-display text-navy-950 mb-1">
                  Text Questionnaire
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Answer 5 simple questions with guided mood options.
                </p>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-navy-700">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" /> ~5 mins
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold">
                Start <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Card>
        </button>
      </div>

      <Card padding="md" className="bg-safe-50 border-safe-200">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-safe-100 text-safe-700 flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <p className="text-xs text-safe-700 leading-relaxed">
            <strong>Why check in?</strong> Regular check-ins help your counsellor notice subtle stress shifts early and coordinate support at the right time.
          </p>
        </div>
      </Card>
    </div>
  );
}
