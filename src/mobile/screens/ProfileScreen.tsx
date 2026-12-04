"use client";

import React, { useEffect, useState } from "react";
import { Button, Card, Modal } from "../../components/ds";
import { usersService } from "../../services/users";

interface Props {
  userId: string;
  onOpenTrends: () => void;
  onOpenNotifications?: () => void;
  onLogout: () => void;
}

const LANGUAGES = ["English", "Hindi", "Tamil", "Kannada", "Bengali", "Telugu", "Marathi"];

export default function ProfileScreen({ userId, onOpenTrends, onOpenNotifications, onLogout }: Props) {
  const [user, setUser] = useState<{
    name: string;
    phone: string;
    language: string;
    consent_given?: boolean;
    consent_date?: string | null;
  }>({
    name: "Priya Sharma",
    phone: "+91 98765 43210",
    language: "English",
  });
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [showLangModal, setShowLangModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLang = window.localStorage.getItem("mindsafe_language");
      if (savedLang) setSelectedLanguage(savedLang);
    }

    usersService
      .getUser(userId)
      .then((u) => {
        if (!u) return;
        setUser({
          name: u.name || "Priya Sharma",
          phone: u.phone || "+91 98765 43210",
          language: u.language || "English",
          consent_given: u.consent_given,
          consent_date: u.consent_date,
        });
        if (u.language && typeof window !== "undefined" && !window.localStorage.getItem("mindsafe_language")) {
          setSelectedLanguage(u.language);
        }
      })
      .catch(() => {
        // Keep demo profile values when offline
      });
  }, [userId]);

  const handleSelectLanguage = (lang: string) => {
    setSelectedLanguage(lang);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("mindsafe_language", lang);
    }
    setShowLangModal(false);
  };

  const firstName = user.name.split(" ")[0] || "User";

  return (
    <div className="flex flex-col gap-6 px-5 pt-6 pb-8">
      <div>
        <h1 className="text-2xl font-bold font-display text-navy-900">My Profile</h1>
      </div>

      <Card padding="lg" className="bg-gradient-to-br from-navy-900 to-navy-800 border-0 text-white flex items-center gap-4">
        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold font-display">
          {firstName[0]}
        </div>
        <div>
          <p className="text-xl font-bold font-display mb-0.5">{firstName}</p>
          <p className="text-sm text-navy-200 mb-1">{user.phone}</p>
          <span className="inline-block px-2.5 py-1 bg-white/10 rounded-full text-xs font-semibold">
            Case: MH-2026-0041
          </span>
        </div>
      </Card>

      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-2">My Journey</p>
        <button onClick={onOpenTrends} className="w-full text-left">
          <Card padding="md" hoverable className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-xl">📈</div>
              <p className="text-base font-bold text-navy-900 font-display">Mental Health Trends</p>
            </div>
            <span className="text-slate-400 text-lg">→</span>
          </Card>
        </button>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-2">Settings</p>

        <Card padding="md" className="space-y-1">
          <button
            type="button"
            onClick={() => setShowLangModal(true)}
            className="w-full flex items-center justify-between py-2 active:opacity-70 transition-opacity"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">🌐</span>
              <p className="text-sm font-semibold text-slate-700">App Language</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">{selectedLanguage}</span>
              <span className="text-slate-300">→</span>
            </div>
          </button>
          <div className="h-px bg-slate-100 my-1" />
          <button
            type="button"
            onClick={() => onOpenNotifications?.()}
            className="w-full flex items-center justify-between py-2 active:opacity-70 transition-opacity"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">🔔</span>
              <p className="text-sm font-semibold text-slate-700">Notifications</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">On</span>
              <span className="text-slate-300">→</span>
            </div>
          </button>
          <div className="h-px bg-slate-100 my-1" />
          <button
            type="button"
            onClick={() => setShowPrivacyModal(true)}
            className="w-full flex items-center justify-between py-2 active:opacity-70 transition-opacity"
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">🔐</span>
              <p className="text-sm font-semibold text-slate-700">Privacy &amp; Data</p>
            </div>
            <span className="text-slate-300">→</span>
          </button>
        </Card>
      </div>

      <button
        onClick={onLogout}
        className="mt-4 text-center text-sm font-bold text-critical-600 p-3 active:bg-critical-50 rounded-xl transition-colors"
      >
        Log Out
      </button>

      <p className="text-center text-xs text-slate-400 mt-4">
        MindSafe App v2.0<br />Govt. of India
      </p>

      {/* Language Picker Modal */}
      <Modal open={showLangModal} onClose={() => setShowLangModal(false)} title="🌐 Choose App Language" maxWidth="max-w-sm">
        <div className="space-y-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => handleSelectLanguage(lang)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm font-semibold transition-smooth ${
                selectedLanguage === lang
                  ? "border-navy-600 bg-navy-50 text-navy-900"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>{lang}</span>
              {selectedLanguage === lang && <span className="text-safe-600 font-bold">✓</span>}
            </button>
          ))}
        </div>
      </Modal>

      {/* Privacy & Data Modal */}
      <Modal open={showPrivacyModal} onClose={() => setShowPrivacyModal(false)} title="🔐 Privacy &amp; Data Controls" maxWidth="max-w-sm">
        <div className="space-y-3">
          <Card padding="md" className="bg-safe-50 border-safe-200">
            <p className="text-xs font-bold uppercase tracking-wider text-safe-700">Consent Status</p>
            <p className="text-sm font-bold text-navy-900 mt-1">
              {user.consent_given !== false ? "✅ Explicit Consent Active" : "Pending Consent"}
            </p>
            {user.consent_date && (
              <p className="text-xs text-slate-600 mt-0.5">
                Recorded on {new Date(user.consent_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
              </p>
            )}
          </Card>
          <p className="text-xs text-slate-600 leading-relaxed">
            Raw voice check-in audio is discarded after processing and never persisted. Your check-in summaries are visible only to your assigned counsellor.
          </p>
          <Button variant="primary" fullWidth onClick={() => setShowPrivacyModal(false)}>
            Got It
          </Button>
        </div>
      </Modal>
    </div>
  );
}
