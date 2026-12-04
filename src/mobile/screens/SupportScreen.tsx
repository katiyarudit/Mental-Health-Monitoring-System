"use client";

import React, { useState } from "react";
import { Card, Button, Modal, SectionHeader } from "../../components/ds";
import CalmingToolkitModal from "../components/CalmingToolkitModal";
import SafetyPlanModal from "../components/SafetyPlanModal";

interface SupportArticle {
  emoji: string;
  title: string;
  time: string;
  summary: string;
  steps: string[];
  hasBreathingCta?: boolean;
}

export default function SupportScreen() {
  const [showEmergency, setShowEmergency] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showToolkit, setShowToolkit] = useState(false);
  const [showSafetyPlan, setShowSafetyPlan] = useState(false);
  const [showCaseSummary, setShowCaseSummary] = useState(false);
  const [activeArticle, setActiveArticle] = useState<SupportArticle | null>(null);
  const [toolkitTab, setToolkitTab] = useState<"breathing" | "grounding">("breathing");
  const [contactAction, setContactAction] = useState<"menu" | "message" | "book">("menu");
  const [messageText, setMessageText] = useState("");
  const [selectedSessionSlot, setSelectedSessionSlot] = useState("Fri, Sep 6 · 11:00 AM");
  const [contactConfirmation, setContactConfirmation] = useState<string | null>(null);

  const resources = [
    {
      emoji: "📞",
      title: "National Crisis Helpline",
      subtitle: "iCall · 24/7 · Free",
      number: "9152987821",
      color: "bg-critical-50 border-critical-100",
    },
    {
      emoji: "🌸",
      title: "Women's Helpline",
      subtitle: "Ministry of WCD · 24/7",
      number: "181",
      color: "bg-navy-50 border-navy-100",
    },
    {
      emoji: "🆘",
      title: "Police Emergency",
      subtitle: "If you are in immediate danger",
      number: "112",
      color: "bg-critical-50 border-critical-100",
    },
    {
      emoji: "⚖️",
      title: "Legal Aid Helpline",
      subtitle: "NALSA · Free Legal Aid",
      number: "15100",
      color: "bg-safe-50 border-safe-100",
    },
  ];

  const articles: SupportArticle[] = [
    {
      emoji: "🧘",
      title: "Simple Breathing Exercises",
      time: "3 min read",
      summary: "Slowing your exhale activates your body's natural calming response during acute stress or panic.",
      steps: [
        "Sit comfortably with both feet resting flat on the floor.",
        "Inhale gently through your nose for 4 seconds.",
        "Hold softly for 4 seconds, then exhale slowly for 6 seconds.",
      ],
      hasBreathingCta: true,
    },
    {
      emoji: "😴",
      title: "Improving Sleep During Stressful Times",
      time: "5 min read",
      summary: "Court dates and uncertainty often disrupt sleep. Small evening routines can help your nervous system wind down.",
      steps: [
        "Keep a consistent wind-down cue 30 minutes before bed (warm water, dim light).",
        "Write down tomorrow's worry on paper so you don't carry it into sleep.",
        "Try 5-4-3-2-1 sensory grounding if you wake up feeling anxious.",
      ],
    },
    {
      emoji: "🤝",
      title: "Talking to Someone You Trust",
      time: "4 min read",
      summary: "You do not have to share every legal detail to ask someone for support and companionship.",
      steps: [
        "Choose one person from your Personal Safety Plan who makes you feel heard.",
        "Start small: 'Today feels heavy — could we talk for 10 minutes?'",
        "Reach out to your assigned counsellor anytime via the Support tab.",
      ],
    },
    {
      emoji: "⚖️",
      title: "Understanding Your Legal Rights",
      time: "6 min read",
      summary: "Knowing what to expect before a hearing reduces fear of the unknown and helps you feel prepared.",
      steps: [
        "You are entitled to free legal aid through NALSA (15100) and state legal services.",
        "Ask your counsellor or legal advocate for a pre-hearing walkthrough 48 hours beforehand.",
        "Keep copies of protection orders and hearing notices in a safe place.",
      ],
    },
    {
      emoji: "💪",
      title: "Building Resilience Day by Day",
      time: "4 min read",
      summary: "Recovery is not linear. Small daily check-ins help notice patterns early and celebrate steady steps.",
      steps: [
        "Acknowledge one small thing you handled today, however modest.",
        "Notice early warning signs (sleep loss, tension) without judging yourself.",
        "Use MindSafe's calming toolkit whenever court stress builds up.",
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Header */}
      <div className="px-5 pt-5">
        <h1 className="text-2xl font-bold font-display text-navy-900">Support & Help</h1>
        <p className="text-sm text-slate-500 mt-1">You are not alone. Help is always available.</p>
      </div>

      {/* Emergency CTA */}
      <div className="px-5">
        <button
          onClick={() => setShowEmergency(true)}
          className="w-full bg-critical-600 hover:bg-critical-700 text-white rounded-2xl p-5 flex items-center gap-4 transition-smooth shadow-lg shadow-critical-200/50"
        >
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl shrink-0">
            🆘
          </div>
          <div className="text-left">
            <p className="text-lg font-bold font-display">Emergency Help</p>
            <p className="text-sm text-critical-100">Tap if you need immediate assistance</p>
          </div>
          <span className="ml-auto text-2xl">→</span>
        </button>
      </div>

      {/* Calming & Grounding Toolkit CTA */}
      <div className="px-5">
        <Card padding="md" className="bg-safe-50 border-safe-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 bg-safe-100 rounded-xl flex items-center justify-center text-2xl shrink-0">
              🌿
            </div>
            <div>
              <p className="text-sm font-bold font-display text-navy-900">Calming &amp; Grounding Toolkit</p>
              <p className="text-xs text-slate-600">Guided breathing timer &amp; 5-4-3-2-1 sensory grounding</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              onClick={() => {
                setToolkitTab("breathing");
                setShowToolkit(true);
              }}
            >
              🌬️ Breathing Timer
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                setToolkitTab("grounding");
                setShowToolkit(true);
              }}
            >
              ✋ 5-4-3-2-1 Grounding
            </Button>
          </div>
        </Card>
      </div>

      {/* Personal Safety Plan */}
      <div className="px-5">
        <Card padding="md" className="bg-white border-slate-200" hoverable onClick={() => setShowSafetyPlan(true)}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-navy-50 rounded-xl flex items-center justify-center text-2xl shrink-0">
                🛡️
              </div>
              <div>
                <p className="text-sm font-bold font-display text-navy-900">Personal Safety Plan</p>
                <p className="text-xs text-slate-500">Trusted contact, safe place &amp; quick call shortcut</p>
              </div>
            </div>
            <span className="text-xs font-bold text-navy-700 bg-navy-50 px-3 py-1.5 rounded-xl">Open →</span>
          </div>
        </Card>
      </div>

      {/* Counsellor card */}
      <div className="px-5">
        <Card padding="md" className="bg-navy-50 border-navy-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-navy-700 rounded-xl flex items-center justify-center text-white font-bold font-display text-lg">
              MI
            </div>
            <div>
              <p className="text-sm font-bold font-display text-navy-900">Dr. Meera Iyer</p>
              <p className="text-xs text-slate-500">Your Assigned Counsellor</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-safe-500" />
                <span className="text-xs text-safe-700 font-semibold">Available today</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              onClick={() => {
                setContactAction("menu");
                setContactConfirmation(null);
                setShowContact(true);
              }}
            >
              📞 Call Now
            </Button>
            <Button
              variant="secondary"
              size="md"
              className="flex-1"
              onClick={() => {
                setContactAction("message");
                setContactConfirmation(null);
                setShowContact(true);
              }}
            >
              💬 Message
            </Button>
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Next scheduled session: Fri, Sep 6 at 11:00 AM
          </p>
        </Card>
      </div>

      {/* Crisis resources */}
      <div className="px-5">
        <SectionHeader title="Crisis Resources" subtitle="Free and confidential helplines" />
        <div className="space-y-2">
          {resources.map((r) => (
            <Card key={r.number} padding="md" className={r.color} hoverable>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{r.emoji}</span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900 font-display">{r.title}</p>
                    <p className="text-xs text-slate-500">{r.subtitle}</p>
                  </div>
                </div>
                <a
                  href={`tel:${r.number}`}
                  className="shrink-0 font-mono-data text-sm font-bold text-navy-700 bg-white px-3 py-1.5 rounded-xl border border-navy-100 hover:bg-navy-700 hover:text-white transition-smooth"
                >
                  {r.number}
                </a>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Self-help */}
      <div className="px-5">
        <SectionHeader title="Self-care Resources" subtitle="Articles and exercises to help you" />
        <div className="space-y-2">
          {articles.map((a) => (
            <Card key={a.title} padding="md" hoverable onClick={() => setActiveArticle(a)} className="hover:bg-slate-50">
              <div className="flex items-center gap-3">
                <span className="text-xl">{a.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-navy-900 font-display">{a.title}</p>
                  <p className="text-xs text-slate-400">{a.time}</p>
                </div>
                <span className="text-slate-300 text-lg">→</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Case info */}
      <div className="px-5">
        <Card padding="md" className="border-slate-100 bg-slate-50">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Your Case</p>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-xs text-slate-500">Case Number</span>
              <span className="text-xs font-mono-data font-semibold text-navy-700">MH-2026-0041</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-slate-500">Court</span>
              <span className="text-xs font-semibold text-navy-900">Family Court, Mumbai</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-slate-500">Next Hearing</span>
              <span className="text-xs font-semibold text-risk-700">Sep 18, 2026</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowCaseSummary(true)}
            className="text-xs text-navy-700 font-semibold mt-3 hover:underline"
          >
            View full case details →
          </button>
        </Card>
      </div>

      {/* Privacy note */}
      <div className="px-5">
        <Card padding="md" className="bg-navy-950 border-0 text-white">
          <div className="flex items-start gap-3">
            <span className="text-xl mt-0.5">🔐</span>
            <div>
              <p className="text-sm font-bold font-display mb-1">Your Privacy is Protected</p>
              <p className="text-xs text-navy-300 leading-relaxed">
                All your check-in data, voice recordings, and personal information are encrypted and stored securely. Only your assigned counsellor can access your records. Your data is never sold or shared without your explicit consent.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Emergency Modal */}
      <Modal open={showEmergency} onClose={() => setShowEmergency(false)} title="🆘 Emergency Help">
        <div className="space-y-3">
          <Card padding="md" className="bg-critical-50 border-critical-200">
            <p className="text-sm font-semibold text-critical-800 mb-1">If you are in immediate danger:</p>
            <a href="tel:112" className="flex items-center justify-between">
              <span className="text-base font-bold text-critical-700">Police Emergency</span>
              <span className="font-mono-data text-xl font-bold text-critical-700 bg-critical-100 px-3 py-1.5 rounded-xl">112</span>
            </a>
          </Card>
          {resources.map((r) => (
            <a key={r.number} href={`tel:${r.number}`} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-smooth">
              <div className="flex items-center gap-2">
                <span className="text-lg">{r.emoji}</span>
                <div>
                  <p className="text-sm font-semibold text-navy-900">{r.title}</p>
                  <p className="text-xs text-slate-500">{r.subtitle}</p>
                </div>
              </div>
              <span className="font-mono-data text-sm font-bold text-navy-700">{r.number}</span>
            </a>
          ))}
          <Button variant="outline" fullWidth size="md" onClick={() => setShowEmergency(false)}>
            Close
          </Button>
        </div>
      </Modal>

      {/* Contact Modal */}
      <Modal
        open={showContact}
        onClose={() => {
          setShowContact(false);
          setContactAction("menu");
          setContactConfirmation(null);
        }}
        title="Contact Your Counsellor"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-navy-50 rounded-xl">
            <div className="w-12 h-12 bg-navy-700 rounded-xl flex items-center justify-center text-white font-bold">MI</div>
            <div>
              <p className="font-bold font-display text-navy-900">Dr. Meera Iyer</p>
              <p className="text-xs text-slate-500">Clinical Psychologist · Mumbai</p>
            </div>
          </div>

          {contactConfirmation && (
            <div className="p-3 rounded-xl bg-safe-50 border border-safe-200 text-xs font-semibold text-safe-800">
              ✅ {contactConfirmation}
            </div>
          )}

          {contactAction === "menu" && (
            <>
              <p className="text-sm text-slate-600">Choose how you would like to reach out:</p>
              <div className="space-y-2">
                <a href="tel:+912212345678" className="flex items-center gap-3 p-3 bg-safe-50 rounded-xl hover:bg-safe-100 transition-smooth">
                  <span className="text-xl">📞</span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">Call Directly</p>
                    <p className="text-xs text-slate-500">Mon–Fri, 9 AM – 6 PM</p>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setContactConfirmation(null);
                    setContactAction("message");
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-smooth text-left"
                >
                  <span className="text-xl">💬</span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">Send a Message</p>
                    <p className="text-xs text-slate-500">Response within 2 hours</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setContactConfirmation(null);
                    setContactAction("book");
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-smooth text-left"
                >
                  <span className="text-xl">📅</span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">Book a Session</p>
                    <p className="text-xs text-slate-500">Next available: Sep 6, 11:00 AM</p>
                  </div>
                </button>
              </div>
            </>
          )}

          {contactAction === "message" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!messageText.trim()) return;
                setContactConfirmation("Your encrypted message has been queued for Dr. Meera Iyer.");
                setMessageText("");
                setContactAction("menu");
              }}
              className="space-y-3"
            >
              <label className="block text-xs font-semibold text-slate-600">Message to Dr. Meera Iyer</label>
              <textarea
                rows={3}
                required
                placeholder="Share how you are feeling or request a callback..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-300"
              />
              <div className="flex gap-2">
                <Button type="submit" variant="primary" size="md" className="flex-1">
                  Send Message
                </Button>
                <Button type="button" variant="outline" size="md" onClick={() => setContactAction("menu")}>
                  Back
                </Button>
              </div>
            </form>
          )}

          {contactAction === "book" && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-600">Select a preferred counselling slot:</p>
              <div className="grid grid-cols-1 gap-2">
                {["Fri, Sep 6 · 11:00 AM", "Sat, Sep 7 · 3:00 PM", "Mon, Sep 9 · 10:30 AM"].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSessionSlot(slot)}
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-smooth ${
                      selectedSessionSlot === slot
                        ? "border-navy-600 bg-navy-50 text-navy-900"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="flex-1"
                  onClick={() => {
                    setContactConfirmation(`Session request confirmed for ${selectedSessionSlot}.`);
                    setContactAction("menu");
                  }}
                >
                  Confirm Slot
                </Button>
                <Button type="button" variant="outline" size="md" onClick={() => setContactAction("menu")}>
                  Back
                </Button>
              </div>
            </div>
          )}

          <Button variant="outline" fullWidth onClick={() => setShowContact(false)}>Close</Button>
        </div>
      </Modal>

      <CalmingToolkitModal
        open={showToolkit}
        onClose={() => setShowToolkit(false)}
        initialTab={toolkitTab}
      />

      <SafetyPlanModal
        open={showSafetyPlan}
        onClose={() => setShowSafetyPlan(false)}
      />

      {/* Article Reader Modal */}
      <Modal
        open={!!activeArticle}
        onClose={() => setActiveArticle(null)}
        title={activeArticle ? `${activeArticle.emoji} ${activeArticle.title}` : "Self-care Guide"}
        maxWidth="max-w-md"
      >
        {activeArticle && (
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {activeArticle.time}
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{activeArticle.summary}</p>
            <div className="space-y-2">
              {activeArticle.steps.map((step, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="w-5 h-5 rounded-full bg-navy-700 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
            {activeArticle.hasBreathingCta && (
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  setActiveArticle(null);
                  setToolkitTab("breathing");
                  setShowToolkit(true);
                }}
              >
                🌬️ Launch Guided Breathing Timer
              </Button>
            )}
            <Button variant="outline" fullWidth onClick={() => setActiveArticle(null)}>
              Close
            </Button>
          </div>
        )}
      </Modal>

      {/* Case Summary Modal */}
      <Modal
        open={showCaseSummary}
        onClose={() => setShowCaseSummary(false)}
        title="⚖️ Your Case Details"
        maxWidth="max-w-md"
      >
        <div className="space-y-3">
          <Card padding="md" className="bg-slate-50 border-slate-200 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Case Number</span>
              <span className="font-mono-data font-bold text-navy-900">MH-2026-0041</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Case Category</span>
              <span className="font-semibold text-navy-900">Domestic Violence Support</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Court</span>
              <span className="font-semibold text-navy-900">Family Court, Mumbai</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Next Hearing</span>
              <span className="font-bold text-risk-700">Sep 18, 2026</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Assigned Counsellor</span>
              <span className="font-semibold text-navy-900">Dr. Meera Iyer</span>
            </div>
          </Card>
          <p className="text-xs text-slate-500 leading-relaxed">
            Pre-hearing check-ins and counsellor outreach are automatically coordinated before upcoming court dates.
          </p>
          <Button variant="primary" fullWidth onClick={() => setShowCaseSummary(false)}>
            Close
          </Button>
        </div>
      </Modal>
    </div>
  );
}
