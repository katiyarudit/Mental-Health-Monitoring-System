"use client";

import React, { useEffect, useState } from "react";
import {
  Home,
  ClipboardCheck,
  HeartHandshake,
  User,
  Bell,
  ShieldCheck,
  LogOut,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import WelcomeScreen from "./screens/WelcomeScreen";
import LanguageScreen from "./screens/LanguageScreen";
import EmailLoginScreen from "./screens/EmailLoginScreen";
import ConsentScreen from "./screens/ConsentScreen";
import HomeScreen from "./screens/HomeScreen";
import CheckInMenuScreen from "./screens/CheckInMenuScreen";
import ActivitiesScreen from "./screens/ActivitiesScreen";
import VoiceCheckIn from "./screens/VoiceCheckIn";
import QuestionnaireScreen from "./screens/QuestionnaireScreen";
import TrendsScreen from "./screens/TrendsScreen";
import SupportScreen from "./screens/SupportScreen";
import ProfileScreen from "./screens/ProfileScreen";
import NotificationsScreen from "./screens/NotificationsScreen";
import OnboardingQuestionnaire from "./screens/OnboardingQuestionnaire";
import type { CitizenAuthUser } from "../services/users";
import { setTaskDone } from "../lib/carePlan";

type Tab = "home" | "checkin" | "wellness" | "support" | "profile";
type OverlayScreen = "voice" | "questionnaire" | "trends" | "notifications" | "personalise" | null;

const bottomTabs = [
  { id: "home" as Tab, label: "Home", Icon: Home },
  { id: "checkin" as Tab, label: "Check-in", Icon: ClipboardCheck },
  { id: "wellness" as Tab, label: "Wellness", Icon: Sparkles },
  { id: "support" as Tab, label: "Support", Icon: HeartHandshake },
  { id: "profile" as Tab, label: "Profile", Icon: User },
];

interface MobileShellProps {
  initialUser?: CitizenAuthUser | null;
  onQuickExit?: () => void;
  onSignOut?: () => void;
}

export default function MobileShell({
  initialUser,
  onQuickExit,
  onSignOut,
}: MobileShellProps = {}) {
  const [onboardingStep, setOnboardingStep] = useState(initialUser ? 4 : 0);
  const [tab, setTab] = useState<Tab>("home");
  const [overlay, setOverlay] = useState<OverlayScreen>(null);
  const [userId, setUserId] = useState<string>(
    initialUser?.id || "11111111-1111-1111-1111-111111111111"
  );
  const [userEmail, setUserEmail] = useState<string>(
    initialUser?.email || "priya.sharma@mindsafe.org"
  );
  const [userName, setUserName] = useState<string>(initialUser?.name || "Priya Sharma");
  const [unreadCount, setUnreadCount] = useState<number>(1);
  const [user, setUser] = useState<CitizenAuthUser | null>(initialUser ?? null);

  const updateUser = (next: CitizenAuthUser) => {
    setUser(next);
    if (next.name) setUserName(next.name);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("mindsafe_citizen_user", JSON.stringify(next));
    }
  };

  useEffect(() => {
    if (initialUser?.id) {
      setUserId(initialUser.id);
      if (initialUser.email) setUserEmail(initialUser.email);
      if (initialUser.name) setUserName(initialUser.name);
      setUser(initialUser);
      setOnboardingStep(4);
      return;
    }
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem("mindsafe_citizen_user");
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as CitizenAuthUser;
      if (saved?.id) {
        setUserId(saved.id);
        if (saved.email) setUserEmail(saved.email);
        if (saved.name) setUserName(saved.name);
        setUser(saved);
        if (saved.consent_given) {
          setOnboardingStep(4);
        }
      }
    } catch {
      window.localStorage.removeItem("mindsafe_citizen_user");
    }
  }, [initialUser]);

  const handleAuthSuccess = (authUser: CitizenAuthUser) => {
    setUserId(authUser.id);
    setUserEmail(authUser.email || "");
    setUserName(authUser.name || "Member");
    setUser(authUser);
    if (authUser.language && typeof window !== "undefined") {
      window.localStorage.setItem("mindsafe_language", authUser.language);
    }
    if (authUser.consent_given) {
      setOnboardingStep(4);
    } else {
      setOnboardingStep(3);
    }
  };

  // ─── Onboarding Flow (Full-screen on mobile, clean centered card on tablet/desktop) ─
  if (onboardingStep < 4) {
    const onboardingContent =
      onboardingStep === 0 ? (
        <WelcomeScreen onNext={() => setOnboardingStep(1)} />
      ) : onboardingStep === 1 ? (
        <LanguageScreen onNext={() => setOnboardingStep(2)} />
      ) : onboardingStep === 2 ? (
        <EmailLoginScreen onSuccess={handleAuthSuccess} />
      ) : (
        <ConsentScreen userId={userId} onNext={() => setOnboardingStep(4)} />
      );

    return (
      <div className="h-full w-full overflow-y-auto bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-100 flex flex-col items-center justify-start sm:justify-center sm:p-6">
        <div className="w-full flex-1 sm:flex-initial sm:h-auto sm:min-h-[600px] sm:max-h-[84vh] sm:max-w-md bg-white sm:rounded-3xl sm:border sm:border-slate-200/80 sm:shadow-xl sm:shadow-navy-900/10 overflow-y-auto flex flex-col">
          {onboardingContent}
        </div>
      </div>
    );
  }

  // ─── First-time personalisation (new accounts only) ───────────────────────────
  if (user && user.onboarding_completed === false) {
    return <OnboardingQuestionnaire user={user} onDone={updateUser} />;
  }

  // ─── Responsive Citizen Web + Mobile App Shell ────────────────────────────────
  const closeOverlay = () => setOverlay(null);
  const completeCheckIn = () => {
    setTaskDone(userId, "checkin", true);
    setOverlay(null);
  };

  const selectTab = (nextTab: Tab) => {
    setOverlay(null);
    setTab(nextTab);
  };

  const renderPage = () => {
    if (overlay === "voice") {
      return (
        <VoiceCheckIn
          userId={userId}
          onComplete={completeCheckIn}
          onBack={closeOverlay}
          onOpenSupport={() => {
            closeOverlay();
            setTab("support");
          }}
        />
      );
    }
    if (overlay === "questionnaire") {
      return (
        <QuestionnaireScreen
          userId={userId}
          onComplete={completeCheckIn}
          onBack={closeOverlay}
          onOpenSupport={() => {
            closeOverlay();
            setTab("support");
          }}
        />
      );
    }
    if (overlay === "trends") {
      return <TrendsScreen userId={userId} onBack={closeOverlay} />;
    }
    if (overlay === "personalise" && user) {
      return (
        <OnboardingQuestionnaire
          user={user}
          editing
          onCancel={closeOverlay}
          onDone={(next) => {
            updateUser(next);
            closeOverlay();
          }}
        />
      );
    }
    if (overlay === "notifications") {
      return (
        <NotificationsScreen
          userId={userId}
          onBack={closeOverlay}
          onUnreadChange={setUnreadCount}
        />
      );
    }
    if (tab === "home") {
      return (
        <HomeScreen
          userId={userId}
          onStartCheckIn={() => setOverlay("questionnaire")}
          onStartVoice={() => setOverlay("voice")}
          onOpenSupport={() => setTab("support")}
          onOpenWellness={() => setTab("wellness")}
          profile={user?.profile ?? null}
          nickname={user?.profile?.nickname}
        />
      );
    }
    if (tab === "checkin") {
      return (
        <CheckInMenuScreen
          onStartText={() => setOverlay("questionnaire")}
          onStartVoice={() => setOverlay("voice")}
          userId={userId}
          profile={user?.profile ?? null}
        />
      );
    }
    if (tab === "wellness") {
      return (
        <ActivitiesScreen
          onStartCheckIn={() => setOverlay("questionnaire")}
          userId={userId}
          profile={user?.profile ?? null}
          onOpenSupport={() => setTab("support")}
        />
      );
    }
    if (tab === "support") {
      return <SupportScreen profile={user?.profile ?? null} />;
    }
    return (
      <ProfileScreen
        userId={userId}
        userEmail={userEmail}
        onOpenTrends={() => setOverlay("trends")}
        onOpenNotifications={() => setOverlay("notifications")}
        user={user}
        onPersonalise={() => setOverlay("personalise")}
        onLogout={() => {
          setOverlay(null);
          setTab("home");
          if (onSignOut) {
            onSignOut();
          } else {
            setOnboardingStep(0);
          }
        }}
      />
    );
  };

  const isFocusedCheckIn = overlay === "voice" || overlay === "questionnaire" || overlay === "personalise";

  return (
    <div className="relative flex h-full w-full bg-surface overflow-hidden">
      {/* Desktop / Tablet Sidebar (md+) */}
      <aside className="hidden md:flex w-60 shrink-0 bg-navy-950 flex-col">
        <div className="flex items-center gap-3 px-4 py-4 border-b border-white/10">
          <div className="w-8 h-8 bg-gradient-to-br from-navy-500 to-navy-700 rounded-xl flex items-center justify-center ring-1 ring-white/20 shrink-0">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-bold font-display leading-none">MindSafe</p>
            <p className="text-[11px] text-slate-300 mt-0.5 truncate">Citizen Support</p>
          </div>
        </div>

        <nav className="flex-1 px-2.5 py-4 space-y-1">
          {bottomTabs.map(({ id, label, Icon }) => {
            const active = !overlay && tab === id;
            return (
              <button
                key={id}
                onClick={() => selectTab(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold font-display transition-smooth relative cursor-pointer ${
                  active
                    ? "bg-white/12 text-white ring-1 ring-white/15"
                    : "text-slate-300 hover:bg-white/8 hover:text-white"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-navy-400" />
                )}
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}

          <button
            onClick={() => setOverlay("trends")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold font-display transition-smooth relative cursor-pointer ${
              overlay === "trends"
                ? "bg-white/12 text-white ring-1 ring-white/15"
                : "text-slate-300 hover:bg-white/8 hover:text-white"
            }`}
          >
            {overlay === "trends" && (
              <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-navy-400" />
            )}
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>My Progress</span>
          </button>

          <button
            onClick={() => setOverlay("notifications")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold font-display transition-smooth relative cursor-pointer ${
              overlay === "notifications"
                ? "bg-white/12 text-white ring-1 ring-white/15"
                : "text-slate-300 hover:bg-white/8 hover:text-white"
            }`}
          >
            {overlay === "notifications" && (
              <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-navy-400" />
            )}
            <Bell className="w-4 h-4 shrink-0" />
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="ml-auto bg-critical-600 text-white text-[11px] font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
        </nav>

        <div className="border-t border-white/10 px-2.5 py-3 space-y-2">
          <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10">
            <p className="text-xs font-semibold text-white font-display truncate">{userName}</p>
            <p className="text-[11px] text-slate-300 truncate">{userEmail}</p>
          </div>
          {onQuickExit && (
            <button
              onClick={onQuickExit}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-critical-600/25 hover:bg-critical-600 text-rose-100 hover:text-white text-xs font-bold transition-smooth cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Quick Exit
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Top Status Bar (< md, hidden during focused check-in) */}
        {!isFocusedCheckIn && (
          <div className="md:hidden shrink-0">
            <div className="bg-navy-950 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-gradient-to-br from-navy-500 to-navy-700 rounded-lg flex items-center justify-center ring-1 ring-white/20">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-white text-sm font-bold font-display leading-none">MindSafe</p>
                  <p className="text-slate-300 text-[10px] uppercase tracking-wider mt-0.5">
                    Confidential Care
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
                  aria-label={`Notifications (${unreadCount} unread)`}
                  className="relative w-8 h-8 flex items-center justify-center text-white bg-white/10 hover:bg-white/20 rounded-full transition-smooth cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0.5 right-0.5 w-2.5 h-2.5 bg-critical-500 rounded-full border-2 border-navy-950"
                    />
                  )}
                </button>
              </div>
            </div>

            <div className="bg-safe-50 border-b border-safe-200/70 px-4 py-1.5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-safe-500 animate-pulse" />
              <span className="text-[10px] font-bold text-safe-700 uppercase tracking-widest">
                Private Encrypted Session
              </span>
            </div>
          </div>
        )}

        {/* Desktop Subtle Top Strip (md+) */}
        <div className="hidden md:flex bg-white border-b border-slate-200/80 px-6 py-2.5 items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-safe-500 animate-pulse" />
            <span className="text-xs font-semibold text-safe-700">
              Private Encrypted Citizen Session
            </span>
          </div>
          <span className="text-xs text-slate-500 font-medium truncate">
            Signed in as <strong className="text-navy-900">{userEmail}</strong>
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto bg-surface">{renderPage()}</div>

        {/* Mobile Bottom Navigation (< md, hidden when overlay active) */}
        {!overlay && (
          <nav
            aria-label="Citizen portal navigation"
            className="md:hidden shrink-0 bg-white border-t border-slate-200/80 shadow-[0_-2px_10px_rgba(15,23,42,0.04)]"
          >
            <div className="flex">
              {bottomTabs.map(({ id, label, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    onClick={() => selectTab(id)}
                    className={`relative flex-1 min-h-[56px] flex flex-col items-center justify-center py-2 gap-1 transition-smooth cursor-pointer ${
                      active ? "text-navy-700" : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {active && (
                      <span className="w-8 h-0.5 bg-navy-700 rounded-full absolute top-0 left-1/2 -translate-x-1/2" />
                    )}
                    <Icon className={`w-5 h-5 ${active ? "stroke-[2.25]" : "stroke-[1.75]"}`} />
                    <span
                      className={`text-[10px] font-bold uppercase tracking-tight sm:tracking-wider ${
                        active ? "text-navy-800" : "text-slate-500"
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
