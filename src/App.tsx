"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Smartphone,
  Monitor,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Lock,
  Globe,
  Accessibility,
  Sparkles,
  Home,
} from "lucide-react";
import MobileShell from "./mobile/MobileShell";
import DashboardShell from "./dashboard/DashboardShell";

type Interface = "landing" | "mobile" | "dashboard";

export default function App() {
  const [view, setView] = useState<Interface>("landing");
  const [apiHealthy, setApiHealthy] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.status === "healthy") setApiHealthy(true);
      })
      .catch(() => {
        // Keep silent if offline
      });
  }, []);

  const topSwitcher = (
    <div className="bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 py-2 flex items-center justify-between gap-3 shrink-0 z-50">
      <button
        onClick={() => setView("landing")}
        className="inline-flex items-center gap-1.5 text-xs text-navy-800 font-semibold hover:text-navy-600 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>MindSafe Home</span>
      </button>

      <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/70">
        <button
          onClick={() => setView("landing")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            view === "landing" ? "bg-white text-navy-900 shadow-2xs" : "text-slate-600 hover:text-navy-800"
          }`}
        >
          <Home className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Overview</span>
        </button>
        <button
          onClick={() => setView("mobile")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            view === "mobile" ? "bg-white text-navy-900 shadow-2xs" : "text-slate-600 hover:text-navy-800"
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Victim App</span>
        </button>
        <button
          onClick={() => setView("dashboard")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            view === "dashboard" ? "bg-white text-navy-900 shadow-2xs" : "text-slate-600 hover:text-navy-800"
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Counsellor Dashboard</span>
        </button>
      </div>
    </div>
  );

  if (view === "mobile") {
    return (
      <div className="flex flex-col h-full bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-200">
        {topSwitcher}
        {/* Phone frame */}
        <main className="flex-1 flex items-center justify-center p-4 overflow-hidden">
          <div
            className="relative bg-white overflow-hidden flex flex-col ring-1 ring-slate-900/10 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.28)]"
            style={{
              width: 394,
              height: "min(790px, calc(100vh - 96px))",
              maxHeight: "100%",
              borderRadius: 44,
              border: "7px solid #0D1B45",
            }}
          >
            {/* Dynamic Island Pill */}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-24 h-5 bg-navy-950 rounded-full z-20 flex items-center justify-end px-2">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
            </div>
            <div className="flex-1 overflow-hidden pt-8">
              <MobileShell onQuickExit={() => setView("landing")} />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (view === "dashboard") {
    return (
      <div className="flex flex-col h-full">
        {topSwitcher}
        <div className="flex-1 overflow-hidden">
          <DashboardShell />
        </div>
      </div>
    );
  }

  // Landing selector
  return (
    <div className="relative min-h-full bg-navy-950 flex flex-col overflow-x-hidden">
      {/* Atmospheric background layers */}
      <div className="pointer-events-none fixed inset-0 bg-hero-grid opacity-80" />
      <div
        className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full opacity-35 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(59,91,219,0.55) 0%, rgba(13,27,69,0) 70%)" }}
      />
      <div
        className="pointer-events-none fixed bottom-0 right-0 w-[460px] h-[360px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(34,197,94,0.35) 0%, rgba(13,27,69,0) 70%)" }}
      />

      {/* Header */}
      <header className="relative z-10 px-6 sm:px-10 py-5 flex items-center justify-between border-b border-white/10 backdrop-blur-xs flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-navy-500 to-navy-700 rounded-xl flex items-center justify-center ring-1 ring-white/20 shadow-lg shadow-navy-900/50">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold font-display text-lg leading-none">MindSafe</p>
            <p className="text-slate-300 text-xs mt-0.5">AI Mental Health Monitoring System</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {apiHealthy && (
            <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-safe-500/15 border border-safe-500/30 text-safe-400">
              <span className="w-2 h-2 rounded-full bg-safe-400 animate-pulse" />
              Next.js 15 · MongoDB Atlas Live
            </span>
          )}
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-10 sm:py-14 text-center">
        <div className="max-w-3xl mx-auto w-full">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 backdrop-blur-xs rounded-full px-4 py-1.5 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-safe-400" />
            <span className="text-xs text-slate-100 font-semibold tracking-wide">
              AI-Powered · 11 Indian Languages · Privacy-First
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold font-display leading-[1.12] tracking-tight text-white mb-4">
            Dynamic Mental Health{" "}
            <span className="inline-block bg-gradient-to-r from-blue-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
              Monitoring System
            </span>
          </h1>

          <p className="text-base sm:text-lg leading-relaxed mb-2 max-w-xl mx-auto text-slate-200">
            Proactive wellbeing support and early distress detection for vulnerable victims
            navigating prolonged legal proceedings.
          </p>
          <p className="text-sm mb-10 text-slate-400">
            Choose your workspace below to continue
          </p>

          {/* Interface cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 max-w-2xl mx-auto">
            <button
              onClick={() => setView("mobile")}
              className="group bg-white/[0.06] hover:bg-white/[0.11] backdrop-blur-md border border-white/15 hover:border-blue-400/50 rounded-2xl p-6 text-left transition-all duration-300 hover:shadow-2xl hover:shadow-navy-900/60 hover:-translate-y-1 cursor-pointer flex flex-col"
            >
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500/25 to-navy-600/40 group-hover:from-blue-500/40 group-hover:to-navy-600/60 border border-white/15 rounded-xl flex items-center justify-center text-blue-300 transition-smooth shrink-0">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold font-display text-base text-white">Victim / Citizen</p>
                  <p className="text-xs text-slate-300">Mobile Experience</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed mb-4 text-slate-200">
                Calm, guided mobile interface for daily check-ins via voice or questionnaire across 11 Indian languages.
              </p>
              <ul className="space-y-2 mb-6 flex-1">
                {[
                  "Daily voice & text check-ins",
                  "11 Indian languages supported",
                  "Calming toolkit & safety plan",
                  "One-tap Quick Exit protection",
                ].map((f) => (
                  <li key={f} className="text-xs flex items-center gap-2 text-slate-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-safe-400 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-300">Low digital literacy friendly</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 group-hover:bg-blue-500 text-white transition-colors">
                  Launch <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </button>

            <button
              onClick={() => setView("dashboard")}
              className="group bg-white/[0.06] hover:bg-white/[0.11] backdrop-blur-md border border-white/15 hover:border-emerald-400/50 rounded-2xl p-6 text-left transition-all duration-300 hover:shadow-2xl hover:shadow-navy-900/60 hover:-translate-y-1 cursor-pointer flex flex-col"
            >
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500/25 to-navy-600/40 group-hover:from-emerald-500/40 group-hover:to-navy-600/60 border border-white/15 rounded-xl flex items-center justify-center text-emerald-300 transition-smooth shrink-0">
                  <Monitor className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold font-display text-base text-white">Counsellor / Case Worker</p>
                  <p className="text-xs text-slate-300">Clinical Web Portal</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed mb-4 text-slate-200">
                Clinical dashboard for monitoring caseload trends, triaging alerts, and scheduling pre-hearing support.
              </p>
              <ul className="space-y-2 mb-6 flex-1">
                {[
                  "Real-time risk & explainability",
                  "Pre-hearing escalation alerts",
                  "Global search (⌘K) across cases",
                  "Intervention & hearing tracking",
                ].map((f) => (
                  <li key={f} className="text-xs flex items-center gap-2 text-slate-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-safe-400 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-300">Decision-support analytics</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 group-hover:bg-emerald-600 text-white transition-colors">
                  Open Portal <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </button>
          </div>

          {/* Disclaimer */}
          <div className="mt-8 max-w-2xl mx-auto bg-white/[0.05] border border-white/10 rounded-xl px-5 py-3.5 flex items-start gap-3 text-left">
            <ShieldCheck className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed text-slate-300">
              <strong className="text-white">Clinical Notice:</strong> AI risk indicators assist trained counsellors in prioritizing support and do not constitute a medical or psychological diagnosis.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 px-6 sm:px-10 py-4 flex items-center justify-between flex-wrap gap-3">
        <p className="text-xs text-slate-400">
          MindSafe · Confidential Victim Wellbeing Support
        </p>
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
            <Lock className="w-3.5 h-3.5 text-safe-400" /> Privacy-First
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
            <Globe className="w-3.5 h-3.5 text-blue-300" /> Multilingual
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
            <Accessibility className="w-3.5 h-3.5 text-amber-300" /> Accessible
          </span>
        </div>
      </footer>
    </div>
  );
}
