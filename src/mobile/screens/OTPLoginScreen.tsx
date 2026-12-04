"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, Info, Lock, ArrowLeft, ArrowRight, Phone } from "lucide-react";

interface Props {
  onNext: () => void;
}

type Step = "phone" | "otp";

export default function OTPLoginScreen({ onNext }: Props) {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(30);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (step === "otp" && countdown > 0) {
      const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [step, countdown]);

  const handleOtpChange = (i: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) {
      document.getElementById(`otp-${i + 1}`)?.focus();
    }
    if (next.every((d) => d !== "") && next.join("") === "123456") {
      setTimeout(() => setVerified(true), 250);
    }
  };

  const handleOtpKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      document.getElementById(`otp-${i - 1}`)?.focus();
    }
  };

  const fillDemoOtp = () => {
    setOtp(["1", "2", "3", "4", "5", "6"]);
    setTimeout(() => setVerified(true), 250);
  };

  if (verified) {
    return (
      <div className="flex flex-col h-full bg-white items-center justify-center px-6 gap-5 animate-fade-in">
        <div className="w-20 h-20 bg-safe-100 text-safe-700 rounded-full flex items-center justify-center ring-4 ring-safe-50">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold font-display text-navy-950">Verified!</h2>
          <p className="text-sm text-slate-600 mt-1">
            Your identity is confirmed securely.
          </p>
        </div>
        <button
          onClick={onNext}
          className="w-full py-4 bg-navy-800 hover:bg-navy-900 text-white rounded-2xl font-bold text-base font-display active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Continue</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <div className="flex flex-col h-full bg-white px-5 pt-7 pb-6">
        <button
          onClick={() => setStep("phone")}
          aria-label="Back to phone number"
          className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 mb-6 shrink-0 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="mb-7 shrink-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
            Step 2 of 3
          </p>
          <h1 className="text-2xl font-bold font-display text-navy-950">Enter OTP</h1>
          <p className="text-sm text-slate-600 mt-1">
            We sent a 6-digit code to <span className="font-semibold text-navy-950">+91 {phone}</span>
          </p>
        </div>

        {/* OTP boxes */}
        <div className="flex gap-2 justify-center mb-4 shrink-0">
          {otp.map((digit, i) => (
            <input
              key={i}
              id={`otp-${i}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              aria-label={`OTP digit ${i + 1}`}
              value={digit}
              onChange={(e) => handleOtpChange(i, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(i, e)}
              className={`w-11 h-14 text-center text-xl font-bold font-display rounded-2xl border-2 outline-none transition-all ${
                digit
                  ? "border-navy-700 bg-navy-50 text-navy-950"
                  : "border-slate-200 text-slate-900 focus:border-navy-500"
              }`}
            />
          ))}
        </div>

        <p className="text-center text-xs text-slate-500 mb-5 shrink-0">
          {countdown > 0 ? (
            `Resend code in ${countdown}s`
          ) : (
            <button
              className="text-navy-700 font-semibold underline cursor-pointer"
              onClick={() => setCountdown(30)}
            >
              Resend OTP
            </button>
          )}
        </p>

        <div className="bg-navy-50 border border-navy-100 rounded-2xl px-4 py-3 mb-6 shrink-0 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-navy-800 font-semibold">
            <Info className="w-4 h-4 text-navy-600 shrink-0" />
            <span>Demo OTP: 123456</span>
          </div>
          <button
            type="button"
            onClick={fillDemoOtp}
            className="text-xs font-bold text-navy-700 bg-white hover:bg-navy-100 border border-navy-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
          >
            Auto-fill
          </button>
        </div>

        <div className="flex-1" />
        <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 shrink-0">
          <Lock className="w-3.5 h-3.5 text-safe-600" />
          <span>Encrypted · Your data is safe</span>
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white px-5 pt-7 pb-6">
      <div className="mb-7 shrink-0">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
          Step 2 of 3
        </p>
        <h1 className="text-2xl font-bold font-display text-navy-950">Enter your phone number</h1>
        <p className="text-sm text-slate-600 mt-1">We will send you a one-time verification code.</p>
      </div>

      <div className="mb-4">
        <div className="flex items-center gap-3 border-2 border-slate-200 rounded-2xl px-4 py-3.5 focus-within:border-navy-700 transition-colors bg-slate-50/50 focus-within:bg-white">
          <Phone className="w-4 h-4 text-navy-600 shrink-0" />
          <span className="text-sm font-bold text-slate-700 shrink-0">+91</span>
          <div className="w-px h-5 bg-slate-200" />
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            className="flex-1 text-base font-semibold text-navy-950 bg-transparent outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600">
        <span>Use sample mobile for quick preview</span>
        <button
          type="button"
          onClick={() => setPhone("9876543210")}
          className="font-bold text-navy-700 hover:underline cursor-pointer"
        >
          Fill demo
        </button>
      </div>

      <div className="flex-1" />

      <button
        onClick={() => phone.length === 10 && setStep("otp")}
        disabled={phone.length !== 10}
        className="w-full py-4 bg-navy-800 hover:bg-navy-900 text-white rounded-2xl font-bold text-base font-display disabled:opacity-40 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
      >
        <span>Send OTP</span>
        <ArrowRight className="w-4 h-4" />
      </button>
      <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 mt-3">
        <Lock className="w-3.5 h-3.5 text-safe-600" />
        <span>Your phone number is never shared</span>
      </p>
    </div>
  );
}
