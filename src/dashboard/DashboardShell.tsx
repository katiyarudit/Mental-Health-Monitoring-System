"use client";

import React, { useState, useEffect, useCallback } from "react";
import OverviewPage from "./pages/OverviewPage";
import CasesPage from "./pages/CasesPage";
import CaseDetailPage from "./pages/CaseDetailPage";
import AlertsPage from "./pages/AlertsPage";
import CounsellorLoginScreen from "./pages/CounsellorLoginScreen";
import GlobalSearchModal from "./components/GlobalSearchModal";
import { alerts as sampleAlerts } from "../data/sampleData";
import { authService } from "../services/auth";
import { getAlerts } from "../services/counsellor";

type Page = "overview" | "cases" | "alerts" | "case-detail";

const navItems = [
  { id: "overview" as Page, label: "Overview", emoji: "📊" },
  { id: "cases" as Page, label: "All Cases", emoji: "👥" },
  { id: "alerts" as Page, label: "Alerts", emoji: "🔔" },
];

export default function DashboardShell() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [counsellor, setCounsellor] = useState<any>(null);
  const [page, setPage] = useState<Page>("overview");
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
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

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? window.localStorage.getItem("mindsafe_token") : null;
    if (!token) {
      setCheckingAuth(false);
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
  };

  const goToCase = (id: string) => {
    setSelectedCaseId(id);
    setPage("case-detail");
  };

  const goToAlerts = () => setPage("alerts");

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (checkingAuth) {
    return (
      <div className="flex h-full items-center justify-center bg-surface">
        <p className="text-sm font-semibold text-slate-500">Restoring MindSafe session...</p>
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

  return (
    <div className="flex h-full bg-surface overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-56" : "w-16"
        } shrink-0 bg-navy-950 flex flex-col transition-all duration-300 overflow-hidden`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-navy-800">
          <div className="w-8 h-8 bg-navy-600 rounded-xl flex items-center justify-center shrink-0">
            <span className="text-white text-sm font-bold font-display">M</span>
          </div>
          {sidebarOpen && (
            <div>
              <p className="text-white text-sm font-bold font-display leading-none">MindSafe</p>
              <p className="text-xs mt-0.5" style={{ color: "#AAB8D3" }}>
                Counsellor Portal
              </p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive =
              page === item.id || (page === "case-detail" && item.id === "cases");
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold font-display transition-smooth relative ${
                  isActive
                    ? "bg-navy-700 text-white"
                    : "hover:bg-navy-800 hover:text-white"
                }`}
                style={!isActive ? { color: "#D6DEEF" } : undefined}
              >
                <span className="text-base shrink-0">{item.emoji}</span>
                {sidebarOpen && <span>{item.label}</span>}
                {item.id === "alerts" && unreadAlerts > 0 && (
                  <span
                    className={`${
                      sidebarOpen ? "ml-auto" : "absolute top-1 right-1"
                    } bg-critical-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center`}
                  >
                    {unreadAlerts}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-navy-800 px-2 py-3 space-y-1">
          {sidebarOpen && counsellor && (
            <div className="px-3 py-2 mb-1">
              <p className="text-xs" style={{ color: "#AAB8D3" }}>
                Signed in as
              </p>
              <p className="text-xs font-semibold text-white font-display truncate">
                {counsellor.name}
              </p>
              <p className="text-[10px] truncate" style={{ color: "#AAB8D3" }}>
                {counsellor.email}
              </p>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-critical-700/40 text-rose-200 hover:text-white text-xs font-semibold transition-smooth"
          >
            <span className="text-sm shrink-0">🚪</span>
            {sidebarOpen && <span>Sign Out</span>}
          </button>
          <button
            onClick={() => setSidebarOpen((p) => !p)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-navy-800 hover:text-white text-sm transition-smooth"
            style={{ color: "#D6DEEF" }}
          >
            <span className="text-base shrink-0">{sidebarOpen ? "◀" : "▶"}</span>
            {sidebarOpen && <span className="text-xs font-semibold">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-100 px-6 py-3 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-2 h-2 rounded-full bg-safe-500 shrink-0" />
            <span className="text-xs text-slate-600 font-semibold whitespace-nowrap">
              System Active
            </span>
            <span className="text-slate-200 mx-1 hidden sm:inline">|</span>
            <span className="text-[11px] font-bold text-safe-700 bg-safe-50 border border-safe-200 px-2.5 py-0.5 rounded-full whitespace-nowrap hidden md:inline">
              MongoDB Atlas Connected
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-medium px-3 py-1.5 rounded-xl transition-smooth"
            >
              <span>🔍</span>
              <span className="hidden sm:inline">Search cases, notes, alerts...</span>
              <kbd className="text-[10px] font-mono-data bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500">
                ⌘K
              </kbd>
            </button>
            <span className="text-xs text-slate-400 hidden lg:inline">{todayFormatted}</span>
            <div className="hidden xl:flex items-center gap-1.5 bg-navy-50 border border-navy-100 text-navy-700 text-xs font-semibold px-3 py-1.5 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-navy-600" />
              Govt. of India · MoWCD
            </div>
            <button
              onClick={goToAlerts}
              title="View Alerts"
              className="relative w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-smooth"
            >
              <span className="text-base">🔔</span>
              {unreadAlerts > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-critical-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadAlerts}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">{currentPage}</main>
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
