"use client";

import React, { useState } from "react";
import {
  EyeOff,
  HeartHandshake,
  Monitor,
  ArrowRight,
  Lock,
  Globe,
  PhoneCall,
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
    <div className="min-h-full bg-surface text-ink flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-30 bg-surface/85 backdrop-blur-md border-b border-line/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-navy-700 text-white flex items-center justify-center font-display text-xl leading-none pb-0.5">
              m
            </span>
            <p className="font-display text-xl font-semibold text-ink leading-none">MindSafe</p>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-navy-700 transition-colors">How it works</a>
            <a href="#safety" className="hover:text-navy-700 transition-colors">Safety</a>
            <a href="#helplines" className="hover:text-navy-700 transition-colors">Helplines</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCounsellorPortal}
              className="hidden sm:inline-flex px-3.5 py-2 text-sm font-semibold text-navy-800 hover:bg-navy-50 rounded-xl transition-colors cursor-pointer"
            >
              Counsellor sign in
            </button>
            <button
              type="button"
              onClick={openCitizenPortal}
              className="px-4 py-2 text-sm font-semibold text-white bg-navy-700 hover:bg-navy-800 rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              Get support <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-navy-100/70 blur-3xl animate-soft-float" />
          <div
            className="pointer-events-none absolute top-64 -left-32 w-[360px] h-[360px] rounded-full bg-calm-100/70 blur-3xl animate-soft-float"
            style={{ animationDelay: "3s" }}
          />

          <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full bg-white border border-line px-3.5 py-1.5 text-xs font-semibold text-slate-600">
                <span className="w-1.5 h-1.5 rounded-full bg-safe-500" />
                Free · Confidential · 11 Indian languages
              </span>

              <h1 className="font-display text-[40px] sm:text-[58px] leading-[1.04] font-semibold mt-5 text-ink">
                Notice stress early.
                <br />
                Ease it gently.
                <br />
                <span className="italic font-normal text-navy-600">Never face it alone.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mt-6 max-w-xl mx-auto lg:mx-0">
                Court cases can drag on for months. MindSafe gives survivors a one-minute daily check-in,
                calming tools that actually help, and a direct line to their counsellor — who is alerted the
                moment someone needs more support.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 mt-8">
                <button
                  type="button"
                  onClick={openCitizenPortal}
                  className="h-14 px-6 bg-navy-700 hover:bg-navy-800 text-white font-semibold rounded-2xl shadow-lg shadow-navy-900/15 transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <HeartHandshake className="w-5 h-5" />
                  I&apos;m looking for support
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={openCounsellorPortal}
                  className="h-14 px-6 bg-white hover:border-navy-300 text-ink border border-line font-semibold rounded-2xl transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Monitor className="w-5 h-5 text-navy-600" />
                  I&apos;m a counsellor
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 mt-7 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5"><Lock className="w-4 h-4 text-navy-600" /> Email sign-in, no phone needed</span>
                <span className="inline-flex items-center gap-1.5"><EyeOff className="w-4 h-4 text-navy-600" /> One-tap quick exit</span>
              </div>
            </div>

            {/* Product preview */}
            <div className="relative flex justify-center">
              <div className="relative w-[300px] sm:w-[320px] rounded-[44px] bg-ink p-2.5 shadow-2xl shadow-navy-950/25 lg:rotate-[2deg]">
                <div className="rounded-[36px] bg-surface p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500">Good evening,</p>
                      <p className="font-display text-2xl font-semibold leading-tight">Priya</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-safe-50 text-safe-700 px-2.5 py-1 text-[11px] font-semibold">
                      <Flame className="w-3.5 h-3.5" /> 12 days
                    </span>
                  </div>

                  <div className="rounded-3xl bg-navy-800 text-white p-4 flex items-center gap-4">
                    <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90 shrink-0">
                      <circle cx="36" cy="36" r="29" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="8" />
                      <circle cx="36" cy="36" r="29" fill="none" stroke="#F2BE5C" strokeWidth="8" strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 29} strokeDashoffset={2 * Math.PI * 29 * 0.58} />
                    </svg>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-navy-200">Today&apos;s stress</p>
                      <p className="font-display text-xl font-semibold leading-tight">42 · Moderate</p>
                      <p className="text-[11px] text-navy-100 mt-0.5 inline-flex items-center gap-1">
                        <TrendingDown className="w-3 h-3" /> 8 pts lower than last week
                      </p>
                    </div>
                  </div>

                  <div className="rounded-3xl bg-white border border-line p-3.5 flex items-center gap-3">
                    <span className="w-10 h-10 rounded-2xl bg-calm-50 text-calm-600 flex items-center justify-center">
                      <Wind className="w-5 h-5" />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">Calming breath</p>
                      <p className="text-[11px] text-slate-500">2 min · usually helps you most</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </div>

                  <div className="rounded-3xl bg-risk-50 border border-risk-200 p-3.5 flex gap-3">
                    <CalendarClock className="w-5 h-5 text-risk-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold">Hearing in 7 days</p>
                      <p className="text-[11px] text-slate-600">Feeling anxious is normal. Want to plan a call?</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-white border-y border-line scroll-mt-16">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-navy-600">How it works</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2 max-w-2xl">
              The right level of help, at the right time.
            </h2>
            <div className="grid md:grid-cols-3 gap-5 mt-10">
              {[
                {
                  Icon: ClipboardCheck,
                  step: "01",
                  title: "Notice",
                  text: "A gentle daily check-in by voice or text builds a personal stress trend, with extra attention in the days before a hearing.",
                },
                {
                  Icon: Wind,
                  step: "02",
                  title: "Ease",
                  text: "Guided breathing, 5-4-3-2-1 grounding and a personal safety plan — available any time, even offline.",
                },
                {
                  Icon: HeartHandshake,
                  step: "03",
                  title: "Connect",
                  text: "When stress climbs, the assigned counsellor gets an alert with the reasons why, so they can reach out early.",
                },
              ].map(({ Icon, step, title, text }) => (
                <div key={title} className="rounded-3xl bg-surface p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="w-12 h-12 rounded-2xl bg-white border border-line text-navy-700 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="font-display text-3xl font-semibold text-slate-300">{step}</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold mt-5">{title}</h3>
                  <p className="text-[15px] text-slate-600 leading-relaxed mt-2">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Safety principles */}
        <section id="safety" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 grid md:grid-cols-2 gap-10 items-start scroll-mt-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-navy-600">Built for survivors</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">Trauma-informed from the first screen.</h2>
            <p className="text-slate-600 mt-4 leading-relaxed max-w-md">
              Many people using MindSafe may live near the person who harmed them. Every choice puts their safety,
              control and dignity first.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mt-7">
              <button
                type="button"
                onClick={openCitizenPortal}
                className="h-12 px-5 bg-navy-700 hover:bg-navy-800 text-white text-sm font-semibold rounded-2xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Enter citizen space <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={openCounsellorPortal}
                className="h-12 px-5 bg-white border border-line hover:border-navy-300 text-sm font-semibold rounded-2xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Counsellor dashboard
              </button>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { Icon: EyeOff, t: "Quick exit", d: "One tap leaves the app and opens a harmless page." },
              { Icon: PhoneCall, t: "SOS everywhere", d: "112, Tele-MANAS 14416 and Women Helpline 181 are always one tap away." },
              { Icon: Globe, t: "Your language", d: "Check in by voice or text in 11 Indian languages." },
              { Icon: Lock, t: "Consent first", d: "Plain-language consent. Nothing is shared with third parties." },
            ].map(({ Icon, t, d }) => (
              <div key={t} className="rounded-3xl bg-white border border-line p-5">
                <Icon className="w-5 h-5 text-navy-600" />
                <p className="font-semibold mt-3">{t}</p>
                <p className="text-sm text-slate-600 mt-1 leading-snug">{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Helplines */}
        <section id="helplines" className="max-w-6xl mx-auto px-5 sm:px-8 pb-16 scroll-mt-16">
          <div className="rounded-[32px] bg-navy-900 text-white p-6 sm:p-10 grid lg:grid-cols-[1fr_1.2fr] gap-8 items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-navy-200">Free · 24×7 · No sign-in</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-2">Need someone to talk to right now?</h2>
              <p className="text-sm text-navy-100 mt-2">Tap a number to call. You don&apos;t need an account.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Emergency", number: "112", note: "Police · ambulance" },
                { label: "Tele-MANAS", number: "14416", note: "Mental health, your language" },
                { label: "Women Helpline", number: "181", note: "Violence, shelter" },
                { label: "iCall", number: "9152987821", note: "Counselling (Mon–Sat)" },
              ].map((h) => (
                <a
                  key={h.number}
                  href={`tel:${h.number}`}
                  className="rounded-2xl bg-white/8 hover:bg-white/15 border border-white/12 px-4 py-3.5 transition-colors"
                >
                  <p className="text-xs text-navy-100">{h.label}</p>
                  <p className="font-display text-xl font-semibold mt-0.5">{h.number}</p>
                  <p className="text-[11px] text-navy-200 mt-0.5">{h.note}</p>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row gap-3 justify-between text-xs text-slate-500">
          <p className="max-w-2xl leading-relaxed">
            MindSafe&apos;s scores are decision-support indicators for trained counsellors, not medical diagnoses. In an
            emergency, call <b className="text-slate-700">112</b>.
          </p>
          <p>© MindSafe</p>
        </div>
      </footer>
    </div>
  );
}
