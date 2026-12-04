export type RiskLevel = "stable" | "moderate" | "high" | "critical";

export interface Case {
  id: string;
  caseNumber: string;
  victimName: string;
  victimAge: number;
  gender: string;
  caseType: string;
  courtName: string;
  assignedCounsellor: string;
  riskScore: number;
  riskLevel: RiskLevel;
  lastCheckIn: string;
  nextCheckIn: string;
  checkInStreak: number;
  totalSessions: number;
  caseStartDate: string;
  hearingDate: string;
  language: string;
  city: string;
  status: "active" | "monitoring" | "resolved";
  trend: "improving" | "stable" | "declining";
  alertCount: number;
}

export interface Alert {
  id: string;
  caseId: string;
  victimName: string;
  caseNumber: string;
  severity: "low" | "moderate" | "high" | "critical";
  type: string;
  message: string;
  triggeredAt: string;
  isRead: boolean;
  isResolved: boolean;
  aiExplanation: string;
}

export interface CheckInSession {
  id: string;
  date: string;
  riskScore: number;
  riskLevel: RiskLevel;
  mode: "voice" | "text";
  duration: string;
  keyFindings: string[];
  aiSummary: string;
}

export interface TrendDataPoint {
  date: string;
  score: number;
  label: string;
}

export const cases: Case[] = [
  {
    id: "c001",
    caseNumber: "DV/MH/2024/0847",
    victimName: "Priya Sharma",
    victimAge: 32,
    gender: "Female",
    caseType: "Domestic Violence",
    courtName: "Family Court, Mumbai",
    assignedCounsellor: "Dr. Meera Iyer",
    riskScore: 78,
    riskLevel: "high",
    lastCheckIn: "2026-09-02",
    nextCheckIn: "2026-09-04",
    checkInStreak: 12,
    totalSessions: 34,
    caseStartDate: "2024-11-15",
    hearingDate: "2026-09-18",
    language: "Hindi",
    city: "Mumbai",
    status: "active",
    trend: "declining",
    alertCount: 3,
  },
  {
    id: "c002",
    caseNumber: "SC/KA/2024/1203",
    victimName: "Kavitha Reddy",
    victimAge: 28,
    gender: "Female",
    caseType: "Sexual Violence",
    courtName: "Sessions Court, Bengaluru",
    assignedCounsellor: "Ms. Anitha Krishnan",
    riskScore: 41,
    riskLevel: "moderate",
    lastCheckIn: "2026-09-03",
    nextCheckIn: "2026-09-05",
    checkInStreak: 28,
    totalSessions: 51,
    caseStartDate: "2024-08-20",
    hearingDate: "2026-09-25",
    language: "Kannada",
    city: "Bengaluru",
    status: "monitoring",
    trend: "improving",
    alertCount: 0,
  },
  {
    id: "c003",
    caseNumber: "DV/TN/2025/0312",
    victimName: "Lakshmi Patel",
    victimAge: 45,
    gender: "Female",
    caseType: "Domestic Violence",
    courtName: "Family Court, Chennai",
    assignedCounsellor: "Dr. Meera Iyer",
    riskScore: 92,
    riskLevel: "critical",
    lastCheckIn: "2026-09-01",
    nextCheckIn: "2026-09-03",
    checkInStreak: 3,
    totalSessions: 18,
    caseStartDate: "2025-02-10",
    hearingDate: "2026-09-10",
    language: "Tamil",
    city: "Chennai",
    status: "active",
    trend: "declining",
    alertCount: 5,
  },
  {
    id: "c004",
    caseNumber: "HC/RJ/2024/0589",
    victimName: "Sunita Devi",
    victimAge: 38,
    gender: "Female",
    caseType: "Harassment",
    courtName: "High Court, Jaipur",
    assignedCounsellor: "Ms. Preethi Nair",
    riskScore: 23,
    riskLevel: "stable",
    lastCheckIn: "2026-09-03",
    nextCheckIn: "2026-09-07",
    checkInStreak: 45,
    totalSessions: 67,
    caseStartDate: "2024-06-01",
    hearingDate: "2026-10-02",
    language: "Hindi",
    city: "Jaipur",
    status: "monitoring",
    trend: "improving",
    alertCount: 0,
  },
  {
    id: "c005",
    caseNumber: "DV/WB/2025/0741",
    victimName: "Anjali Bose",
    victimAge: 26,
    gender: "Female",
    caseType: "Domestic Violence",
    courtName: "Family Court, Kolkata",
    assignedCounsellor: "Ms. Anitha Krishnan",
    riskScore: 65,
    riskLevel: "moderate",
    lastCheckIn: "2026-09-02",
    nextCheckIn: "2026-09-04",
    checkInStreak: 8,
    totalSessions: 22,
    caseStartDate: "2025-04-18",
    hearingDate: "2026-09-22",
    language: "Bengali",
    city: "Kolkata",
    status: "active",
    trend: "stable",
    alertCount: 1,
  },
  {
    id: "c006",
    caseNumber: "SC/UP/2024/1567",
    victimName: "Rekha Gupta",
    victimAge: 34,
    gender: "Female",
    caseType: "Sexual Violence",
    courtName: "Sessions Court, Lucknow",
    assignedCounsellor: "Ms. Preethi Nair",
    riskScore: 55,
    riskLevel: "moderate",
    lastCheckIn: "2026-09-01",
    nextCheckIn: "2026-09-05",
    checkInStreak: 15,
    totalSessions: 39,
    caseStartDate: "2024-10-30",
    hearingDate: "2026-09-30",
    language: "Hindi",
    city: "Lucknow",
    status: "active",
    trend: "stable",
    alertCount: 2,
  },
];

export const alerts: Alert[] = [
  {
    id: "a001",
    caseId: "c003",
    victimName: "Lakshmi Patel",
    caseNumber: "DV/TN/2025/0312",
    severity: "critical",
    type: "Distress Spike",
    message: "Risk score surged from 68 to 92 within 48 hours. Victim reported feelings of hopelessness and disrupted sleep.",
    triggeredAt: "2026-09-03T07:42:00",
    isRead: false,
    isResolved: false,
    aiExplanation: "The AI model detected a significant increase in negative sentiment across voice and text responses, combined with irregular check-in timing and reports of physical symptoms (headaches, insomnia). A court hearing is scheduled in 7 days, which is a known high-stress period. Immediate counsellor contact is recommended.",
  },
  {
    id: "a002",
    caseId: "c001",
    victimName: "Priya Sharma",
    caseNumber: "DV/MH/2024/0847",
    severity: "high",
    type: "Missed Check-in",
    message: "Victim missed scheduled check-in for 2 consecutive days. Previous session indicated elevated anxiety.",
    triggeredAt: "2026-09-02T18:00:00",
    isRead: false,
    isResolved: false,
    aiExplanation: "Two consecutive missed check-ins combined with the victim's trend of declining scores over the past 10 days warrants proactive outreach. The last interaction recorded high anxiety markers related to upcoming court cross-examination.",
  },
  {
    id: "a003",
    caseId: "c005",
    victimName: "Anjali Bose",
    caseNumber: "DV/WB/2025/0741",
    severity: "moderate",
    type: "Trend Decline",
    message: "7-day rolling risk score has increased by 18 points. Victim reports increased social isolation.",
    triggeredAt: "2026-09-03T09:15:00",
    isRead: true,
    isResolved: false,
    aiExplanation: "A gradual but consistent upward trend in risk score over 7 days suggests developing distress. The victim has mentioned reduced contact with support network. Schedule a check-in call within 48 hours.",
  },
  {
    id: "a004",
    caseId: "c006",
    victimName: "Rekha Gupta",
    caseNumber: "SC/UP/2024/1567",
    severity: "moderate",
    type: "Pre-hearing Anxiety",
    message: "Court hearing in 5 days. Risk indicators elevated in pre-hearing window.",
    triggeredAt: "2026-09-03T11:00:00",
    isRead: true,
    isResolved: false,
    aiExplanation: "Historical pattern analysis shows this victim's risk score typically increases 7-10 days before hearings. Current trajectory is consistent with that pattern. Proactive support session recommended before the hearing date.",
  },
  {
    id: "a005",
    caseId: "c002",
    victimName: "Kavitha Reddy",
    caseNumber: "SC/KA/2024/1203",
    severity: "low",
    type: "Routine Reminder",
    message: "Check-in overdue by 6 hours. Victim has strong compliance history.",
    triggeredAt: "2026-09-03T15:30:00",
    isRead: true,
    isResolved: true,
    aiExplanation: "Low-priority reminder. Victim has a 28-day check-in streak and improving trend. Delay is likely logistical. No urgent action needed.",
  },
];

export const priyaTrend: TrendDataPoint[] = [
  { date: "Aug 5", score: 52, label: "Aug 5" },
  { date: "Aug 8", score: 48, label: "Aug 8" },
  { date: "Aug 11", score: 55, label: "Aug 11" },
  { date: "Aug 14", score: 61, label: "Aug 14" },
  { date: "Aug 17", score: 58, label: "Aug 17" },
  { date: "Aug 20", score: 63, label: "Aug 20" },
  { date: "Aug 23", score: 69, label: "Aug 23" },
  { date: "Aug 26", score: 72, label: "Aug 26" },
  { date: "Aug 29", score: 75, label: "Aug 29" },
  { date: "Sep 1", score: 71, label: "Sep 1" },
  { date: "Sep 2", score: 78, label: "Sep 2" },
];

export const mobileUserTrend: TrendDataPoint[] = [
  { date: "Aug 4", score: 62, label: "Aug 4" },
  { date: "Aug 7", score: 58, label: "Aug 7" },
  { date: "Aug 10", score: 53, label: "Aug 10" },
  { date: "Aug 13", score: 55, label: "Aug 13" },
  { date: "Aug 16", score: 47, label: "Aug 16" },
  { date: "Aug 19", score: 44, label: "Aug 19" },
  { date: "Aug 22", score: 40, label: "Aug 22" },
  { date: "Aug 25", score: 38, label: "Aug 25" },
  { date: "Aug 28", score: 41, label: "Aug 28" },
  { date: "Sep 1", score: 36, label: "Sep 1" },
  { date: "Sep 3", score: 38, label: "Sep 3" },
];

export const counsellorSessions: CheckInSession[] = [
  {
    id: "s001",
    date: "2026-09-02",
    riskScore: 78,
    riskLevel: "high",
    mode: "voice",
    duration: "8m 24s",
    keyFindings: ["Reported difficulty sleeping", "Mentioned fear of court appearance", "Low appetite noted"],
    aiSummary: "Victim expressed significant anxiety around upcoming cross-examination. Voice stress markers elevated. Sleep disruption confirmed.",
  },
  {
    id: "s002",
    date: "2026-08-29",
    riskScore: 71,
    riskLevel: "high",
    mode: "text",
    duration: "5m 10s",
    keyFindings: ["Social support network available", "Physical symptoms reported (headache)", "Mentioned legal process confusion"],
    aiSummary: "Moderate distress with physical manifestations. Victim unsure about legal timeline. Psychoeducation on process recommended.",
  },
  {
    id: "s003",
    date: "2026-08-25",
    riskScore: 63,
    riskLevel: "moderate",
    mode: "voice",
    duration: "6m 52s",
    keyFindings: ["Improvement in daily routine", "Family support mentioned positively", "Financial stress ongoing"],
    aiSummary: "Relative stabilization observed. Family support is a protective factor. Financial stress remains a secondary stressor.",
  },
];

export const riskDistribution = [
  { name: "Stable", value: 14, color: "#16A34A" },
  { name: "Moderate", value: 23, color: "#D97706" },
  { name: "High", value: 8, color: "#EA580C" },
  { name: "Critical", value: 3, color: "#E11D48" },
];

export const weeklyCheckIns = [
  { day: "Mon", completed: 42, missed: 6 },
  { day: "Tue", completed: 38, missed: 10 },
  { day: "Wed", completed: 45, missed: 3 },
  { day: "Thu", completed: 40, missed: 8 },
  { day: "Fri", completed: 35, missed: 13 },
  { day: "Sat", completed: 28, missed: 5 },
  { day: "Sun", completed: 22, missed: 4 },
];

export interface QuestionOption {
  label: string;
  sublabel: string;
  emoji: string;
  value: number;
}

export interface DailyQuestion {
  id: string;
  domain: "mood" | "sleep" | "safety" | "social_support" | "legal_anxiety";
  category: string;
  accent: "indigo" | "violet" | "emerald" | "sky" | "amber";
  text: string;
  hint: string;
  options: QuestionOption[];
}

export const questions: DailyQuestion[] = [
  {
    id: "q1",
    domain: "mood",
    category: "Mood & Energy",
    accent: "indigo",
    text: "How has your heart and mind been feeling today?",
    hint: "There is no right or wrong answer — check in gently with yourself",
    options: [
      { label: "Very Heavy", sublabel: "Overwhelmed, low energy, or tearful", emoji: "😔", value: 1 },
      { label: "Low", sublabel: "Noticeably down or weighed down", emoji: "🙁", value: 2 },
      { label: "Steady", sublabel: "Getting through the day okay", emoji: "😐", value: 3 },
      { label: "Calm & Good", sublabel: "Balanced with gentle moments of ease", emoji: "🙂", value: 4 },
      { label: "Light & Hopeful", sublabel: "Peaceful, grounded, and energized", emoji: "😊", value: 5 },
    ],
  },
  {
    id: "q2",
    domain: "sleep",
    category: "Rest & Sleep",
    accent: "violet",
    text: "How restful was your sleep last night?",
    hint: "Consider how easily you fell asleep and how rested you feel today",
    options: [
      { label: "Slept Very Little", sublabel: "Wide awake, nightmares, or exhausted", emoji: "😫", value: 1 },
      { label: "Restless", sublabel: "Woke up several times during the night", emoji: "😴", value: 2 },
      { label: "Fair Rest", sublabel: "Some sleep, still a little tired", emoji: "😑", value: 3 },
      { label: "Restful", sublabel: "Slept mostly through the night", emoji: "😌", value: 4 },
      { label: "Deeply Rested", sublabel: "Woke up calm and refreshed", emoji: "😃", value: 5 },
    ],
  },
  {
    id: "q3",
    domain: "safety",
    category: "Personal Safety",
    accent: "emerald",
    text: "How safe do you feel where you are staying today?",
    hint: "Your physical and emotional safety always comes first",
    options: [
      { label: "Not Safe", sublabel: "Feeling threatened or in urgent need of help", emoji: "😨", value: 1 },
      { label: "Uneasy", sublabel: "On edge or worried about surroundings", emoji: "😟", value: 2 },
      { label: "Somewhat Okay", sublabel: "Cautious, managing for now", emoji: "😐", value: 3 },
      { label: "Mostly Safe", sublabel: "Comfortable and settled in my space", emoji: "😊", value: 4 },
      { label: "Completely Safe", sublabel: "Secure, calm, and protected", emoji: "🛡️", value: 5 },
    ],
  },
  {
    id: "q4",
    domain: "social_support",
    category: "Connection & Support",
    accent: "sky",
    text: "Did you feel supported by someone you trust?",
    hint: "Family, a close friend, community worker, or your counsellor",
    options: [
      { label: "Alone", sublabel: "Feeling isolated with nobody to talk to", emoji: "😞", value: 1 },
      { label: "Disconnected", sublabel: "Hard to reach out or open up today", emoji: "😕", value: 2 },
      { label: "Some Contact", sublabel: "Had a brief conversation or message", emoji: "😐", value: 3 },
      { label: "Supported", sublabel: "Someone listened and checked in on me", emoji: "🤝", value: 4 },
      { label: "Warmly Cared For", sublabel: "Feeling surrounded by steady care", emoji: "❤️", value: 5 },
    ],
  },
  {
    id: "q5",
    domain: "legal_anxiety",
    category: "Court & Legal Stress",
    accent: "amber",
    text: "How heavy do court dates or legal worries feel right now?",
    hint: "Upcoming hearings can bring extra stress — sharing helps us prepare support",
    options: [
      { label: "Very Anxious", sublabel: "Constant dread or panic about court", emoji: "😰", value: 1 },
      { label: "Quite Worried", sublabel: "Legal thoughts keep coming back today", emoji: "😟", value: 2 },
      { label: "On My Mind", sublabel: "Thinking about it, still coping okay", emoji: "😐", value: 3 },
      { label: "Manageable", sublabel: "Prepared and taking one step at a time", emoji: "😌", value: 4 },
      { label: "Calm & Ready", sublabel: "Feeling supported and at ease about it", emoji: "😊", value: 5 },
    ],
  },
];

export const WELLNESS_AFFIRMATIONS: Array<{ quote: string; focus: string }> = [
  {
    quote: "You have already survived every hard day that led you here. Taking a slow breath is enough for this moment.",
    focus: "Strength & Steadiness",
  },
  {
    quote: "Feelings before a court date are normal waves — they rise, peak, and pass. You do not have to carry them alone.",
    focus: "Pre-Hearing Calm",
  },
  {
    quote: "Small routines — warm water, steady breathing, reaching out once — quietly rebuild your peace of mind.",
    focus: "Gentle Care",
  },
  {
    quote: "Your voice, your safety, and your recovery matter today just as much as any legal outcome.",
    focus: "Self-Worth",
  },
  {
    quote: "Progress isn't a straight line. Checking in even on tired days is an act of real courage.",
    focus: "Daily Resilience",
  },
];

export const DAILY_MICRO_ACTIVITIES: Array<{
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  kind: "body" | "checkin" | "breath" | "mind" | "rest";
}> = [
  {
    id: "water-stretch",
    title: "2-min gentle shoulder stretch & water",
    subtitle: "Unclench your jaw, drop your shoulders, and take a slow sip of water",
    duration: "2 min",
    kind: "body",
  },
  {
    id: "daily-checkin",
    title: "Complete today's daily check-in",
    subtitle: "Help your care team notice patterns early and stay connected",
    duration: "3 min",
    kind: "checkin",
  },
  {
    id: "breathing-cycle",
    title: "Practice 3 rounds of 4-4-6 calming breath",
    subtitle: "Lengthening your exhale signals safety to your nervous system",
    duration: "2 min",
    kind: "breath",
  },
  {
    id: "fresh-air",
    title: "Step outside or sit near natural daylight",
    subtitle: "Notice 5 calm sights and 3 gentle sounds around you",
    duration: "10 min",
    kind: "mind",
  },
  {
    id: "evening-release",
    title: "Evening worry release before sleep",
    subtitle: "Write down one lingering concern so your mind can rest easier",
    duration: "3 min",
    kind: "rest",
  },
];
