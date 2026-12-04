"use client";

import React, { useEffect, useState } from "react";
import {
  TrendingUp,
  Globe,
  Bell,
  Lock,
  CheckCircle2,
  ChevronRight,
  LogOut,
  Check,
  Mail,
} from "lucide-react";
import { Button, Card, Modal } from "../../components/ds";
import { usersService } from "../../services/users";

interface Props {
  userId: string;
  userEmail?: string;
  onOpenTrends: () => void;
  onOpenNotifications?: () => void;
  onLogout: () => void;
}

const LANGUAGES = ["English", "Hindi", "Tamil", "Kannada", "Bengali", "Telugu", "Marathi"];

export default function ProfileScreen({
  userId,
  userEmail,
  onOpenTrends,
  onOpenNotifications,
  onLogout,
}: Props) {
  const [user, setUser] = useState<{
    name: string;
    email: string;
    language: string;
    consent_given?: boolean;
    consent_date?: string | null;
  }>({
    name: "Priya Sharma",
    email: userEmail || "priya.sharma@mindsafe.org",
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
          email: u.email || userEmail || "priya.sharma@mindsafe.org",
          language: u.language || "English",
          consent_given: u.consent_given,
          consent_date: u.consent_date,
        });
        if (
          u.language &&
          typeof window !== "undefined" &&
          !window.localStorage.getItem("mindsafe_language")
        ) {
          setSelectedLanguage(u.language);
        }
      })
      .catch(() => {
        // Keep cached profile values when offline
      });
  }, [userId, userEmail]);

  const handleSelectLanguage = (lang: string) => {
    setSelectedLanguage(lang);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("mindsafe_language", lang);
    }
    setShowLangModal(false);
  };

  const handleLogoutClick = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("mindsafe_citizen_user");
      window.localStorage.removeItem("mindsafe_citizen_token");
    }
    onLogout();
  };

  const firstName = user.name.split(" ")[0] || "Member";

  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 pt-5 pb-12 sm:py-7 flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold font-display text-navy-950">My Profile</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your email account, language, and privacy settings</p>
      </div>

      <Card
        padding="lg"
        className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 border-0 text-white flex flex-col sm:flex-row sm:items-center gap-4 shadow-lg shadow-navy-900/15"
      >
        <div className="w-14 h-14 bg-white/15 border border-white/20 rounded-full flex items-center justify-center text-xl font-bold font-display shrink-0">
          {firstName[0]}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xl font-bold font-display mb-0.5 truncate">{user.name}</p>
          <p className="inline-flex items-center gap-1.5 text-sm text-slate-300 mb-2 truncate">
            <Mail className="w-3.5 h-3.5 text-blue-300 shrink-0" />
            <span className="truncate">{user.email}</span>
          </p>
          <div>
            <span className="inline-block px-2.5 py-0.5 bg-white/15 rounded-full text-xs font-mono-data font-semibold">
              Case: MH-2026-0041
            </span>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 ml-1">
            My Journey
          </p>
          <button onClick={onOpenTrends} className="w-full text-left cursor-pointer">
            <Card padding="md" hoverable className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-navy-50 text-navy-700 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-navy-950 font-display">Mental Health Trends</p>
                  <p className="text-xs text-slate-500">View score history &amp; domains</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Card>
          </button>
        </div>

        <div className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 ml-1">
            Account Settings
          </p>

          <Card padding="md" className="space-y-1">
            <button
              type="button"
              onClick={() => setShowLangModal(true)}
              className="w-full flex items-center justify-between py-2.5 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-navy-700" />
                <p className="text-sm font-semibold text-slate-700">App Language</p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-slate-600 font-medium">{selectedLanguage}</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>
            <div className="h-px bg-slate-100" />
            <button
              type="button"
              onClick={() => onOpenNotifications?.()}
              className="w-full flex items-center justify-between py-2.5 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-navy-700" />
                <p className="text-sm font-semibold text-slate-700">Notifications</p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm text-safe-700 font-semibold">On</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </button>
            <div className="h-px bg-slate-100" />
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="w-full flex items-center justify-between py-2.5 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Lock className="w-4 h-4 text-navy-700" />
                <p className="text-sm font-semibold text-slate-700">Privacy &amp; Data</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </Card>
        </div>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-200/70">
        <p className="text-xs text-slate-500">MindSafe App v2.0 · Govt. of India</p>
        <button
          onClick={handleLogoutClick}
          className="inline-flex items-center justify-center gap-2 text-sm font-bold text-critical-600 px-4 py-2.5 hover:bg-critical-50 border border-critical-200/70 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* Language Picker Modal */}
      <Modal
        open={showLangModal}
        onClose={() => setShowLangModal(false)}
        title="Choose App Language"
        maxWidth="max-w-sm"
      >
        <div className="space-y-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => handleSelectLanguage(lang)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm font-semibold transition-smooth cursor-pointer ${
                selectedLanguage === lang
                  ? "border-navy-600 bg-navy-50 text-navy-950"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span>{lang}</span>
              {selectedLanguage === lang && <Check className="w-4 h-4 text-safe-600" />}
            </button>
          ))}
        </div>
      </Modal>

      {/* Privacy & Data Modal */}
      <Modal
        open={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
        title="Privacy & Data Controls"
        maxWidth="max-w-sm"
      >
        <div className="space-y-3">
          <Card padding="md" className="bg-safe-50 border-safe-200">
            <p className="text-xs font-bold uppercase tracking-wider text-safe-700">Consent Status</p>
            <p className="flex items-center gap-1.5 text-sm font-bold text-navy-950 mt-1">
              <CheckCircle2 className="w-4 h-4 text-safe-600 shrink-0" />
              <span>{user.consent_given !== false ? "Explicit Consent Active" : "Pending Consent"}</span>
            </p>
            {user.consent_date && (
              <p className="text-xs text-slate-600 mt-0.5">
                Recorded on{" "}
                {new Date(user.consent_date).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            )}
          </Card>
          <p className="text-xs text-slate-600 leading-relaxed">
            Raw voice check-in audio is discarded after processing and never stored permanently. Your check-in summaries are visible only to your assigned counsellor.
          </p>
          <Button variant="primary" fullWidth onClick={() => setShowPrivacyModal(false)}>
            Got It
          </Button>
        </div>
      </Modal>
    </div>
  );
}
