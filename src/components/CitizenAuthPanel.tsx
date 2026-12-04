"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MailCheck,
  Sparkles,
  User,
} from "lucide-react";
import { Button } from "./ds";
import GoogleSignInButton, { googleSignInEnabled } from "./GoogleSignInButton";
import {
  usersService,
  isVerificationPending,
  saveCitizenSession,
  type CitizenAuthResponse,
  type CitizenAuthUser,
  type OtpPurpose,
} from "../services/users";

type Mode = "login" | "register" | "code-login" | "forgot" | "verify";

const LANGUAGES = ["English", "Hindi", "Marathi", "Bengali", "Tamil", "Telugu", "Kannada", "Gujarati", "Malayalam", "Odia", "Punjabi"];

const inputCls =
  "w-full bg-slate-50 border border-slate-200 rounded-xl py-3 text-sm font-medium text-ink focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-500/20 focus:border-navy-600 transition-smooth";
const labelCls = "block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5";

function errorText(err: any, fallback: string) {
  const detail = err?.response?.data?.detail;
  if (detail) return String(detail);
  if (err?.request) return "Unable to reach the server. Please check your connection.";
  return fallback;
}

export function passwordChecks(pw: string) {
  return [
    { ok: pw.length >= 8, label: "8+ characters" },
    { ok: /[A-Za-z]/.test(pw), label: "A letter" },
    { ok: /\d/.test(pw), label: "A number" },
  ];
}

/** Six single-digit boxes with paste support and auto-advance. */
function OtpInput({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? "");

  const setAt = (i: number, d: string) => {
    const next = digits.slice();
    next[i] = d;
    onChange(next.join(""));
  };

  return (
    <div className="flex justify-between gap-2" role="group" aria-label="6-digit code">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            if (v.length > 1) {
              onChange(v.slice(0, 6));
              refs.current[Math.min(v.length, 5)]?.focus();
              return;
            }
            setAt(i, v);
            if (v && i < 5) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus();
          }}
          onPaste={(e) => {
            const v = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
            if (v) {
              e.preventDefault();
              onChange(v);
              refs.current[Math.min(v.length, 5)]?.focus();
            }
          }}
          className="w-11 h-14 sm:w-12 text-center text-xl font-semibold font-display rounded-xl border-2 border-slate-200 bg-white text-ink focus:outline-none focus:border-navy-600 disabled:opacity-50"
        />
      ))}
    </div>
  );
}

export default function CitizenAuthPanel({ onAuthenticated }: { onAuthenticated: (user: CitizenAuthUser) => void }) {
  const [mode, setMode] = useState<Mode>("login");
  const [purpose, setPurpose] = useState<OtpPurpose>("verify");
  const [isNewSignup, setIsNewSignup] = useState(false);
  const [name, setName] = useState("");
  const [language, setLanguage] = useState("English");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | undefined>();
  const [devReason, setDevReason] = useState<string | undefined>();
  const [resendIn, setResendIn] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const checks = useMemo(() => passwordChecks(password), [password]);
  const strength = checks.filter((c) => c.ok).length + (password.length >= 12 ? 1 : 0);

  const go = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
    setCode("");
  };

  const toVerify = (p: OtpPurpose, info: { email?: string; dev_code?: string; dev_reason?: string; resend_in?: number; detail?: string }) => {
    setPurpose(p);
    if (info.email) setEmail(info.email);
    setDevCode(info.dev_code);
    setDevReason(info.dev_reason);
    setResendIn(info.resend_in ?? 45);
    setNotice(info.detail ?? null);
    setError(null);
    setCode("");
    setMode("verify");
  };

  const finish = async (res: CitizenAuthResponse, isNew = isNewSignup) => {
    saveCitizenSession(res);
    let user = res.user;
    if (isNew) {
      if (!user.consent_given) {
        await usersService.submitConsent(user.id).catch(() => {});
        user = { ...user, consent_given: true };
      }
      if (language !== "English") {
        user = await usersService.updateProfile(user.id, { language }).catch(() => user);
      }
      saveCitizenSession({ ...res, user });
    }
    onAuthenticated(user);
  };

  const run = async (fn: () => Promise<void>, fallback: string) => {
    setLoading(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(errorText(err, fallback));
    } finally {
      setLoading(false);
    }
  };

  const google = (credential: string) =>
    run(async () => {
      const res = await usersService.signInWithGoogle(credential);
      await finish(res, res.is_new);
    }, "Google sign-in failed. Please try again or use email.");

  const googleBlock = (m: "signin" | "signup") => (
    <div className="space-y-2">
      <GoogleSignInButton mode={m} onCredential={google} disabled={loading} />
      {googleSignInEnabled && (
      <p className="text-[11px] text-slate-500 text-center leading-relaxed">
        New with Google? By continuing you agree your check-ins are shared only with your assigned counsellor.
      </p>
      )}
    </div>
  );

  const divider = (label: string) => (
    <div className="flex items-center gap-3 text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
      <span className="h-px flex-1 bg-slate-200" /> {label} <span className="h-px flex-1 bg-slate-200" />
    </div>
  );

  const submitLogin = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const res = await usersService.loginWithEmail(email, password);
      if (isVerificationPending(res)) return toVerify("verify", res);
      await finish(res);
    }, "Sign-in failed. Please check your email and password.");
  };

  const submitRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checks.every((c) => c.ok)) return setError("Please choose a stronger password.");
    if (password !== confirm) return setError("The two passwords don't match.");
    if (!agreed) return setError("Please accept the privacy consent to continue.");
    run(async () => {
      const res = await usersService.registerWithEmail(name, email, password);
      setIsNewSignup(true);
      toVerify("verify", res);
    }, "We couldn't create your account. Please try again.");
  };

  const submitRequestCode = (p: OtpPurpose) => (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const res = await usersService.requestOtp(email, p);
      toVerify(p, { ...res, email });
    }, "We couldn't send a code right now.");
  };

  const submitVerify = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (code.length !== 6) return setError("Enter all 6 digits.");
    if (purpose === "reset" && !passwordChecks(newPassword).every((c) => c.ok)) {
      return setError("New password needs 8+ characters with letters and numbers.");
    }
    run(async () => {
      const res = await usersService.verifyOtp(email, code, purpose, purpose === "reset" ? newPassword : undefined);
      await finish(res);
    }, "That code didn't work. Please try again.");
  };

  const resend = () =>
    run(async () => {
      const res = await usersService.requestOtp(email, purpose);
      setDevCode(res.dev_code);
      setDevReason(res.dev_reason);
      setResendIn(res.resend_in ?? 45);
      setNotice("A new code is on its way.");
      setCode("");
    }, "We couldn't resend the code.");

  // Auto-submit once all six digits are in (not for reset, which also needs a password).
  useEffect(() => {
    if (mode === "verify" && purpose !== "reset" && code.length === 6 && !loading) submitVerify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const errorBox = error && (
    <div role="alert" className="flex items-center gap-2 bg-critical-50 border border-critical-200 text-critical-700 p-3 rounded-xl text-xs font-semibold">
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span>{error}</span>
    </div>
  );

  const emailField = (
    <div>
      <label htmlFor="citizen-email" className={labelCls}>Email address</label>
      <div className="relative">
        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          id="citizen-email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${inputCls} pl-10 pr-4`}
        />
      </div>
    </div>
  );

  const passwordField = (id: string, label: string, value: string, set: (v: string) => void, autoComplete: string) => (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <div className="relative">
        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          required
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => set(e.target.value)}
          className={`${inputCls} pl-10 pr-11`}
        />
        <button
          type="button"
          onClick={() => setShowPassword((p) => !p)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  const backLink = (to: Mode, label = "Back to sign in") => (
    <button type="button" onClick={() => go(to)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 hover:underline cursor-pointer">
      <ArrowLeft className="w-3.5 h-3.5" /> {label}
    </button>
  );

  // ─── Verify (OTP) ────────────────────────────────────────────────
  if (mode === "verify") {
    const titles: Record<OtpPurpose, string> = {
      verify: "Check your email",
      login: "Enter your sign-in code",
      reset: "Reset your password",
    };
    return (
      <form onSubmit={submitVerify} className="space-y-5">
        {backLink(isNewSignup ? "register" : "login", isNewSignup ? "Change details" : "Back to sign in")}
        <div className="flex flex-col items-center text-center">
          <span className="w-14 h-14 rounded-2xl bg-navy-50 text-navy-700 flex items-center justify-center">
            <MailCheck className="w-7 h-7" />
          </span>
          <h1 className="font-display text-2xl font-semibold text-ink mt-3">{titles[purpose]}</h1>
          <p className="text-sm text-slate-600 mt-1">
            We sent a 6-digit code to <strong className="text-ink break-all">{email}</strong>. It expires in 10 minutes.
          </p>
        </div>

        {devCode && (
          <div className="rounded-xl bg-risk-50 border border-risk-200 px-3.5 py-2.5 text-xs text-risk-700 leading-relaxed">
            <strong>Development mode:</strong> {devReason || "the email wasn't sent"}. Your code is{" "}
            <button type="button" className="font-mono-data font-bold underline cursor-pointer" onClick={() => setCode(devCode)}>
              {devCode}
            </button>
            .
          </div>
        )}
        {notice && !error && <p className="text-xs text-safe-700 font-semibold text-center">{notice}</p>}
        {errorBox}

        <OtpInput value={code} onChange={setCode} disabled={loading} />

        {purpose === "reset" && (
          <div className="space-y-1">
            {passwordField("new-password", "New password", newPassword, setNewPassword, "new-password")}
            <p className="text-[11px] text-slate-500">8+ characters with letters and numbers.</p>
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          {purpose === "reset" ? "Save new password" : "Verify and continue"}
          {!loading && <ArrowRight className="w-4 h-4" />}
        </Button>

        <p className="text-center text-xs text-slate-500">
          Didn&apos;t get it? Check spam, or{" "}
          {resendIn > 0 ? (
            <span className="font-semibold text-slate-600">resend in {resendIn}s</span>
          ) : (
            <button type="button" onClick={resend} className="font-semibold text-navy-700 hover:underline cursor-pointer">
              send a new code
            </button>
          )}
        </p>
      </form>
    );
  }

  // ─── Passwordless code / forgot password ─────────────────────────
  if (mode === "code-login" || mode === "forgot") {
    const forgot = mode === "forgot";
    return (
      <form onSubmit={submitRequestCode(forgot ? "reset" : "login")} className="space-y-4">
        {backLink("login")}
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">{forgot ? "Forgot your password?" : "Sign in with a code"}</h1>
          <p className="text-sm text-slate-600 mt-1">
            {forgot
              ? "Enter your email and we'll send a code to set a new password."
              : "No password needed — we'll email you a one-time 6-digit code."}
          </p>
        </div>
        {errorBox}
        {emailField}
        <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          <KeyRound className="w-4 h-4" /> Email me a code
        </Button>
      </form>
    );
  }

  // ─── Register ────────────────────────────────────────────────────
  if (mode === "register") {
    return (
      <form onSubmit={submitRegister} className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink">Create your space</h1>
            <p className="text-sm text-slate-600 mt-0.5">Private email sign-up · no phone needed.</p>
          </div>
          <button type="button" onClick={() => go("login")} className="text-xs font-bold text-navy-700 hover:underline shrink-0 cursor-pointer mt-1">
            Have an account?
          </button>
        </div>
        {errorBox}
        {googleBlock("signup")}
        {divider("or sign up with email")}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="reg-name" className={labelCls}>Name or alias</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input id="reg-name" required placeholder="e.g. Priya" value={name} onChange={(e) => setName(e.target.value)} className={`${inputCls} pl-9 pr-3`} />
            </div>
          </div>
          <div>
            <label htmlFor="reg-lang" className={labelCls}>Language</label>
            <select id="reg-lang" value={language} onChange={(e) => setLanguage(e.target.value)} className={`${inputCls} px-3 cursor-pointer`}>
              {LANGUAGES.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>
        {emailField}
        {passwordField("reg-password", "Password", password, setPassword, "new-password")}
        {password && (
          <div className="-mt-2 space-y-1.5">
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-1 flex-1 rounded-full ${
                    i < strength ? (strength >= 4 ? "bg-safe-500" : strength >= 3 ? "bg-navy-500" : "bg-risk-500") : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {checks.map((c) => (
                <span key={c.label} className={`inline-flex items-center gap-1 text-[11px] font-medium ${c.ok ? "text-safe-700" : "text-slate-500"}`}>
                  <Check className={`w-3 h-3 ${c.ok ? "" : "opacity-30"}`} /> {c.label}
                </span>
              ))}
            </div>
          </div>
        )}
        {passwordField("reg-confirm", "Confirm password", confirm, setConfirm, "new-password")}
        <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 w-4 h-4 accent-navy-700 cursor-pointer" />
          <span className="text-xs text-slate-600 leading-relaxed">
            I agree that my check-ins are stored privately and shared only with my assigned counsellor. I can download or delete
            my data at any time.
          </span>
        </label>
        <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          Create account & verify email {!loading && <ArrowRight className="w-4 h-4" />}
        </Button>
      </form>
    );
  }

  // ─── Login ───────────────────────────────────────────────────────
  return (
    <form onSubmit={submitLogin} className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Welcome back</h1>
          <p className="text-sm text-slate-600 mt-0.5">Sign in to continue to your space.</p>
        </div>
        <button type="button" onClick={() => go("register")} className="text-xs font-bold text-navy-700 hover:underline shrink-0 cursor-pointer mt-1">
          New here? Sign up
        </button>
      </div>

      <div className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-navy-50/80 border border-navy-100">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-navy-600 shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-ink">Demo citizen account</p>
            <p className="text-[11px] text-slate-600 truncate font-mono-data">priya.sharma@mindsafe.org</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setEmail("priya.sharma@mindsafe.org");
            setPassword("password123");
            setError(null);
          }}
          className="text-xs font-semibold text-navy-700 bg-white hover:bg-navy-100 border border-navy-200 px-2.5 py-1 rounded-lg shrink-0 cursor-pointer"
        >
          Fill demo
        </button>
      </div>

      {errorBox}
      {emailField}
      {passwordField("citizen-password", "Password", password, setPassword, "current-password")}
      <div className="flex justify-end -mt-2">
        <button type="button" onClick={() => go("forgot")} className="text-xs font-semibold text-navy-700 hover:underline cursor-pointer">
          Forgot password?
        </button>
      </div>
      <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
        Sign in {!loading && <ArrowRight className="w-4 h-4" />}
      </Button>
      {divider("or")}
      {googleBlock("signin")}
      <button
        type="button"
        onClick={() => go("code-login")}
        className="w-full h-12 rounded-xl border border-slate-200 bg-white hover:border-navy-300 text-sm font-semibold text-ink inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <KeyRound className="w-4 h-4 text-navy-600" /> Email me a sign-in code
      </button>
    </form>
  );
}
