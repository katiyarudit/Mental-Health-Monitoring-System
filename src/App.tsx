"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  HeartHandshake,
  Monitor,
  CheckCircle2,
  ArrowRight,
  Lock,
  Globe,
  PhoneCall,
  Sparkles,
  CalendarClock,
  ClipboardCheck,
  Flame,
  TrendingDown,
  Wind,
} from "lucide-react";
import UnifiedLoginPage, { type AuthRole } from "./components/UnifiedLoginPage";
import MobileShell from "./mobile/MobileShell";
import DashboardShell from "./dashboard/DashboardShell";
import type { CitizenAuthUser } from "./services/users";

type ViewState = "landing" | "login" | "citizen" | "counsellor";

export default function App() {
  const [view, setView] = useState<ViewState>("landing");
  const [loginRole, setLoginRole] = useState<AuthRole>("citizen");
  const [citizenUser, setCitizenUser] = useState<CitizenAuthUser | null>(null);

  const openLogin = (role: AuthRole) => {
    setLoginRole(role);
    setView("login");
  };

  const openCitizenPortal = () => {
    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem("mindsafe_citizen_user");
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as CitizenAuthUser;
          if (parsed?.id) {
            setCitizenUser(parsed);
            setView("citizen");
            return;
          }
        } catch {
          window.localStorage.removeItem("mindsafe_citizen_user");
        }
      }
    }
    openLogin("citizen");
  };

  const openCounsellorPortal = () => {
    if (typeof window !== "undefined" && window.localStorage.getItem("mindsafe_token")) {
      setView("counsellor");
      return;
    }
    openLogin("counsellor");
  };

  if (view === "login") {
    return (
      <UnifiedLoginPage
        initialRole={loginRole}
        onBackToLanding={() => setView("landing")}
        onCitizenAuthenticated={(user) => {
          setCitizenUser(user);
          setView("citizen");
        }}
        onCounsellorAuthenticated={() => setView("counsellor")}
      />
    );
  }

  if (view === "citizen") {
    return (
      <main className="h-full w-full overflow-hidden bg-surface">
        <MobileShell
          initialUser={citizenUser}
          onQuickExit={() => setView("landing")}
          onSignOut={() => {
            setCitizenUser(null);
            openLogin("citizen");
          }}
        />
      </main>
    );
  }

  if (view === "counsellor") {
    return (
      <div className="h-full w-full overflow-hidden">
        <DashboardShell
          onSignOut={() => openLogin("counsellor")}
          onSessionInvalid={() => openLogin("counsellor")}
        />
      </div>
    );
  }

  return (
    <div className="min-h-full bg-white text-[#0A1628] flex flex-col">
      {/* Clean Sticky Navigation */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-navy-700 to-navy-900 rounded-xl flex items-center justify-center shadow-sm shadow-navy-900/20">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold font-display text-base text-navy-950 leading-none">MindSafe</p>
              <p className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">
                Victim Wellbeing &amp; Care Support
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-navy-900 transition-colors">
              How It Works
            </a>
            <a href="#portals" className="hover:text-navy-900 transition-colors">
              Portals
            </a>
            <a href="#helplines" className="hover:text-navy-900 transition-colors">
              24/7 Helplines
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openLogin("citizen")}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-navy-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openLogin("citizen")}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-navy-700 hover:bg-navy-800 rounded-xl shadow-sm shadow-navy-900/15 transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F4F7FF] via-white to-white pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div
          className="pointer-events-none absolute -top-28 left-1/4 w-96 h-96 rounded-full opacity-50 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(199,210,254,0.65) 0%, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute top-10 right-1/6 w-80 h-80 rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(187,247,208,0.55) 0%, transparent 70%)" }}
        />

        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-white border border-navy-100 shadow-2xs rounded-full px-3.5 py-1.5 mb-5">
              <Sparkles className="w-3.5 h-3.5 text-navy-600" />
              <span className="text-xs font-semibold text-navy-800">
                Confidential · 11 Indian Languages · Free Care
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight text-navy-950 leading-[1.12] mb-4">
              Steady mental health care through{" "}
              <span className="inline-block text-navy-600">every stage of justice</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-7">
              MindSafe connects vulnerable individuals navigating court proceedings with gentle daily check-ins, pre-hearing stress detection, and dedicated counsellors.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 mb-8">
              <button
                type="button"
                onClick={openCitizenPortal}
                className="w-full sm:w-auto px-6 py-3.5 bg-navy-700 hover:bg-navy-800 text-white font-semibold font-display text-sm rounded-xl shadow-md shadow-navy-900/15 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>Continue as Victim / Citizen</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={openCounsellorPortal}
                className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-navy-900 border border-slate-200 hover:border-navy-300 font-semibold font-display text-sm rounded-xl shadow-2xs transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Monitor className="w-4 h-4 text-emerald-600" />
                <span>Counsellor Sign In</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-safe-600" /> Encrypted Email Access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-navy-600" /> One-Tap Quick Exit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-critical-600" /> 24/7 Helpline Access
              </span>
            </div>
          </div>

          {/* Right Calm Product Preview Card */}
          <div className="lg:col-span-6">
            <div className="relative max-w-lg mx-auto">
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xl shadow-navy-900/10 p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Daily Wellbeing Snapshot
                    </p>
                    <p className="text-lg font-bold font-display text-navy-950 mt-0.5">
                      Steady Support Plan
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-safe-700 bg-safe-50 border border-safe-200 px-3 py-1 rounded-full">
                    <TrendingDown className="w-3.5 h-3.5" /> Improving
                  </span>
                </div>

                {/* Soft Visual Curve */}
                <div className="rounded-2xl bg-gradient-to-br from-navy-950 to-navy-800 p-4 text-white">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-slate-300 font-medium">30-Day Calm Trend</span>
                    <span className="text-xs font-semibold text-safe-300">Pre-hearing watch active</span>
                  </div>
                  <svg viewBox="0 0 320 72" className="w-full h-16 overflow-visible">
                    <path
                      d="M 8 54 C 48 50, 74 36, 114 40 C 154 44, 184 22, 224 26 C 260 30, 286 16, 312 14"
                      fill="none"
                      stroke="#60A5FA"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="312" cy="14" r="5" fill="#4ADE80" />
                  </svg>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-risk-50 border border-risk-200/70">
                    <div className="flex items-center gap-2 text-risk-700 text-xs font-bold mb-1">
                      <CalendarClock className="w-4 h-4" />
                      Upcoming Hearing
                    </div>
                    <p className="text-sm font-bold text-navy-950">In 7 days</p>
                    <p className="text-[11px] text-slate-600">Proactive outreach ready</p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-safe-50 border border-safe-200/70">
                    <div className="flex items-center gap-2 text-safe-700 text-xs font-bold mb-1">
                      <Flame className="w-4 h-4" />
                      Check-in Streak
                    </div>
                    <p className="text-sm font-bold text-navy-950">12 Days</p>
                    <p className="text-[11px] text-slate-600">Voice &amp; text modes</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Wind className="w-4 h-4 text-navy-600" />
                    Guided Breathing &amp; Grounding
                  </span>
                  <span className="text-safe-700 font-semibold">Available 24/7</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How MindSafe Helps */}
      <section id="how-it-works" className="py-14 bg-white border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-navy-950">
              Designed for dignity, speed, and early care
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Every interaction minimizes cognitive load while giving counsellors clear signals when support matters most.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                Icon: ClipboardCheck,
                bg: "bg-navy-50 text-navy-700",
                title: "3-Minute Daily Check-ins",
                desc: "Share how you feel using voice recordings or 5 gentle questions in your preferred language.",
              },
              {
                Icon: CalendarClock,
                bg: "bg-amber-50 text-amber-700",
                title: "Pre-Hearing Early Alerts",
                desc: "Counsellors receive early warnings ahead of court appearances when stress indicators elevate.",
              },
              {
                Icon: Lock,
                bg: "bg-safe-50 text-safe-700",
                title: "Privacy & Safety Controls",
                desc: "Email-first sign-in, instant Quick Exit protection, Personal Safety Plan, and zero third-party sharing.",
              },
            ].map(({ Icon, bg, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${bg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold font-display text-navy-950 mb-2">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portals Section */}
      <section id="portals" className="py-14 bg-[#F7F9FC] border-t border-slate-200/60">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-navy-950">
              Choose your portal
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Dedicated experiences for citizens seeking support and counsellors coordinating care
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-7 shadow-sm flex flex-col">
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-navy-50 text-navy-700 flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-display text-navy-950">Victim / Citizen Space</h3>
                  <p className="text-xs text-slate-500">Mobile &amp; desktop web access</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                Daily check-ins, calming breathing exercises, safety planning, and direct access to your assigned counsellor.
              </p>
              <ul className="space-y-2 mb-6 flex-1">
                {[
                  "Sign in with email — no phone number needed",
                  "Voice & text check-ins in 11 languages",
                  "Instant Quick Exit & Personal Safety Plan",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-safe-600 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={openCitizenPortal}
                className="w-full py-3 bg-navy-700 hover:bg-navy-800 text-white text-sm font-semibold font-display rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Enter Citizen Space</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/80 p-7 shadow-sm flex flex-col">
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Monitor className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-display text-navy-950">
                    Counsellor &amp; Case Worker
                  </h3>
                  <p className="text-xs text-slate-500">Clinical monitoring dashboard</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                Track active caseload trajectories, inspect AI decision-support factors, triage alerts, and log interventions.
              </p>
              <ul className="space-y-2 mb-6 flex-1">
                {[
                  "Pre-hearing risk alerts & severity triage",
                  "Explainability breakdown & timeline view",
                  "Global search across cases, hearings & notes",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-safe-600 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={openCounsellorPortal}
                className="w-full py-3 bg-white hover:bg-slate-50 text-navy-900 border border-slate-200 hover:border-navy-300 text-sm font-semibold font-display rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Counsellor Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 24/7 Confidential Helplines */}
      <section id="helplines" className="py-12 bg-white border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-navy-950 text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-safe-400 mb-1">
                Immediate Support · 24/7 Free
              </p>
              <h3 className="text-xl sm:text-2xl font-bold font-display">
                Need someone to talk to right now?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Tap any helpline below to connect immediately, without signing in.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
              {[
                { label: "iCall Crisis", number: "9152987821" },
                { label: "Women's Helpline", number: "181" },
                { label: "Police Emergency", number: "112" },
                { label: "Legal Aid", number: "15100" },
              ].map((h) => (
                <a
                  key={h.number}
                  href={`tel:${h.number}`}
                  className="rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 px-3.5 py-3 transition-colors"
                >
                  <p className="text-[11px] text-slate-300 font-medium">{h.label}</p>
                  <p className="font-mono-data text-sm font-bold text-white mt-0.5">{h.number}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>MindSafe · Confidential Wellbeing Monitoring</p>
          <p className="text-center sm:text-right max-w-xl">
            Clinical Notice: AI risk indicators are decision-support aids for trained counsellors and do not replace medical assessment.
          </p>
        </div>
      </footer>
    </div>
  );
}
