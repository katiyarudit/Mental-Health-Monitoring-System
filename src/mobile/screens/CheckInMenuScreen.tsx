"use client";

import React, { useEffect, useState } from "react";
import { Mic, ClipboardList, Lightbulb, ArrowRight, Clock, CheckCircle2 } from "lucide-react";
import { Card } from "../../components/ds";
import { CHECKIN_TIMES, dateKey, getCompleted, labelsFor } from "../../lib/carePlan";
import type { CitizenProfile } from "../../services/users";

interface Props {
  onStartText: () => void;
  onStartVoice: () => void;
  userId?: string;
  profile?: CitizenProfile | null;
}

/** Daylio-style one-tap mood log: quick to do on hard days, and builds a visible week of feelings. */
const MOODS = [
  { v: 5, emoji: "😄", label: "Great", cls: "bg-safe-100 border-safe-300" },
  { v: 4, emoji: "🙂", label: "Okay", cls: "bg-navy-50 border-navy-200" },
  { v: 3, emoji: "😐", label: "Meh", cls: "bg-slate-100 border-slate-300" },
  { v: 2, emoji: "😟", label: "Low", cls: "bg-risk-50 border-risk-200" },
  { v: 1, emoji: "😢", label: "Awful", cls: "bg-critical-50 border-critical-200" },
];
const FACTORS = ["Sleep", "Court case", "Family", "Safety", "Health", "Money", "Work", "Loneliness", "Memories"];

type MoodEntry = { mood: number; factors: string[]; note?: string; at: string };
const MOOD_KEY = "mindsafe_moods";

function readMoods(userId: string): Record<string, MoodEntry> {
  try {
    return JSON.parse(window.localStorage.getItem(MOOD_KEY) || "{}")[userId] ?? {};
  } catch {
    return {};
  }
}

function saveMood(userId: string, entry: MoodEntry) {
  const all = JSON.parse(window.localStorage.getItem(MOOD_KEY) || "{}");
  all[userId] = { ...(all[userId] ?? {}), [dateKey()]: entry };
  window.localStorage.setItem(MOOD_KEY, JSON.stringify(all));
}

function MoodLogger({ userId }: { userId: string }) {
  const [moods, setMoods] = useState<Record<string, MoodEntry>>({});
  const [mood, setMood] = useState<number | null>(null);
  const [factors, setFactors] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const m = readMoods(userId);
    setMoods(m);
    const today = m[dateKey()];
    if (today) {
      setMood(today.mood);
      setFactors(today.factors);
      setNote(today.note ?? "");
      setSaved(true);
    }
  }, [userId]);

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { key: dateKey(d), label: d.toLocaleDateString("en-IN", { weekday: "narrow" }), entry: moods[dateKey(d)] };
  });

  const save = () => {
    if (mood === null) return;
    const entry = { mood, factors, note: note.trim() || undefined, at: new Date().toISOString() };
    saveMood(userId, entry);
    setMoods((m) => ({ ...m, [dateKey()]: entry }));
    setSaved(true);
  };

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-navy-600">Quick mood · 10 seconds</p>
          <p className="font-display text-lg font-semibold text-ink">How are you right now?</p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-safe-700">
            <CheckCircle2 className="w-4 h-4" /> Saved
          </span>
        )}
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {MOODS.map((m) => (
          <button
            key={m.v}
            type="button"
            onClick={() => {
              setMood(m.v);
              setSaved(false);
            }}
            aria-pressed={mood === m.v}
            className={`h-16 rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-smooth cursor-pointer ${
              mood === m.v ? `${m.cls} scale-[1.04]` : "bg-white border-slate-200"
            }`}
          >
            <span className="text-2xl leading-none">{m.emoji}</span>
            <span className="text-[10px] font-semibold text-slate-600">{m.label}</span>
          </button>
        ))}
      </div>

      {mood !== null && !saved && (
        <div className="mt-4 animate-fade-in">
          <p className="text-sm font-semibold text-ink">What&apos;s affecting you? <span className="font-normal text-slate-500">(optional)</span></p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {FACTORS.map((f) => {
              const on = factors.includes(f);
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFactors((x) => (on ? x.filter((y) => y !== f) : [...x, f]))}
                  aria-pressed={on}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                    on ? "bg-navy-700 text-white border-navy-700" : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={280}
            rows={2}
            placeholder="Anything you want to remember about today? (only on this phone)"
            className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:border-navy-600 resize-none"
          />
          <button
            type="button"
            onClick={save}
            className="mt-2 w-full h-11 rounded-xl bg-navy-700 hover:bg-navy-800 text-white text-sm font-semibold cursor-pointer"
          >
            Save mood
          </button>
          {mood <= 2 && (
            <p className="mt-3 text-xs text-slate-600 bg-risk-50 border border-risk-200 rounded-xl p-3">
              Sorry today is hard. A full check-in below lets your counsellor know — or call Tele-MANAS{" "}
              <a href="tel:14416" className="font-bold text-navy-700 underline">14416</a> any time, free.
            </p>
          )}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-slate-100">
        <p className="text-xs font-semibold text-slate-500 mb-2">Your week</p>
        <div className="grid grid-cols-7 gap-1.5">
          {week.map((d) => (
            <div key={d.key} className="flex flex-col items-center gap-1">
              <span className={`w-full h-9 rounded-xl flex items-center justify-center text-lg ${d.entry ? "bg-surface" : "bg-slate-50 border border-dashed border-slate-200"}`}>
                {d.entry ? MOODS.find((m) => m.v === d.entry!.mood)?.emoji : ""}
              </span>
              <span className="text-[10px] font-semibold text-slate-500">{d.label}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export default function CheckInMenuScreen({ onStartText, onStartVoice, userId, profile }: Props) {
  const [doneToday, setDoneToday] = useState(false);
  useEffect(() => {
    if (userId) setDoneToday(getCompleted(userId).includes("checkin"));
  }, [userId]);
  const preferred = labelsFor(profile?.checkInTime ? [profile.checkInTime] : [], CHECKIN_TIMES)[0];

  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-navy-950">Daily Check-in</h1>
        <p className="text-sm text-slate-600 mt-1">
          {doneToday
            ? "You've checked in today — thank you. You can always add more."
            : `Take a few minutes to share how you're feeling today.${preferred ? ` Your usual time: ${preferred.toLowerCase()}.` : ""}`}
        </p>
      </div>

      {doneToday && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-safe-50 border border-safe-200 px-4 py-3 text-sm font-semibold text-safe-700">
          <CheckCircle2 className="w-5 h-5" /> Today&apos;s check-in is done
        </div>
      )}

      {userId && <MoodLogger userId={userId} />}

      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 -mb-2 ml-1">Full check-in · shared with your counsellor</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={onStartVoice}
          className="w-full text-left active:scale-[0.98] transition-transform cursor-pointer flex"
        >
          <Card
            padding="lg"
            className="w-full flex flex-col justify-between bg-gradient-to-br from-navy-800 to-navy-700 border-0 text-white hover:from-navy-900 hover:to-navy-800 transition-colors shadow-lg shadow-navy-900/15"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/15 border border-white/20 rounded-2xl flex items-center justify-center shrink-0">
                <Mic className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-lg font-bold font-display mb-1">Voice Check-in</p>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Speak naturally in your own language. Fast and supportive.
                </p>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 px-3 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" /> ~3 mins
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold">
                Start <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Card>
        </button>

        <button
          onClick={onStartText}
          className="w-full text-left active:scale-[0.98] transition-transform cursor-pointer flex"
        >
          <Card
            padding="lg"
            className="w-full flex flex-col justify-between bg-white border-2 border-slate-200/80 hover:border-navy-300 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-navy-50 border border-navy-100 text-navy-700 rounded-2xl flex items-center justify-center shrink-0">
                <ClipboardList className="w-7 h-7" />
              </div>
              <div>
                <p className="text-lg font-bold font-display text-navy-950 mb-1">
                  Text Questionnaire
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Answer 5 simple questions with guided mood options.
                </p>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-navy-700">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" /> ~5 mins
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold">
                Start <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Card>
        </button>
      </div>

      <Card padding="md" className="bg-safe-50 border-safe-200">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-safe-100 text-safe-700 flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <p className="text-xs text-safe-700 leading-relaxed">
            <strong>Why check in?</strong> Regular check-ins help your counsellor notice subtle stress shifts early and coordinate support at the right time.
          </p>
        </div>
      </Card>
    </div>
  );
}
