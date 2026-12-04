"use client";

import React, { useState } from "react";
import {
  Home,
  ClipboardCheck,
  HeartHandshake,
  User,
  Bell,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import WelcomeScreen from "./screens/WelcomeScreen";
import LanguageScreen from "./screens/LanguageScreen";
import OTPLoginScreen from "./screens/OTPLoginScreen";
import ConsentScreen from "./screens/ConsentScreen";
import HomeScreen from "./screens/HomeScreen";
import CheckInMenuScreen from "./screens/CheckInMenuScreen";
import VoiceCheckIn from "./screens/VoiceCheckIn";
import QuestionnaireScreen from "./screens/QuestionnaireScreen";
import TrendsScreen from "./screens/TrendsScreen";
import SupportScreen from "./screens/SupportScreen";
import ProfileScreen from "./screens/ProfileScreen";
import NotificationsScreen from "./screens/NotificationsScreen";

type Tab = "home" | "checkin" | "support" | "profile";
type OverlayScreen = "voice" | "questionnaire" | "trends" | "notifications" | null;

const tabs = [
  { id: "home" as Tab, label: "Home", Icon: Home },
  { id: "checkin" as Tab, label: "Check-in", Icon: ClipboardCheck },
  { id: "support" as Tab, label: "Support", Icon: HeartHandshake },
  { id: "profile" as Tab, label: "Profile", Icon: User },
];

interface MobileShellProps {
  onQuickExit?: () => void;
}

export default function MobileShell({ onQuickExit }: MobileShellProps = {}) {
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [tab, setTab] = useState<Tab>("home");
  const [overlay, setOverlay] = useState<OverlayScreen>(null);
  const [userId] = useState<string>("11111111-1111-1111-1111-111111111111");
  const [unreadCount, setUnreadCount] = useState<number>(1);

  // ─── Onboarding Flow ──────────────────────────────────────────────────────────

  if (onboardingStep === 0) return <WelcomeScreen onNext={() => setOnboardingStep(1)} />;
  if (onboardingStep === 1) return <LanguageScreen onNext={() => setOnboardingStep(2)} />;
  if (onboardingStep === 2) return <OTPLoginScreen onNext={() => setOnboardingStep(3)} />;
  if (onboardingStep === 3) return <ConsentScreen userId={userId} onNext={() => setOnboardingStep(4)} />;

  // ─── Main App Flow ────────────────────────────────────────────────────────────

  const closeOverlay = () => setOverlay(null);

  return (
    <div className="relative flex flex-col" style={{ height: "100%", maxHeight: "100%" }}>
      {/* Top Status bar */}
      {overlay !== "voice" && overlay !== "questionnaire" && (
        <>
          <div className="bg-navy-950 px-4 pt-3 pb-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 bg-gradient-to-br from-navy-500 to-navy-700 rounded-lg flex items-center justify-center ring-1 ring-white/20">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white text-sm font-bold font-display leading-none">MindSafe</p>
                <p className="text-slate-300 text-[10px] uppercase tracking-wider mt-0.5">
                  Victim Support
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {onQuickExit && (
                <button
                  onClick={onQuickExit}
                  title="Quick Exit to neutral view"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-critical-600 text-[10px] font-bold text-white uppercase tracking-wider transition-smooth cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  Quick Exit
                </button>
              )}
              <button
                onClick={() => setOverlay("notifications")}
                aria-label="Notifications"
                className="relative w-8 h-8 flex items-center justify-center text-white bg-white/10 hover:bg-white/20 rounded-full transition-smooth cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 bg-critical-500 rounded-full border-2 border-navy-950" />
                )}
              </button>
            </div>
          </div>

          {/* Subtle security banner */}
          <div className="bg-safe-50 border-b border-safe-200/70 px-4 py-1.5 flex items-center gap-2 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-safe-500 animate-pulse" />
            <span className="text-[10px] font-bold text-safe-700 uppercase tracking-widest">
              Private Encrypted Session
            </span>
          </div>
        </>
      )}

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto bg-surface" style={{ minHeight: 0 }}>
        {overlay === "voice" ? (
          <VoiceCheckIn
            userId={userId}
            onComplete={closeOverlay}
            onBack={closeOverlay}
            onOpenSupport={() => {
              closeOverlay();
              setTab("support");
            }}
          />
        ) : overlay === "questionnaire" ? (
          <QuestionnaireScreen
            userId={userId}
            onComplete={closeOverlay}
            onBack={closeOverlay}
            onOpenSupport={() => {
              closeOverlay();
              setTab("support");
            }}
          />
        ) : overlay === "trends" ? (
          <TrendsScreen userId={userId} onBack={closeOverlay} />
        ) : overlay === "notifications" ? (
          <NotificationsScreen userId={userId} onBack={closeOverlay} onUnreadChange={setUnreadCount} />
        ) : tab === "home" ? (
          <HomeScreen
            userId={userId}
            onStartCheckIn={() => setOverlay("questionnaire")}
            onStartVoice={() => setOverlay("voice")}
            onOpenSupport={() => setTab("support")}
          />
        ) : tab === "checkin" ? (
          <CheckInMenuScreen
            onStartText={() => setOverlay("questionnaire")}
            onStartVoice={() => setOverlay("voice")}
          />
        ) : tab === "support" ? (
          <SupportScreen />
        ) : (
          <ProfileScreen
            userId={userId}
            onOpenTrends={() => setOverlay("trends")}
            onOpenNotifications={() => setOverlay("notifications")}
            onLogout={() => setOnboardingStep(0)}
          />
        )}
      </div>

      {/* Bottom nav */}
      {!overlay && (
        <div className="shrink-0 bg-white border-t border-slate-200/80 safe-area-inset-bottom">
          <div className="flex">
            {tabs.map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`relative flex-1 flex flex-col items-center py-2.5 gap-1 transition-smooth cursor-pointer ${
                    active ? "text-navy-700" : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {active && (
                    <span className="w-8 h-0.5 bg-navy-700 rounded-full absolute top-0 left-1/2 -translate-x-1/2" />
                  )}
                  <Icon className={`w-5 h-5 ${active ? "stroke-[2.25]" : "stroke-[1.75]"}`} />
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      active ? "text-navy-800" : "text-slate-500"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
