"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Activity,
  BellRing,
  FileCheck2,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  HeartHandshake,
  Monitor,
} from "lucide-react";
import { Button, Card } from "../../components/ds";
import { authService } from "../../services/auth";

interface Props {
  onLogin: () => void;
  onSwitchToCitizen?: () => void;
  onBackToLanding?: () => void;
}

export default function CounsellorLoginScreen({
  onLogin,
  onSwitchToCitizen,
  onBackToLanding,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("dr.meera.iyer@wcd.gov.in");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authService.login(email, password);
      onLogin();
    } catch (err: any) {
      console.error(err);
      if (err.response) {
        if (err.response.status === 401) {
          setError("Invalid credentials. Please check your email and password.");
        } else if (err.response.status >= 500) {
          setError("Server error. Please try again.");
        } else {
          setError(err.response.data?.detail || "Login failed. Please try again.");
        }
      } else if (err.request) {
        setError("Unable to connect to the server. Please verify the API route is reachable.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail("dr.meera.iyer@wcd.gov.in");
    setPassword("password123");
    setError(null);
  };

  return (
    <div className="min-h-full bg-surface flex flex-col items-center justify-center p-4 sm:p-8 overflow-y-auto">
      {(onBackToLanding || onSwitchToCitizen) && (
        <div className="w-full max-w-4xl mb-4 flex items-center justify-between gap-2">
          {onBackToLanding ? (
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800 hover:text-navy-600 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <span />
          )}

          {onSwitchToCitizen && (
            <div className="inline-flex items-center bg-white border border-slate-200/80 p-0.5 rounded-xl shadow-2xs">
              <button
                type="button"
                onClick={onSwitchToCitizen}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-navy-900 transition-colors cursor-pointer"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                Victim
              </button>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-navy-700 text-white text-xs font-semibold">
                <Monitor className="w-3.5 h-3.5" />
                Counsellor
              </span>
            </div>
          )}
        </div>
      )}

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 overflow-hidden">
        {/* Left Clinical Info Panel */}
        <div className="hidden lg:flex lg:col-span-5 bg-navy-950 text-white p-8 flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-hero-grid opacity-70" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-navy-600 rounded-xl flex items-center justify-center ring-1 ring-white/20">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold font-display text-base leading-none">MindSafe</p>
                <p className="text-[11px] text-slate-300 mt-0.5">Clinical Support Portal</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold font-display leading-snug mb-3">
              Coordinated care for high-stress legal journeys
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-7">
              Monitor anonymized caseload trajectories, triage pre-hearing escalation signals, and coordinate timely counsellor outreach.
            </p>

            <div className="space-y-4">
              {[
                {
                  Icon: Activity,
                  title: "Dynamic Risk Scoring",
                  desc: "Daily check-in & vocal stress indicators with transparent factor breakdown.",
                },
                {
                  Icon: BellRing,
                  title: "Pre-Hearing Alerts",
                  desc: "Early surge warnings up to 14 days ahead of scheduled court appearances.",
                },
                {
                  Icon: FileCheck2,
                  title: "Encrypted Audit Trail",
                  desc: "Session notes, status transitions, and escalation logs secured in MongoDB Atlas.",
                },
              ].map(({ Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-blue-300">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold font-display text-white">{title}</p>
                    <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-6 mt-6 border-t border-white/10">
            <p className="text-[11px] text-slate-400">
              Ministry of Women &amp; Child Development · Decision-Support Environment
            </p>
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <div className="w-11 h-11 bg-navy-700 rounded-xl flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display text-navy-950">MindSafe Portal</h1>
              <p className="text-xs text-slate-500">Authorized Counsellor Access</p>
            </div>
          </div>

          <div className="mb-6">
            <h1 className="hidden lg:block text-2xl font-bold font-display text-navy-950">
              Counsellor Sign In
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Enter your government counsellor credentials to access your active caseload.
            </p>
          </div>

          {/* Demo credentials quick fill */}
          <div className="mb-5 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-navy-50/80 border border-navy-100">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-navy-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-navy-900">Demo Counsellor Account</p>
                <p className="text-[11px] text-slate-600 truncate font-mono-data">
                  dr.meera.iyer@wcd.gov.in
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="text-xs font-semibold text-navy-700 bg-white hover:bg-navy-100 border border-navy-200 px-2.5 py-1 rounded-lg shrink-0 transition-colors cursor-pointer"
            >
              Fill Demo
            </button>
          </div>

          <Card padding="none" className="border-0 shadow-none">
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2.5 bg-critical-50 border border-critical-200 text-critical-700 p-3 rounded-xl text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Govt. Employee ID / Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="counsellor@wcd.gov.in"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Secure Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-11 py-3 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="lg"
                loading={loading}
                className="mt-2"
              >
                {loading ? "Authenticating..." : "Access Clinical Dashboard"}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>Restricted Govt. of India System</span>
              <span>TLS · JWT Auth</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
