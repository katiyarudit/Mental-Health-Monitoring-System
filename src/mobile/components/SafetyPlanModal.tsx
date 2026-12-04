"use client";

import React, { useEffect, useState } from "react";
import { Button, Card, Modal } from "../../components/ds";

interface SafetyPlanModalProps {
  open: boolean;
  onClose: () => void;
}

interface SafetyPlanData {
  trustedName: string;
  trustedPhone: string;
  safePlace: string;
  warningSigns: string;
  calmingSteps: string;
}

const DEFAULT_PLAN: SafetyPlanData = {
  trustedName: "Sister / Close Friend",
  trustedPhone: "181",
  safePlace: "Aunt's residence or District One-Stop Centre",
  warningSigns: "Feeling overwhelmed before court dates, disrupted sleep, racing heart",
  calmingSteps: "4-4-6 breathing exercise, calling trusted contact, stepping into a well-lit room",
};

const STORAGE_KEY = "mindsafe_safety_plan";

export default function SafetyPlanModal({ open, onClose }: SafetyPlanModalProps) {
  const [plan, setPlan] = useState<SafetyPlanData>(DEFAULT_PLAN);
  const [editing, setEditing] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !open) return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setPlan({ ...DEFAULT_PLAN, ...JSON.parse(raw) });
      }
    } catch {
      // Ignore invalid local storage state
    }
    setSavedBanner(false);
  }, [open]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    }
    setEditing(false);
    setSavedBanner(true);
  };

  return (
    <Modal open={open} onClose={onClose} title="🛡️ Personal Safety Plan" maxWidth="max-w-md">
      <div className="space-y-4">
        <p className="text-xs text-slate-500 leading-relaxed">
          Stored privately on this device so you can access your trusted contacts and grounding steps anytime, even offline.
        </p>

        {savedBanner && (
          <div className="p-2.5 rounded-xl bg-safe-50 border border-safe-200 text-xs font-semibold text-safe-700">
            ✅ Safety plan saved privately on your device.
          </div>
        )}

        {editing ? (
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Trusted Contact Name</label>
              <input
                type="text"
                required
                value={plan.trustedName}
                onChange={(e) => setPlan((p) => ({ ...p, trustedName: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Trusted Contact Phone</label>
              <input
                type="tel"
                required
                value={plan.trustedPhone}
                onChange={(e) => setPlan((p) => ({ ...p, trustedPhone: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Safe Place to Go</label>
              <input
                type="text"
                required
                value={plan.safePlace}
                onChange={(e) => setPlan((p) => ({ ...p, safePlace: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Early Warning Signs</label>
              <textarea
                rows={2}
                value={plan.warningSigns}
                onChange={(e) => setPlan((p) => ({ ...p, warningSigns: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Steps That Calm Me</label>
              <textarea
                rows={2}
                value={plan.calmingSteps}
                onChange={(e) => setPlan((p) => ({ ...p, calmingSteps: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <Button type="submit" variant="primary" size="md" className="flex-1">
                Save Plan
              </Button>
              <Button type="button" variant="outline" size="md" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <Card padding="md" className="bg-safe-50 border-safe-200">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-safe-700">Trusted Contact</p>
                  <p className="text-sm font-bold text-navy-900 mt-0.5">{plan.trustedName}</p>
                  <p className="text-xs font-mono-data text-slate-600">{plan.trustedPhone}</p>
                </div>
                <a
                  href={`tel:${plan.trustedPhone}`}
                  className="px-3 py-2 rounded-xl bg-safe-600 hover:bg-safe-700 text-white text-xs font-bold transition-smooth"
                >
                  📞 Call
                </a>
              </div>
            </Card>

            <Card padding="md" className="bg-slate-50 border-slate-200 space-y-2.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Safe Place</p>
                <p className="text-xs text-navy-900 font-semibold mt-0.5">{plan.safePlace}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Warning Signs</p>
                <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">{plan.warningSigns}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Calming Steps</p>
                <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">{plan.calmingSteps}</p>
              </div>
            </Card>

            <div className="flex gap-2">
              <Button type="button" variant="secondary" size="md" className="flex-1" onClick={() => setEditing(true)}>
                ✏️ Edit Safety Plan
              </Button>
              <Button type="button" variant="outline" size="md" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
