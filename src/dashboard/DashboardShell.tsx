"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  LayoutDashboard,
  Users,
  Bell,
  LogOut,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Database,
  Menu,
  X,
} from "lucide-react";
import OverviewPage from "./pages/OverviewPage";
import CasesPage from "./pages/CasesPage";
import CaseDetailPage from "./pages/CaseDetailPage";
import AlertsPage from "./pages/AlertsPage";
import CounsellorLoginScreen from "./pages/CounsellorLoginScreen";
import GlobalSearchModal from "./components/GlobalSearchModal";
import { Avatar } from "../components/ds";
import { alerts as sampleAlerts } from "../data/sampleData";
import { authService } from "../services/auth";
import { getAlerts } from "../services/counsellor";

type Page = "overview" | "cases" | "alerts" | "case-detail";

const navItems = [
  { id: "overview" as Page, label: "Overview", Icon: LayoutDashboard },
  { id: "cases" as Page, label: "All Cases", Icon: Users },
  { id: "alerts" as Page, label: "Alerts", Icon: Bell },
];

interface DashboardShellProps {
  onSignOut?: () => void;
  onSessionInvalid?: () => void;
}

export default function DashboardShell({
  onSignOut,
  onSessionInvalid,
}: DashboardShellProps = {}) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [counsellor, setCounsellor] = useState<any>(null);
  const [page, setPage] = useState<Page>("overview");
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState<number>(
    sampleAlerts.filter((a) => !a.isRead && !a.isResolved).length
  );

  const refreshUnreadAlerts = useCallback(() => {
    getAlerts()
      .then((list) => {
        if (Array.isArray(list)) {
          setUnreadAlerts(list.filter((a) => !a.is_read && !a.is_resolved).length);
        }
      })
      .catch(() => {
        // Keep fallback count when offline
      });
  }, []);

  const onSessionInvalidRef = useRef(onSessionInvalid);
  useEffect(() => {
    onSessionInvalidRef.current = onSessionInvalid;
  }, [onSessionInvalid]);

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? window.localStorage.getItem("mindsafe_token") : null;
    if (!token) {
      setCheckingAuth(false);
      onSessionInvalidRef.current?.();
      return;
    }
    authService
      .getMe()
      .then((me) => {
        setCounsellor(me);
        setIsAuthenticated(true);
      })
      .catch(() => {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem("mindsafe_token");
        }
        setIsAuthenticated(false);
        onSessionInvalidRef.current?.();
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    authService.getMe().then(setCounsellor).catch(console.error);
    refreshUnreadAlerts();
  }, [isAuthenticated, refreshUnreadAlerts]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAuthenticated]);

  const handleSignOut = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("mindsafe_token");
    }
    setCounsellor(null);
    setIsAuthenticated(false);
    setPage("overview");
    onSignOut?.();
  };

  const goToCase = (id: string) => {
    setSelectedCaseId(id);
    setPage("case-detail");
    setMobileNavOpen(false);
  };

  const goToAlerts = () => {
    setPage("alerts");
    setMobileNavOpen(false);
  };

  const handleNavClick = (id: Page) => {
    setPage(id);
    setMobileNavOpen(false);
  };

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (checkingAuth) {
    return (
      <div className="flex h-full items-center justify-center bg-surface p-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl px-6 py-5 shadow-sm flex items-center gap-3.5">
          <div className="w-5 h-5 rounded-full border-2 border-navy-600 border-r-transparent animate-spin" />
          <div>
            <p className="text-sm font-bold font-display text-navy-950">Restoring MindSafe Session</p>
            <p className="text-xs text-slate-500">Verifying counsellor credentials...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <CounsellorLoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  const currentPage =
    page === "case-detail" && selectedCaseId ? (
      <CaseDetailPage caseId={selectedCaseId} onBack={() => setPage("cases")} />
    ) : page === "cases" ? (
      <CasesPage onSelectCase={goToCase} />
    ) : page === "alerts" ? (
      <AlertsPage onSelectCase={goToCase} onAlertsChanged={refreshUnreadAlerts} />
    ) : (
      <OverviewPage
        onSelectCase={goToCase}
        onGoAlerts={goToAlerts}
        onViewAllCases={() => setPage("cases")}
      />
    );

  const sidebarContent = (isCompact: boolean) => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-white/10">
        <div className="w-8 h-8 bg-gradient-to-br from-navy-500 to-navy-700 rounded-xl flex items-center justify-center shrink-0 ring-1 ring-white/20">
          <ShieldCheck className="w-4 h-4 text-white" />
        </div>
        {!isCompact && (
          <div className="min-w-0">
            <p className="text-white text-sm font-bold font-display leading-none">MindSafe</p>
            <p className="text-[11px] text-slate-300 mt-0.5 truncate">Counsellor Portal</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-4 space-y-1">
        {navItems.map(({ id, label, Icon }) => {
          const isActive = page === id || (page === "case-detail" && id === "cases");
          return (
            <button
              key={id}
              onClick={() => handleNavClick(id)}
              title={isCompact ? label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold font-display transition-smooth relative cursor-pointer ${
                isActive
                  ? "bg-white/12 text-white shadow-xs ring-1 ring-white/15"
                  : "text-slate-300 hover:bg-white/8 hover:text-white"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-blue-400" />
              )}
              <Icon className="w-4 h-4 shrink-0" />
              {!isCompact && <span>{label}</span>}
              {id === "alerts" && unreadAlerts > 0 && (
                <span
                  className={`${
                    !isCompact ? "ml-auto" : "absolute top-1 right-1"
                  } bg-critical-600 text-white text-[11px] font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center tabular-nums`}
                >
                  {unreadAlerts}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-white/10 px-2.5 py-3 space-y-1.5">
        {!isCompact && counsellor && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 mb-1 rounded-xl bg-white/5 border border-white/10">
            <Avatar name={counsellor.name || "Dr. Meera Iyer"} size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white font-display truncate">
                {counsellor.name}
              </p>
              <p className="text-[10px] text-slate-300 truncate">{counsellor.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleSignOut}
          title={isCompact ? "Sign Out" : undefined}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-critical-600/30 text-rose-200 hover:text-white text-xs font-semibold transition-smooth cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCompact && <span>Sign Out</span>}
        </button>
        <button
          onClick={() => setSidebarOpen((p) => !p)}
          title={isCompact ? "Expand Sidebar" : "Collapse Sidebar"}
          className="hidden md:flex w-full items-center gap-3 px-3 py-2 rounded-xl text-slate-300 hover:bg-white/8 hover:text-white text-xs font-semibold transition-smooth cursor-pointer"
        >
          {isCompact ? (
            <PanelLeftOpen className="w-4 h-4 shrink-0" />
          ) : (
            <PanelLeftClose className="w-4 h-4 shrink-0" />
          )}
          {!isCompact && <span>Collapse</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-full bg-surface overflow-hidden relative">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex ${
          sidebarOpen ? "w-60" : "w-16"
        } shrink-0 bg-navy-950 flex-col transition-all duration-300 overflow-hidden`}
      >
        {sidebarContent(!sidebarOpen)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden flex"
          onClick={() => setMobileNavOpen(false)}
        >
          <div className="absolute inset-0 bg-navy-950/50 backdrop-blur-xs" />
          <aside
            className="relative w-64 max-w-[80vw] bg-navy-950 flex flex-col h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-3.5 right-3 w-7 h-7 rounded-lg bg-white/10 text-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-safe-500 animate-pulse shrink-0" />
              <span className="text-xs text-slate-700 font-semibold whitespace-nowrap">
                System Active
              </span>
            </div>
            <span className="text-slate-200 hidden sm:inline">|</span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-semibold text-safe-700 bg-safe-50 border border-safe-200 px-2.5 py-0.5 rounded-full whitespace-nowrap">
              <Database className="w-3 h-3" />
              MongoDB Atlas Connected
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-medium px-3 py-1.5 rounded-xl transition-smooth cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Search cases, notes, alerts...</span>
              <kbd className="text-[10px] font-mono-data bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500 shadow-2xs">
                ⌘K
              </kbd>
            </button>
            <span className="text-xs text-slate-500 hidden lg:inline font-medium">
              {todayFormatted}
            </span>
            <div className="hidden xl:flex items-center gap-1.5 bg-navy-50 border border-navy-100 text-navy-800 text-xs font-semibold px-3 py-1.5 rounded-xl">
              <span className="w-1.5 h-1.5 rounded-full bg-navy-600" />
              Govt. of India · MoWCD
            </div>
            <button
              onClick={goToAlerts}
              title="View Alerts"
              aria-label={`View Alerts (${unreadAlerts} unread)`}
              className="relative w-9 h-9 rounded-xl border border-slate-200/80 hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-smooth cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadAlerts > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-critical-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums"
                >
                  {unreadAlerts}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{currentPage}</main>
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectCase={goToCase}
        onGoAlerts={goToAlerts}
      />
    </div>
  );
}
