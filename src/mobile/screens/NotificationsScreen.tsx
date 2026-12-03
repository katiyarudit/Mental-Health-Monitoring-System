"use client";

import React, { useEffect, useState } from "react";
import { Card } from "../../components/ds";
import { usersService } from "../../services/users";

interface Props {
  userId: string;
  onBack: () => void;
  onUnreadChange?: (count: number) => void;
}

interface NotificationItem {
  id: string;
  icon: string;
  title: string;
  message: string;
  time: string;
  color: string;
  read: boolean;
}

const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "demo-1",
    icon: "📅",
    title: "Hearing Reminder",
    message: "Your next court hearing is in 7 days (Sep 18).",
    time: "2 hours ago",
    color: "bg-risk-50 border-risk-100",
    read: false,
  },
  {
    id: "demo-2",
    icon: "💬",
    title: "Message from Dr. Meera",
    message: "Hello, just checking in. Are we still on for Friday?",
    time: "Yesterday",
    color: "bg-navy-50 border-navy-100",
    read: true,
  },
  {
    id: "demo-3",
    icon: "✅",
    title: "Check-in Complete",
    message: "Your weekly summary is ready to view in Trends.",
    time: "Mon, Sep 2",
    color: "bg-safe-50 border-safe-100",
    read: true,
  },
];

function styleForType(type: string): { icon: string; color: string } {
  const t = type.toLowerCase();
  if (t.includes("hearing") || t.includes("reminder")) {
    return { icon: "📅", color: "bg-risk-50 border-risk-100" };
  }
  if (t.includes("message") || t.includes("counsellor")) {
    return { icon: "💬", color: "bg-navy-50 border-navy-100" };
  }
  return { icon: "✅", color: "bg-safe-50 border-safe-100" };
}

export default function NotificationsScreen({ userId, onBack, onUnreadChange }: Props) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEMO_NOTIFICATIONS);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    usersService
      .getNotifications(userId)
      .then((remote) => {
        if (!Array.isArray(remote) || remote.length === 0) return;
        const mapped: NotificationItem[] = remote.map((n) => {
          const { icon, color } = styleForType(n.type);
          return {
            id: n.id,
            icon,
            title: n.title,
            message: n.message,
            time: n.created_at
              ? new Date(n.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
              : "Recent",
            color,
            read: n.is_read,
          };
        });
        setNotifications(mapped);
      })
      .catch(() => {
        // Offline / demo fallback
      });
  }, [userId]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    onUnreadChange?.(unreadCount);
  }, [unreadCount, onUnreadChange]);

  const handleMarkRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (!id.startsWith("demo-")) {
      try {
        await usersService.markNotificationRead(userId, id);
      } catch {
        // Optimistic fallback
      }
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await usersService.markAllNotificationsRead(userId);
    } catch {
      // Optimistic fallback
    }
  };

  const visible = filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="flex flex-col min-h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-smooth"
          >
            ←
          </button>
          <div>
            <h2 className="text-lg font-bold font-display text-navy-900">Notifications</h2>
            <p className="text-xs text-slate-400">{unreadCount} unread</p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="text-xs font-semibold text-navy-700 hover:underline"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Filter pills */}
      <div className="px-5 pt-3 pb-1 flex gap-2 bg-surface">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-smooth ${
            filter === "all" ? "bg-navy-700 text-white" : "bg-white text-slate-500 border border-slate-200"
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter("unread")}
          className={`px-3 py-1.5 rounded-full text-xs font-bold transition-smooth ${
            filter === "unread" ? "bg-navy-700 text-white" : "bg-white text-slate-500 border border-slate-200"
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3 bg-surface">
        {visible.map((n) => (
          <Card
            key={n.id}
            padding="md"
            hoverable={!n.read}
            onClick={() => {
              if (!n.read) handleMarkRead(n.id);
            }}
            className={`${n.color} relative overflow-hidden ${n.read ? "opacity-85" : ""}`}
          >
            {!n.read && (
              <div className="absolute top-3 right-3 w-2.5 h-2.5 bg-critical-500 rounded-full" />
            )}
            <div className="flex gap-3">
              <span className="text-2xl mt-1">{n.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-bold text-navy-900 mb-1 pr-4">{n.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed mb-2">{n.message}</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400 font-semibold">{n.time}</p>
                  {!n.read && (
                    <span className="text-[11px] font-semibold text-navy-700">Tap to mark read</span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}

        {visible.length === 0 && (
          <div className="py-12 text-center text-slate-400">
            <p className="text-3xl mb-2">🌿</p>
            <p className="text-sm font-semibold text-slate-600">You&apos;re all caught up</p>
            <p className="text-xs text-slate-400 mt-1">No unread notifications right now.</p>
          </div>
        )}
      </div>
    </div>
  );
}
