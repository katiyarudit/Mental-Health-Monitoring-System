"use client";

import React, { useState } from "react";
import { ShieldCheck, UserCheck, Ban, PhoneCall, ArrowRight, AlertCircle } from "lucide-react";
import { usersService } from "../../services/users";

interface Props {
  userId: string;
  onNext: () => void;
}

export default function ConsentScreen({ userId, onNext }: Props) {
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      await usersService.submitConsent(userId);
      onNext();
    } catch (err: any) {
      console.error(err);
      if (err.response) {
        if (err.response.status === 404) {
          setError("User or consent endpoint not found.");
        } else if (err.response.status >= 500) {
          setError("Unable to save consent. Please try again.");
        } else {
          setError(err.response.data?.detail || "Failed to record consent. Please try again.");
        }
      } else if (err.request) {
        setError("Unable to connect to the server. Please try again.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white px-5 pt-7 pb-6">
      <div className="mb-5 shrink-0">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
          Step 3 of 3
        </p>
        <h1 className="text-2xl font-bold font-display text-navy-950">Your Privacy Matters</h1>
        <p className="text-sm text-slate-600 mt-1">Please review how we safeguard your data.</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pb-4 pr-0.5">
        <div className="bg-safe-50 border border-safe-200/80 rounded-2xl p-4">
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-xl bg-safe-100 text-safe-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-950 mb-1">100% Private &amp; Encrypted</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your check-ins, voice notes, and wellbeing scores are encrypted. No one can see them except you and your assigned counsellor.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-navy-50 border border-navy-100 rounded-2xl p-4">
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-xl bg-navy-100 text-navy-700 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-950 mb-1">Shared with your Counsellor</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your designated counsellor reviews your check-in trends to provide timely, compassionate guidance.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-200/70 text-slate-700 flex items-center justify-center shrink-0">
              <Ban className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-950 mb-1">Never Sold or Shared</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                We will never sell your data to third parties or share it outside your care team without a lawful order.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-critical-50 border border-critical-200/80 rounded-2xl p-4">
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-xl bg-critical-100 text-critical-700 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-950 mb-1">Emergency Intervention</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                If our system detects immediate life-threatening distress, your counsellor may coordinate emergency protection.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-critical-50 border border-critical-200 text-critical-700 p-3 rounded-xl text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <label className="flex items-start gap-3 p-4 border-2 border-slate-200 rounded-2xl mt-2 cursor-pointer hover:bg-slate-50 transition-colors">
          <input
            type="checkbox"
            className="mt-0.5 w-5 h-5 rounded text-navy-700 focus:ring-navy-700 cursor-pointer"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <span className="text-sm font-semibold text-navy-950 leading-snug">
            I understand and agree to the privacy policy and terms of service.
          </span>
        </label>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!agreed || loading}
        className="w-full py-4 bg-navy-800 hover:bg-navy-900 text-white rounded-2xl font-bold text-base font-display disabled:opacity-40 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed mt-2"
      >
        <span>{loading ? "Recording Consent..." : "Complete Setup"}</span>
        {!loading && <ArrowRight className="w-4 h-4" />}
      </button>
    </div>
  );
}
