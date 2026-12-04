"use client";

import React, { useState } from "react";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "../../components/ds";
import { usersService, type CitizenAuthUser } from "../../services/users";

interface Props {
  onSuccess: (user: CitizenAuthUser) => void;
}

export default function EmailLoginScreen({ onSuccess }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("priya.sharma@mindsafe.org");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res =
        mode === "login"
          ? await usersService.loginWithEmail(email, password)
          : await usersService.registerWithEmail(name, email, password);

      if (typeof window !== "undefined") {
        window.localStorage.setItem("mindsafe_citizen_user", JSON.stringify(res.user));
        window.localStorage.setItem("mindsafe_citizen_token", res.access_token);
      }

      onSuccess(res.user);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      if (detail) {
        setError(String(detail));
      } else if (err?.request) {
        setError("Unable to reach server. Please try again.");
      } else {
        setError("Sign in failed. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = () => {
    setMode("login");
    setEmail("priya.sharma@mindsafe.org");
    setPassword("password123");
    setError(null);
  };

  return (
    <div className="flex flex-col h-full bg-white px-5 sm:px-7 pt-7 pb-6">
      <div className="mb-5 shrink-0">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
          Step 2 of 3
        </p>
        <h1 className="text-2xl font-bold font-display text-navy-950">
          {mode === "login" ? "Sign in with Email" : "Create Private Account"}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          {mode === "login"
            ? "Access your confidential wellbeing space securely."
            : "Set up an email account — no phone number needed."}
        </p>
      </div>

      {/* Mode switcher */}
      <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-4 shrink-0 border border-slate-200/70">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`py-2 rounded-lg text-xs font-bold font-display transition-all cursor-pointer ${
            mode === "login"
              ? "bg-white text-navy-950 shadow-2xs"
              : "text-slate-600 hover:text-navy-900"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setName("");
            setEmail("");
            setPassword("");
            setError(null);
          }}
          className={`py-2 rounded-lg text-xs font-bold font-display transition-all cursor-pointer ${
            mode === "register"
              ? "bg-white text-navy-950 shadow-2xs"
              : "text-slate-600 hover:text-navy-900"
          }`}
        >
          Create Account
        </button>
      </div>

      {mode === "login" && (
        <div className="mb-4 flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-navy-50/80 border border-navy-100 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-navy-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-navy-950">Demo Account</p>
              <p className="text-[11px] text-slate-600 truncate font-mono-data">
                priya.sharma@mindsafe.org
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={fillDemoAccount}
            className="text-xs font-semibold text-navy-700 bg-white hover:bg-navy-100 border border-navy-200 px-2.5 py-1 rounded-lg shrink-0 transition-colors cursor-pointer"
          >
            Fill Demo
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 gap-3.5">
        {error && (
          <div className="flex items-center gap-2 bg-critical-50 border border-critical-200 text-critical-700 p-3 rounded-xl text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {mode === "register" && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              First Name or Alias
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="e.g. Priya"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder={mode === "register" ? "At least 6 characters" : "Enter your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-11 py-3 text-sm font-medium text-navy-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth"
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

        <div className="flex-1" />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          className="mt-2"
        >
          <span>
            {loading
              ? mode === "login"
                ? "Signing in..."
                : "Creating account..."
              : mode === "login"
              ? "Continue with Email"
              : "Create Account"}
          </span>
          {!loading && <ArrowRight className="w-4 h-4" />}
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-safe-600" />
          <span>Encrypted email session · No phone required</span>
        </p>
      </form>
    </div>
  );
}
