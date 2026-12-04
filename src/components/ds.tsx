"use client";

import React, { useEffect } from "react";
import {
  X,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import type { RiskLevel } from "../data/sampleData";

// ─── Risk helpers ───────────────────────────────────────────────────────────

export function getRiskConfig(level: RiskLevel | string) {
  switch (level) {
    case "critical":
      return {
        label: "Critical",
        bg: "bg-critical-50",
        border: "border-critical-200",
        text: "text-critical-700",
        dot: "bg-critical-600",
        badge: "bg-critical-50 text-critical-700 ring-1 ring-inset ring-critical-200",
        ring: "ring-critical-200",
        hex: "#C9473A",
      };
    case "high":
      return {
        label: "High Risk",
        bg: "bg-orange-50",
        border: "border-orange-200",
        text: "text-orange-700",
        dot: "bg-orange-500",
        badge: "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200",
        ring: "ring-orange-200",
        hex: "#D9703A",
      };
    case "moderate":
      return {
        label: "Moderate",
        bg: "bg-risk-50",
        border: "border-risk-200",
        text: "text-risk-700",
        dot: "bg-risk-500",
        badge: "bg-risk-50 text-risk-700 ring-1 ring-inset ring-risk-200",
        ring: "ring-risk-200",
        hex: "#C2831B",
      };
    case "stable":
    case "low":
    default:
      return {
        label: "Stable",
        bg: "bg-safe-50",
        border: "border-safe-200",
        text: "text-safe-700",
        dot: "bg-safe-500",
        badge: "bg-safe-50 text-safe-700 ring-1 ring-inset ring-safe-200",
        ring: "ring-safe-200",
        hex: "#378A4A",
      };
  }
}

export function getScoreColor(score: number, dark = false): string {
  if (score >= 80) return dark ? "#EC9A8C" : "#C9473A";
  if (score >= 60) return dark ? "#EBA06B" : "#D9703A";
  if (score >= 40) return dark ? "#EDBD66" : "#C2831B";
  return dark ? "#6CBF7C" : "#378A4A";
}

// ─── RiskBadge ──────────────────────────────────────────────────────────────

interface RiskBadgeProps {
  level: RiskLevel | string;
  size?: "sm" | "md" | "lg";
  showDot?: boolean;
}

export function RiskBadge({ level, size = "md", showDot = true }: RiskBadgeProps) {
  const cfg = getRiskConfig(level);
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
    lg: "text-sm px-3 py-1.5",
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold font-display ${cfg.badge} ${sizeClasses}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} shrink-0`} />}
      {cfg.label}
    </span>
  );
}

// ─── Button ─────────────────────────────────────────────────────────────────

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg" | "xl";
  fullWidth?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  children,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold rounded-2xl cursor-pointer active:scale-[0.98] transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100";

  const variants = {
    primary:
      "bg-navy-700 hover:bg-navy-800 text-white focus-visible:ring-navy-500 shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_6px_16px_-6px_rgba(22,58,52,0.45)] hover:shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_10px_22px_-8px_rgba(22,58,52,0.5)]",
    secondary:
      "bg-navy-50 hover:bg-navy-100 text-navy-900 focus-visible:ring-navy-300 border border-navy-100",
    ghost: "hover:bg-navy-50 text-navy-700 focus-visible:ring-navy-300",
    danger:
      "bg-critical-600 hover:bg-critical-700 text-white focus-visible:ring-critical-400 shadow-sm shadow-critical-600/15",
    outline:
      "border border-slate-200 bg-white hover:bg-slate-50 hover:border-navy-300 text-navy-800 focus-visible:ring-navy-300 shadow-2xs",
  };

  const sizes = {
    sm: "text-xs px-3 py-1.5",
    md: "text-sm px-4 py-2.5",
    lg: "text-[15px] px-5 h-12",
    xl: "text-lg px-6 py-4",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 rounded-full border-2 border-current border-r-transparent animate-spin" />
      ) : null}
      {children}
    </button>
  );
}

// ─── Card ────────────────────────────────────────────────────────────────────

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  hoverable?: boolean;
  onClick?: () => void;
}

export function Card({
  children,
  className = "",
  padding = "md",
  hoverable = false,
  onClick,
}: CardProps) {
  const paddings = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-5 sm:p-6",
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-3xl border border-slate-200/70 shadow-soft ${paddings[padding]} ${
        hoverable
          ? "cursor-pointer hover:shadow-lift hover:border-navy-200 hover:-translate-y-0.5 transition-smooth"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

// ─── StatCard ────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  color?: "navy" | "safe" | "risk" | "critical" | "orange";
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  color = "navy",
  trend,
  trendValue,
}: StatCardProps) {
  const colorMap = {
    navy: {
      topBar: "#3E8875",
      text: "text-navy-900",
      iconBg: "bg-navy-50 text-navy-700 ring-1 ring-navy-100",
    },
    safe: {
      topBar: "#378A4A",
      text: "text-safe-700",
      iconBg: "bg-safe-50 text-safe-700 ring-1 ring-safe-200",
    },
    risk: {
      topBar: "#C2831B",
      text: "text-risk-700",
      iconBg: "bg-risk-50 text-risk-700 ring-1 ring-risk-200",
    },
    critical: {
      topBar: "#C9473A",
      text: "text-critical-700",
      iconBg: "bg-critical-50 text-critical-700 ring-1 ring-critical-200",
    },
    orange: {
      topBar: "#D9703A",
      text: "text-orange-700",
      iconBg: "bg-orange-50 text-orange-700 ring-1 ring-orange-200",
    },
  };
  const c = colorMap[color];

  return (
    <Card padding="none" className="relative overflow-hidden">
      <div className="h-[3px] w-full" style={{ backgroundColor: c.topBar }} />
      <div className="p-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            {label}
          </p>
          <p className={`text-3xl font-bold font-display tabular-nums leading-none ${c.text}`}>
            {value}
          </p>
          {sub && <p className="text-xs text-slate-500 mt-1.5">{sub}</p>}
          {trend && trendValue && (
            <p
              className={`inline-flex items-center gap-1 text-[11px] font-semibold mt-2 px-2 py-0.5 rounded-full ${
                trend === "up"
                  ? "bg-critical-50 text-critical-700"
                  : trend === "down"
                  ? "bg-safe-50 text-safe-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {trend === "up" ? (
                <TrendingUp className="w-3 h-3" />
              ) : trend === "down" ? (
                <TrendingDown className="w-3 h-3" />
              ) : (
                <Minus className="w-3 h-3" />
              )}
              {trendValue}
            </p>
          )}
        </div>
        <div className={`${c.iconBg} p-2.5 rounded-xl shrink-0`}>{icon}</div>
      </div>
    </Card>
  );
}

// ─── AlertCard ───────────────────────────────────────────────────────────────

interface AlertCardProps {
  severity: "low" | "moderate" | "high" | "critical";
  type: string;
  message: string;
  victimName: string;
  caseNumber: string;
  time: string;
  isRead: boolean;
  isResolved: boolean;
  onView?: () => void;
  onResolve?: () => void;
}

export function AlertCard({
  severity,
  type,
  message,
  victimName,
  caseNumber,
  time,
  isRead,
  isResolved,
  onView,
  onResolve,
}: AlertCardProps) {
  const cfg = getRiskConfig(severity);

  return (
    <div
      className={`rounded-2xl border border-slate-200/80 border-l-4 p-4 ${
        isResolved ? "opacity-65 bg-slate-50/70" : !isRead ? `${cfg.bg} border-slate-200` : "bg-white"
      } transition-smooth shadow-[0_1px_2px_rgba(15,23,42,0.03)]`}
      style={{ borderLeftColor: cfg.hex }}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${cfg.dot} ${
            !isRead && !isResolved ? "animate-pulse" : ""
          }`}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center flex-wrap gap-2 mb-1.5">
            <RiskBadge level={severity} size="sm" />
            <span className="text-xs font-bold text-slate-800">{type}</span>
            {isResolved && (
              <span className="inline-flex items-center gap-1 text-[11px] bg-safe-50 text-safe-700 ring-1 ring-inset ring-safe-200 px-2 py-0.5 rounded-full font-semibold">
                <CheckCircle2 className="w-3 h-3" /> Resolved
              </span>
            )}
            <span className="text-[11px] text-slate-400 ml-auto font-medium">
              {formatAlertTime(time)}
            </span>
          </div>
          <p className="text-sm text-slate-700 leading-snug mb-2.5">{message}</p>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-navy-800">{victimName}</span>
              <span className="text-[11px] text-slate-500 font-mono-data bg-white/80 border border-slate-200/80 px-1.5 py-0.5 rounded">
                {caseNumber}
              </span>
            </div>
            {!isResolved && (
              <div className="flex items-center gap-3">
                <button
                  onClick={onView}
                  className="inline-flex items-center gap-1 text-xs text-navy-700 font-semibold hover:underline cursor-pointer"
                >
                  View Case <ArrowRight className="w-3 h-3" />
                </button>
                <button
                  onClick={onResolve}
                  className="inline-flex items-center gap-1 text-xs text-safe-700 font-semibold hover:underline cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatAlertTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

// ─── ProgressBar ─────────────────────────────────────────────────────────────

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  size?: "sm" | "md";
  label?: string;
  showValue?: boolean;
}

export function ProgressBar({ value, max = 100, color, size = "md", label, showValue }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const autoColor = color ?? (pct >= 80 ? "#C9473A" : pct >= 60 ? "#D9703A" : pct >= 40 ? "#C2831B" : "#378A4A");
  const height = size === "sm" ? "h-1.5" : "h-2.5";

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex justify-between mb-1">
          {label && <span className="text-xs text-slate-500">{label}</span>}
          {showValue && <span className="text-xs font-semibold text-slate-700 tabular-nums">{value}</span>}
        </div>
      )}
      <div className={`w-full bg-slate-100 rounded-full ${height} overflow-hidden`}>
        <div
          className={`${height} rounded-full transition-all duration-700`}
          style={{ width: `${pct}%`, backgroundColor: autoColor }}
        />
      </div>
    </div>
  );
}

// ─── RiskGauge (circular) ─────────────────────────────────────────────────────

interface RiskGaugeProps {
  score: number;
  size?: number;
  label?: string;
  dark?: boolean;
}

export function RiskGauge({ score, size = 120, label, dark = false }: RiskGaugeProps) {
  const strokeWidth = Math.max(3, Math.round(size * 0.1));
  const r = (size - strokeWidth * 2) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, score / 100));
  const stroke = circ * (1 - pct);
  const color = getScoreColor(score, dark);

  const isSmall = size < 60;
  const scoreFontSize = isSmall ? Math.max(8, Math.round(size * 0.28)) : undefined;

  return (
    <div className="flex flex-col items-center gap-1">
      <div style={{ width: size, height: size }} className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={dark ? "rgba(255,255,255,0.18)" : "#E6E1D6"}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circ}
            strokeDashoffset={stroke}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={isSmall ? "font-bold font-display leading-none tabular-nums" : "text-2xl font-bold font-display tabular-nums leading-none"}
            style={{ color, ...(isSmall ? { fontSize: scoreFontSize } : {}) }}
          >
            {score}
          </span>
          {!isSmall && (
            <span className={`text-[11px] font-medium mt-0.5 ${dark ? "text-slate-300" : "text-slate-400"}`}>
              /100
            </span>
          )}
        </div>
      </div>
      {label && (
        <span className={`text-xs font-semibold ${dark ? "text-slate-300" : "text-slate-500"}`}>
          {label}
        </span>
      )}
    </div>
  );
}

// ─── SectionHeader ────────────────────────────────────────────────────────────

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({ title, subtitle, action, className = "" }: SectionHeaderProps) {
  return (
    <div className={`flex items-center justify-between gap-4 mb-4 ${className}`}>
      <div>
        <h2 className="text-base font-bold font-display text-navy-950">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// ─── Modal ───────────────────────────────────────────────────────────────────

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export function Modal({ open, onClose, title, children, maxWidth = "max-w-lg" }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="absolute inset-0 bg-navy-950/40 backdrop-blur-[2px] animate-backdrop-in" />
      <div
        className={`relative bg-white rounded-t-[28px] sm:rounded-3xl border border-slate-200/70 shadow-lift ${maxWidth} w-full max-h-[92vh] sm:max-h-[88vh] overflow-y-auto overscroll-contain animate-sheet-up sm:animate-pop-in pb-safe`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2.5">
          <span className="w-10 h-1.5 rounded-full bg-slate-200" />
        </div>
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-white/90 backdrop-blur-md border-b border-slate-100">
          <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-smooth cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ─── TrendChip ───────────────────────────────────────────────────────────────

interface TrendChipProps {
  trend: "improving" | "stable" | "declining";
}

export function TrendChip({ trend }: TrendChipProps) {
  const map = {
    improving: {
      label: "Improving",
      cls: "bg-safe-50 text-safe-700 ring-1 ring-inset ring-safe-200",
      Icon: TrendingDown,
    },
    stable: {
      label: "Stable",
      cls: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
      Icon: Minus,
    },
    declining: {
      label: "Worsening",
      cls: "bg-critical-50 text-critical-700 ring-1 ring-inset ring-critical-200",
      Icon: TrendingUp,
    },
  };
  const { label, cls, Icon } = map[trend] ?? map.stable;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full font-display ${cls}`}>
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
}

// ─── Divider ─────────────────────────────────────────────────────────────────

export function Divider({ className = "" }: { className?: string }) {
  return <div className={`border-t border-slate-100 ${className}`} />;
}

// ─── EmptyState ──────────────────────────────────────────────────────────────

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
}

export function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="text-slate-300 mb-3">{icon}</div>
      <p className="font-semibold text-slate-700 font-display">{title}</p>
      {description && <p className="text-sm text-slate-400 mt-1 max-w-xs">{description}</p>}
    </div>
  );
}

// ─── Avatar ──────────────────────────────────────────────────────────────────

interface AvatarProps {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Avatar({ name, size = "md", className = "" }: AvatarProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sizes = { sm: "w-7 h-7 text-xs", md: "w-9 h-9 text-sm", lg: "w-11 h-11 text-base" };

  const colors = [
    "bg-navy-100 text-navy-700",
    "bg-safe-100 text-safe-700",
    "bg-risk-100 text-risk-700",
    "bg-calm-100 text-calm-700",
    "bg-teal-100 text-teal-700",
  ];
  const colorIdx = (name.charCodeAt(0) || 0) % colors.length;

  return (
    <div
      className={`${sizes[size]} ${colors[colorIdx]} rounded-full flex items-center justify-center font-bold font-display shrink-0 ${className}`}
    >
      {initials || "U"}
    </div>
  );
}

// ─── Chip / Tag ──────────────────────────────────────────────────────────────

interface ChipProps {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export function Chip({ children, active, onClick }: ChipProps) {
  return (
    <button
      onClick={onClick}
      className={`text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer transition-smooth font-display ${
        active
          ? "bg-navy-700 text-white border-navy-700 shadow-2xs"
          : "bg-white text-slate-600 border-slate-200 hover:border-navy-300 hover:text-navy-700"
      }`}
    >
      {children}
    </button>
  );
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton-shimmer rounded-2xl ${className}`} />;
}
