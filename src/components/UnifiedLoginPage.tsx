"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  HeartHandshake,
  Monitor,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Globe,
  Activity,
  BellRing,
  FileCheck2,
} from "lucide-react";
import { Button } from "./ds";
import { usersService, type CitizenAuthUser } from "../services/users";
import { authService } from "../services/auth";

export type AuthRole = "citizen" | "counsellor";

interface UnifiedLoginPageProps {
  initialRole?: AuthRole;
  onBackToLanding: () => void;
  onCitizenAuthenticated: (user: CitizenAuthUser) => void;
  onCounsellorAuthenticated: () => void;
}

const LANGUAGES = ["English", "Hindi", "Marathi", "Bengali", "Tamil", "Telugu", "Kannada"];

export default function UnifiedLoginPage({
  initialRole = "citizen",
  onBackToLanding,
  onCitizenAuthenticated,
  onCounsellorAuthenticated,
}: UnifiedLoginPageProps) {
  const [role, setRole] = useState<AuthRole>(initialRole);
  const [citizenMode, setCitizenMode] = useState<"login" | "register">("login");

  // Citizen form fields
  const [fullName, setFullName] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("English");
  const [citizenEmail, setCitizenEmail] = useState("priya.sharma@mindsafe.org");
  const [citizenPassword, setCitizenPassword] = useState("password123");
  const [agreedPrivacy, setAgreedPrivacy] = useState(true);

  // Counsellor form fields
  const [counsellorEmail, setCounsellorEmail] = useState("dr.meera.iyer@wcd.gov.in");
  const [counsellorPassword, setCounsellorPassword] = useState("password123");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchRole = (nextRole: AuthRole) => {
    setRole(nextRole);
    setError(null);
    setShowPassword(false);
  };

  const handleCitizenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (citizenMode === "register" && !agreedPrivacy) {
      setError("Please review and accept the privacy consent before creating your account.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res =
        citizenMode === "login"
          ? await usersService.loginWithEmail(citizenEmail, citizenPassword)
          : await usersService.registerWithEmail(fullName, citizenEmail, citizenPassword);

      let authenticatedUser: CitizenAuthUser = res.user;

      if (citizenMode === "register" && !authenticatedUser.consent_given) {
        await usersService.submitConsent(authenticatedUser.id).catch(() => {});
        authenticatedUser = {
          ...authenticatedUser,
          consent_given: true,
          language: preferredLanguage,
        };
      }

      if (typeof window !== "undefined") {
        window.localStorage.setItem("mindsafe_citizen_user", JSON.stringify(authenticatedUser));
        window.localStorage.setItem("mindsafe_citizen_token", res.access_token);
        window.localStorage.setItem(
          "mindsafe_language",
          citizenMode === "register" ? preferredLanguage : authenticatedUser.language || "English"
        );
      }

      onCitizenAuthenticated(authenticatedUser);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      if (detail) {
        setError(String(detail));
      } else if (err?.request) {
        setError("Unable to reach server. Please try again.");
      } else {
        setError("Authentication failed. Please check your credentials.");
      }
      setLoading(false);
    }
  };

  const handleCounsellorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await authService.login(counsellorEmail, counsellorPassword);
      onCounsellorAuthenticated();
    } catch (err: any) {
      if (err?.response?.status === 401) {
        setError("Invalid counsellor credentials. Please check your email and password.");
      } else if (err?.response?.data?.detail) {
        setError(String(err.response.data.detail));
      } else {
        setError("Unable to sign in right now. Please try again.");
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full bg-[#F5F8FF] flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Brand & Reassurance Column */}
      <aside className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(96,165,250,0.6) 0%, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(34,197,94,0.45) 0%, transparent 70%)" }}
        />

        <div className="relative z-10">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors mb-10 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to MindSafe</span>
          </button>

          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 bg-white/15 border border-white/20 rounded-2xl flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold font-display text-lg leading-none">MindSafe</p>
              <p className="text-xs text-slate-300 mt-1">Confidential Support System</p>
            </div>
          </div>

          {role === "citizen" ? (
            <>
              <h2 className="text-3xl font-bold font-display leading-snug mb-3">
                A calm, private space built around your wellbeing
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-8">
                Check in gently at your own pace, track how you&apos;re feeling before court dates, and reach trained care when you need it.
              </p>

              <div className="space-y-4">
                {[
                  {
                    Icon: Mail,
                    title: "Private Email Access",
                    desc: "Sign in securely using only your email — no phone number needed.",
                  },
                  {
                    Icon: Globe,
                    title: "Multilingual Care",
                    desc: "Express yourself via text or voice across 11 Indian languages.",
                  },
                  {
                    Icon: ShieldCheck,
                    title: "One-Tap Quick Exit",
                    desc: "Instantly return to the neutral screen anytime for privacy.",
                  },
                ].map(({ Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-blue-300 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold font-display text-white">{title}</p>
                      <p className="text-xs text-slate-300 leading-relaxed mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold font-display leading-snug mb-3">
                Timely care insight for every case you support
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-8">
                Monitor anonymized wellbeing trajectories, review explainable risk indicators, and intervene ahead of stressful legal milestones.
              </p>

              <div className="space-y-4">
                {[
                  {
                    Icon: Activity,
                    title: "Explainable Risk Signals",
                    desc: "Transparent mood, sleep, safety, and legal anxiety breakdown.",
                  },
                  {
                    Icon: BellRing,
                    title: "Pre-Hearing Alerts",
                    desc: "Early surge warnings ahead of upcoming court appearances.",
                  },
                  {
                    Icon: FileCheck2,
                    title: "Structured Case Notes",
                    desc: "Coordinate interventions, hearings, and escalations in one workspace.",
                  },
                ].map(({ Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-emerald-300 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold font-display text-white">{title}</p>
                      <p className="text-xs text-slate-300 leading-relaxed mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="relative z-10 pt-6 mt-8 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span>Encrypted &amp; Confidential</span>
          <span>24/7 Helplines Ready</span>
        </div>
      </aside>

      {/* Right Interactive Auth Form Column */}
      <main className="flex-1 lg:col-span-7 flex flex-col justify-center items-center px-4 py-6 sm:px-8 sm:py-10 overflow-y-auto">
        {/* Mobile Header */}
        <div className="w-full max-w-md flex items-center justify-between mb-5 lg:hidden">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800 hover:text-navy-600 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-navy-700 rounded-lg flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold font-display text-sm text-navy-950">MindSafe</span>
          </div>
        </div>

        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-navy-900/5 p-6 sm:p-8">
          {/* Role Switcher (Victim | Counsellor) — visible ONLY at Login */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-2xl mb-6 border border-slate-200/70">
            <button
              type="button"
              onClick={() => switchRole("citizen")}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold font-display transition-all cursor-pointer ${
                role === "citizen"
                  ? "bg-white text-navy-950 shadow-sm"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              <HeartHandshake className="w-4 h-4 text-navy-600" />
              <span>Victim / Citizen</span>
            </button>
            <button
              type="button"
              onClick={() => switchRole("counsellor")}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold font-display transition-all cursor-pointer ${
                role === "counsellor"
                  ? "bg-white text-navy-950 shadow-sm"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              <Monitor className="w-4 h-4 text-emerald-600" />
              <span>Counsellor</span>
            </button>
          </div>

          {role === "citizen" ? (
            <>
              <div className="flex items-center justify-between gap-2 mb-5">
                <div>
                  <h1 className="text-2xl font-bold font-display text-navy-950">
                    {citizenMode === "login" ? "Welcome back" : "Create your space"}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    {citizenMode === "login"
                      ? "Sign in with your email to continue."
                      : "Private email sign-up · no phone required."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCitizenMode((m) => (m === "login" ? "register" : "login"));
                    setError(null);
                  }}
                  className="text-xs font-bold text-navy-700 hover:underline shrink-0 cursor-pointer"
                >
                  {citizenMode === "login" ? "New here? Sign up" : "Have an account?"}
                </button>
              </div>

              {citizenMode === "login" && (
                <div className="mb-4 flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-navy-50/80 border border-navy-100">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="w-4 h-4 text-navy-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-navy-950">Demo Citizen Account</p>
                      <p className="text-[11px] text-slate-600 truncate font-mono-data">
                        priya.sharma@mindsafe.org
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCitizenEmail("priya.sharma@mindsafe.org");
                      setCitizenPassword("password123");
                      setError(null);
                    }}
                    className="text-xs font-semibold text-navy-700 bg-white hover:bg-navy-100 border border-navy-200 px-2.5 py-1 rounded-lg shrink-0 transition-colors cursor-pointer"
                  >
                    Fill Demo
                  </button>
                </div>
              )}

              <form onSubmit={handleCitizenSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 bg-critical-50 border border-critical-200 text-critical-700 p-3 rounded-xl text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {citizenMode === "register" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Name or Alias
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Priya"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Language
                      </label>
                      <select
                        value={preferredLanguage}
                        onChange={(e) => setPreferredLanguage(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 cursor-pointer"
                      >
                        {LANGUAGES.map((lang) => (
                          <option key={lang} value={lang}>
                            {lang}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="citizen-email"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="citizen-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={citizenEmail}
                      onChange={(e) => setCitizenEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="citizen-password"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="citizen-password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete={citizenMode === "login" ? "current-password" : "new-password"}
                      placeholder="At least 6 characters"
                      value={citizenPassword}
                      onChange={(e) => setCitizenPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-11 py-3 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {citizenMode === "register" && (
                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedPrivacy}
                      onChange={(e) => setAgreedPrivacy(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-navy-700 focus:ring-navy-600 cursor-pointer"
                    />
                    <span className="text-xs text-slate-600 leading-relaxed">
                      I consent to private wellbeing check-in tracking shared only with my assigned counsellor.
                    </span>
                  </label>
                )}

                <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                  <span>
                    {loading
                      ? citizenMode === "login"
                        ? "Signing in..."
                        : "Creating account..."
                      : citizenMode === "login"
                      ? "Sign In to My Space"
                      : "Create Private Account"}
                  </span>
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </Button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-5">
                <h1 className="text-2xl font-bold font-display text-navy-950">Counsellor Sign In</h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Authorized clinical &amp; case worker portal access.
                </p>
              </div>

              <div className="mb-4 flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-navy-950">Demo Counsellor Account</p>
                    <p className="text-[11px] text-slate-600 truncate font-mono-data">
                      dr.meera.iyer@wcd.gov.in
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCounsellorEmail("dr.meera.iyer@wcd.gov.in");
                    setCounsellorPassword("password123");
                    setError(null);
                  }}
                  className="text-xs font-semibold text-emerald-800 bg-white hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg shrink-0 transition-colors cursor-pointer"
                >
                  Fill Demo
                </button>
              </div>

              <form onSubmit={handleCounsellorSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 bg-critical-50 border border-critical-200 text-critical-700 p-3 rounded-xl text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="counsellor-email"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                  >
                    Official Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="counsellor-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="counsellor@wcd.gov.in"
                      value={counsellorEmail}
                      onChange={(e) => setCounsellorEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="counsellor-password"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="counsellor-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={counsellorPassword}
                      onChange={(e) => setCounsellorPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-11 py-3 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                  <span>{loading ? "Authenticating..." : "Open Clinical Dashboard"}</span>
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </Button>
              </form>
            </>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-safe-600" />
              End-to-end confidential
            </span>
            <span>Decision-support system</span>
          </div>
        </div>
      </main>
    </div>
  );
}
