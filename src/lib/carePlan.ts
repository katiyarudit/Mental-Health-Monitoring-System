/**
 * Onboarding options and the personalised daily plan.
 *
 * Research notes that shaped this:
 * - Short, one-tap questions with a visible progress bar and "skip" reduce onboarding drop-off.
 * - Let people pick at most 3 goals, then recommend content from them.
 * - Small 1–5 minute "micro-actions" lower the effort barrier more than long sessions, and
 *   gentle consistency (days you showed up) works better than punishing streaks.
 * - PHQ-4 (Kroenke et al., 2009) is a validated 4-item anxiety + depression screen; it is used
 *   here only as a baseline and to surface support, never as a diagnosis.
 */
import type { CitizenProfile } from "../services/users";

export interface Choice {
  id: string;
  label: string;
  emoji?: string;
}

export const AGE_RANGES: Choice[] = [
  { id: "under-18", label: "Under 18" },
  { id: "18-24", label: "18–24" },
  { id: "25-34", label: "25–34" },
  { id: "35-44", label: "35–44" },
  { id: "45-59", label: "45–59" },
  { id: "60+", label: "60 or over" },
];

export const GENDERS: Choice[] = [
  { id: "woman", label: "Woman" },
  { id: "man", label: "Man" },
  { id: "non-binary", label: "Non-binary" },
  { id: "self-describe", label: "Another identity" },
  { id: "prefer-not", label: "Prefer not to say" },
];

export const GOALS: Choice[] = [
  { id: "stress", label: "Feel less stressed", emoji: "🌿" },
  { id: "anxiety", label: "Manage anxiety or panic", emoji: "🫁" },
  { id: "sleep", label: "Sleep better", emoji: "🌙" },
  { id: "mood", label: "Lift my mood", emoji: "☀️" },
  { id: "court", label: "Prepare for court", emoji: "⚖️" },
  { id: "safety", label: "Feel safer", emoji: "🛡️" },
  { id: "confidence", label: "Rebuild confidence", emoji: "💪" },
  { id: "connect", label: "Feel less alone", emoji: "🤝" },
];

export const STRESSORS: Choice[] = [
  { id: "court", label: "Court case or police process" },
  { id: "safety", label: "Feeling unsafe" },
  { id: "family", label: "Family or relationships" },
  { id: "money", label: "Money or work" },
  { id: "health", label: "Physical health" },
  { id: "memories", label: "Upsetting memories" },
  { id: "housing", label: "Housing" },
  { id: "loneliness", label: "Loneliness" },
  { id: "stigma", label: "What others think" },
];

export const SLEEP: Choice[] = [
  { id: "good", label: "Mostly good", emoji: "😴" },
  { id: "ok", label: "Some bad nights", emoji: "😐" },
  { id: "poor", label: "Often poor", emoji: "😣" },
  { id: "very-poor", label: "I barely sleep", emoji: "😵" },
];

/** PHQ-4: "Over the last 2 weeks, how often have you been bothered by…" */
export const PHQ4_ITEMS = [
  "Feeling nervous, anxious or on edge",
  "Not being able to stop or control worrying",
  "Little interest or pleasure in doing things",
  "Feeling down, depressed or hopeless",
];
export const PHQ4_ANSWERS = ["Not at all", "Several days", "More than half the days", "Nearly every day"];

export const SUPPORT: Choice[] = [
  { id: "family", label: "Family" },
  { id: "friend", label: "A friend" },
  { id: "partner", label: "Partner" },
  { id: "community", label: "Community or faith group" },
  { id: "lawyer", label: "Lawyer or support worker" },
  { id: "none", label: "No one right now" },
];

export const COPING: Choice[] = [
  { id: "breathing", label: "Breathing exercises", emoji: "🫁" },
  { id: "walking", label: "Walking or movement", emoji: "🚶" },
  { id: "writing", label: "Writing things down", emoji: "✍️" },
  { id: "music", label: "Music", emoji: "🎵" },
  { id: "prayer", label: "Prayer or meditation", emoji: "🙏" },
  { id: "talking", label: "Talking to someone", emoji: "💬" },
  { id: "nature", label: "Being outdoors", emoji: "🌳" },
  { id: "creative", label: "Drawing or crafts", emoji: "🎨" },
];

export const CHECKIN_TIMES: Choice[] = [
  { id: "morning", label: "Morning", emoji: "🌅" },
  { id: "afternoon", label: "Afternoon", emoji: "🌤️" },
  { id: "evening", label: "Evening", emoji: "🌆" },
  { id: "night", label: "Before bed", emoji: "🌙" },
];

export function phq4Score(answers?: number[]) {
  if (!answers || answers.length !== 4) return null;
  const total = answers.reduce((a, b) => a + b, 0);
  const anxiety = answers[0] + answers[1];
  const depression = answers[2] + answers[3];
  const band = total >= 9 ? "severe" : total >= 6 ? "moderate" : total >= 3 ? "mild" : "normal";
  return { total, anxiety, depression, band, anxietyFlag: anxiety >= 3, depressionFlag: depression >= 3 };
}

export function labelsFor(ids: string[] | undefined, options: Choice[]) {
  return (ids ?? []).map((id) => options.find((o) => o.id === id)?.label ?? id);
}

// ─── Daily plan ────────────────────────────────────────────────────

export type TaskAction = "checkin" | "breathing" | "grounding" | "wellness" | "support" | "safety-plan" | "none";

export interface DailyTask {
  id: string;
  title: string;
  detail: string;
  minutes: number;
  emoji: string;
  action: TaskAction;
  /** Why this task was picked — shown to the person so the plan feels personal, not random. */
  reason?: string;
}

const LIBRARY: Record<string, Omit<DailyTask, "id">> = {
  breathe: { title: "Two minutes of slow breathing", detail: "Breathe in for 4, out for 6. Longer out-breaths calm the body.", minutes: 2, emoji: "🫁", action: "breathing" },
  ground: { title: "5-4-3-2-1 grounding", detail: "Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.", minutes: 3, emoji: "🖐️", action: "grounding" },
  gratitude: { title: "Write down one good thing", detail: "Something small counts — a cup of tea, a kind word, sunlight.", minutes: 2, emoji: "✍️", action: "none" },
  walk: { title: "A 10-minute walk", detail: "Gentle movement lowers stress hormones. Indoors is fine too.", minutes: 10, emoji: "🚶", action: "none" },
  water: { title: "Drink a glass of water", detail: "Stress and crying can leave you dehydrated.", minutes: 1, emoji: "💧", action: "none" },
  winddown: { title: "Screen-free wind-down", detail: "Put your phone away 30 minutes before bed and dim the lights.", minutes: 30, emoji: "🌙", action: "none" },
  connect: { title: "Message someone you trust", detail: "Even a short \"thinking of you\" helps you feel less alone.", minutes: 3, emoji: "💬", action: "none" },
  music: { title: "Listen to one calming song", detail: "Pick something slow and just listen — nothing else.", minutes: 4, emoji: "🎵", action: "none" },
  outdoors: { title: "Step outside for a few minutes", detail: "Notice the sky, trees or street sounds. Fresh air resets the mind.", minutes: 5, emoji: "🌳", action: "none" },
  prayer: { title: "Quiet moment of prayer or stillness", detail: "Sit comfortably and rest your attention on one calm word.", minutes: 5, emoji: "🙏", action: "none" },
  creative: { title: "Doodle or colour for a bit", detail: "No skill needed — it gives your mind a rest from worry.", minutes: 10, emoji: "🎨", action: "none" },
  kindness: { title: "Say one kind thing to yourself", detail: "Talk to yourself the way you'd talk to a close friend.", minutes: 1, emoji: "💛", action: "none" },
  safetyplan: { title: "Review your safety plan", detail: "Check your warning signs and who you can call. It helps to have it ready.", minutes: 3, emoji: "🛡️", action: "safety-plan" },
  courtprep: { title: "Hearing prep: write 3 questions", detail: "Note what you want to ask your lawyer or counsellor before the hearing.", minutes: 5, emoji: "⚖️", action: "none" },
  courtcall: { title: "Plan a pre-hearing call", detail: "Talking it through with your counsellor before the hearing really helps.", minutes: 2, emoji: "📞", action: "support" },
  worrytime: { title: "15 minutes of \"worry time\"", detail: "Write worries down at a set time, then close the notebook. It contains them.", minutes: 15, emoji: "📓", action: "none" },
  routine: { title: "Do one small task you've been putting off", detail: "Finishing something small gives a real lift in mood.", minutes: 10, emoji: "✅", action: "none" },
};

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function daysUntil(iso?: string | null) {
  if (!iso) return null;
  const target = new Date(iso);
  if (Number.isNaN(target.getTime())) return null;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - start.getTime()) / 86_400_000);
}

/**
 * Builds today's 4–5 task plan. It always starts with the check-in, then adds
 * tasks matched to the person's goals, coping preferences and upcoming hearing.
 * The pick is stable for a given day, so the list doesn't reshuffle on reload.
 */
export function buildDailyPlan(profile: CitizenProfile | null | undefined, userId: string, day = new Date()): DailyTask[] {
  const goals = profile?.goals ?? [];
  const coping = profile?.copingPrefs ?? [];
  const hearing = daysUntil(profile?.hearingDate);
  const weighted: { key: string; reason: string; weight: number }[] = [];
  const add = (key: string, reason: string, weight = 1) => weighted.push({ key, reason, weight });

  if (hearing !== null && hearing >= 0 && hearing <= 14) {
    add(hearing <= 3 ? "courtcall" : "courtprep", `Your hearing is in ${hearing} day${hearing === 1 ? "" : "s"}`, 10);
  }
  if (goals.includes("anxiety") || goals.includes("stress")) {
    add("breathe", "You want to feel calmer", 4);
    add("ground", "Helps when worry takes over", 3);
    add("worrytime", "Helps contain worry", 1);
  }
  if (goals.includes("sleep") || profile?.sleep === "poor" || profile?.sleep === "very-poor") add("winddown", "You said sleep is hard", 5);
  if (goals.includes("mood")) {
    add("gratitude", "Small wins lift mood", 3);
    add("routine", "Finishing something helps mood", 2);
  }
  if (goals.includes("safety")) add("safetyplan", "You want to feel safer", 4);
  if (goals.includes("connect") || profile?.supportPeople?.includes("none")) add("connect", "Connection helps", 3);
  if (goals.includes("confidence")) add("kindness", "Rebuilding confidence", 3);
  if (goals.includes("court")) add("courtprep", "You want to prepare for court", 2);

  const copingMap: Record<string, string> = {
    breathing: "breathe",
    walking: "walk",
    writing: "gratitude",
    music: "music",
    prayer: "prayer",
    talking: "connect",
    nature: "outdoors",
    creative: "creative",
  };
  coping.forEach((c) => copingMap[c] && add(copingMap[c], "Something you said helps you", 3));

  // Gentle defaults so a new or skipped profile still gets a balanced plan.
  add("breathe", "A quick reset", 1);
  add("water", "Look after your body", 1);
  add("walk", "Movement eases stress", 1);
  add("gratitude", "Notice something good", 1);
  add("kindness", "Be gentle with yourself", 1);

  const seed = hash(`${userId}:${dateKey(day)}`);
  const scored = new Map<string, { key: string; reason: string; score: number }>();
  weighted.forEach(({ key, reason, weight }, i) => {
    const jitter = ((seed >>> (i % 24)) & 0xff) / 255; // 0–1, stable per day
    const prev = scored.get(key);
    const score = (prev?.score ?? 0) + weight + jitter;
    scored.set(key, { key, reason: prev && prev.score > weight ? prev.reason : reason, score });
  });

  const picked = [...scored.values()].sort((a, b) => b.score - a.score).slice(0, 4);
  const checkin: DailyTask = {
    id: "checkin",
    title: "Daily check-in",
    detail: "Tell us how today feels — about 2 minutes.",
    minutes: 2,
    emoji: "📝",
    action: "checkin",
    reason: profile?.checkInTime ? `Your ${profile.checkInTime} routine` : undefined,
  };
  return [checkin, ...picked.map(({ key, reason }) => ({ id: key, ...LIBRARY[key], reason }))];
}

// ─── Completion tracking (on this device) ──────────────────────────

const STORE_KEY = "mindsafe_daily_tasks";

type TaskLog = Record<string, Record<string, string[]>>; // userId → date → task ids

function readLog(): TaskLog {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORE_KEY) || "{}");
  } catch {
    return {};
  }
}

export function getCompleted(userId: string, day = dateKey()): string[] {
  return readLog()[userId]?.[day] ?? [];
}

export function setTaskDone(userId: string, taskId: string, done: boolean, day = dateKey()) {
  const log = readLog();
  const userLog = (log[userId] ??= {});
  const list = new Set(userLog[day] ?? []);
  if (done) list.add(taskId);
  else list.delete(taskId);
  userLog[day] = [...list];
  window.localStorage.setItem(STORE_KEY, JSON.stringify(log));
  window.dispatchEvent(new Event("mindsafe-tasks"));
}

/** Days in the last 7 where at least one task was done — "showing up", not a fragile streak. */
export function weeklyShowUps(userId: string) {
  const log = readLog()[userId] ?? {};
  const days: { key: string; label: string; done: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dateKey(d);
    days.push({ key, label: d.toLocaleDateString("en-IN", { weekday: "narrow" }), done: (log[key] ?? []).length });
  }
  return days;
}
