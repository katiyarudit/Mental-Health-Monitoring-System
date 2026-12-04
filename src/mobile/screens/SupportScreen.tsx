"use client";

import React, { useState } from "react";
import {
  PhoneCall,
  Heart,
  ShieldAlert,
  Scale,
  Wind,
  Moon,
  Users,
  Sparkles,
  Hand,
  Shield,
  MessageSquare,
  Calendar,
  Lock,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { Card, Button, Modal, SectionHeader } from "../../components/ds";
import CalmingToolkitModal from "../components/CalmingToolkitModal";
import SafetyPlanModal from "../components/SafetyPlanModal";
import type { CitizenProfile } from "../../services/users";

interface SupportArticle {
  Icon: LucideIcon;
  title: string;
  time: string;
  summary: string;
  steps: string[];
  hasBreathingCta?: boolean;
}

export default function SupportScreen({ profile = null }: { profile?: CitizenProfile | null } = {}) {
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
      Icon: PhoneCall,
      title: "Tele-MANAS mental health line",
      subtitle: "Govt. of India · 24/7 · Free · your language",
      number: "14416",
      color: "bg-critical-50 border-critical-200/80",
      iconCls: "bg-critical-100 text-critical-700",
    },
    {
      Icon: PhoneCall,
      title: "iCall counselling",
      subtitle: "TISS · Mon–Sat, 10am–8pm · Free",
      number: "9152987821",
      color: "bg-critical-50 border-critical-200/80",
      iconCls: "bg-critical-100 text-critical-700",
    },
    {
      Icon: Heart,
      title: "Women's Helpline",
      subtitle: "Ministry of WCD · 24/7",
      number: "181",
      color: "bg-navy-50 border-navy-100",
      iconCls: "bg-navy-100 text-navy-700",
    },
    {
      Icon: ShieldAlert,
      title: "Police Emergency",
      subtitle: "If you are in immediate danger",
      number: "112",
      color: "bg-critical-50 border-critical-200/80",
      iconCls: "bg-critical-100 text-critical-700",
    },
    {
      Icon: Scale,
      title: "Legal Aid Helpline",
      subtitle: "NALSA · Free Legal Aid",
      number: "15100",
      color: "bg-safe-50 border-safe-200/80",
      iconCls: "bg-safe-100 text-safe-700",
    },
  ];

  const articles: SupportArticle[] = [
    {
      Icon: Wind,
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
      Icon: Moon,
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
      Icon: Users,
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
      Icon: Scale,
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
      Icon: Sparkles,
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
    <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-navy-950">Support &amp; Help</h1>
        <p className="text-sm text-slate-600 mt-1">You are not alone. Help is always available.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Emergency CTA */}
          <div>
            <button
              onClick={() => setShowEmergency(true)}
              className="w-full bg-critical-600 hover:bg-critical-700 text-white rounded-2xl p-4 flex items-center gap-3.5 transition-smooth shadow-lg shadow-critical-600/20 cursor-pointer"
            >
              <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="text-base font-bold font-display">Emergency Help</p>
                <p className="text-xs text-rose-100">Tap if you need immediate assistance</p>
              </div>
              <ArrowRight className="w-5 h-5 ml-auto" />
            </button>
          </div>

          {/* Which help fits right now? */}
          <Card padding="md">
            <p className="text-sm font-semibold text-ink font-display">What do you need right now?</p>
            <div className="mt-3 grid gap-2">
              <a href="tel:112" className="flex items-center gap-3 rounded-xl border border-critical-200 bg-critical-50 px-3.5 py-3">
                <span className="text-lg">🚨</span>
                <span className="flex-1 text-sm font-semibold text-ink">I&apos;m in danger</span>
                <span className="text-xs font-bold text-critical-700">Call 112</span>
              </a>
              <a href="tel:14416" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3">
                <span className="text-lg">💬</span>
                <span className="flex-1 text-sm font-semibold text-ink">I need to talk to someone now</span>
                <span className="text-xs font-bold text-navy-700">Call 14416</span>
              </a>
              <button
                type="button"
                onClick={() => setShowContact(true)}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-left cursor-pointer"
              >
                <span className="text-lg">🤝</span>
                <span className="flex-1 text-sm font-semibold text-ink">I want my counsellor</span>
                <span className="text-xs font-bold text-navy-700">Contact</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setToolkitTab("grounding");
                  setShowToolkit(true);
                }}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-left cursor-pointer"
              >
                <span className="text-lg">🌿</span>
                <span className="flex-1 text-sm font-semibold text-ink">I&apos;m overwhelmed and want to calm down</span>
                <span className="text-xs font-bold text-navy-700">Ground</span>
              </button>
            </div>
          </Card>

          {profile?.trustedContactName && profile?.trustedContactPhone && (
            <Card padding="md" className="bg-navy-50/70 border-navy-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-navy-600">Your trusted person</p>
              <div className="mt-1.5 flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-navy-600 text-white font-display font-semibold flex items-center justify-center">
                  {profile.trustedContactName.charAt(0).toUpperCase()}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{profile.trustedContactName}</p>
                  <p className="text-xs text-slate-500">{profile.trustedContactPhone}</p>
                </div>
                <a href={`tel:${profile.trustedContactPhone.replace(/\s/g, "")}`} className="h-9 px-3 rounded-lg bg-navy-700 text-white text-xs font-semibold inline-flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5" /> Call
                </a>
                <a href={`sms:${profile.trustedContactPhone.replace(/\s/g, "")}`} className="h-9 px-3 rounded-lg bg-white border border-navy-200 text-navy-700 text-xs font-semibold inline-flex items-center">
                  Text
                </a>
              </div>
            </Card>
          )}

          {/* Calming & Grounding Toolkit CTA */}
          <div>
            <Card padding="md" className="bg-safe-50 border-safe-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-safe-100 text-safe-700 rounded-xl flex items-center justify-center shrink-0">
                  <Wind className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold font-display text-navy-950">Calming &amp; Grounding Toolkit</p>
                  <p className="text-xs text-slate-600">Guided breathing timer &amp; 5-4-3-2-1 grounding</p>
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
                  <Wind className="w-3.5 h-3.5" />
                  Breathing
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
                  <Hand className="w-3.5 h-3.5" />
                  5-4-3-2-1
                </Button>
              </div>
            </Card>
          </div>

          {/* Personal Safety Plan */}
          <div>
            <Card padding="md" className="bg-white border-slate-200/80" hoverable onClick={() => setShowSafetyPlan(true)}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-navy-50 text-navy-700 rounded-xl flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold font-display text-navy-950">Personal Safety Plan</p>
                    <p className="text-xs text-slate-600">Trusted contact, safe place &amp; quick call</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-navy-700 bg-navy-50 px-3 py-1.5 rounded-xl shrink-0">
                  Open <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Card>
          </div>

          {/* Counsellor card */}
          <div>
            <Card padding="md" className="bg-navy-50/70 border-navy-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-navy-700 rounded-xl flex items-center justify-center text-white font-bold font-display text-base">
                  MI
                </div>
                <div>
                  <p className="text-sm font-bold font-display text-navy-950">Dr. Meera Iyer</p>
                  <p className="text-xs text-slate-600">Your Assigned Counsellor</p>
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
                  <PhoneCall className="w-4 h-4" />
                  Call Now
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
                  <MessageSquare className="w-4 h-4" />
                  Message
                </Button>
              </div>
              <p className="text-xs text-slate-500 mt-2.5 text-center">
                Next scheduled session: Fri, Sep 6 at 11:00 AM
              </p>
            </Card>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Crisis resources */}
          <div>
            <SectionHeader title="Crisis Resources" subtitle="Free and confidential helplines" />
            <div className="space-y-2">
              {resources.map(({ Icon, title, subtitle, number, color, iconCls }) => (
                <Card key={number} padding="md" className={color} hoverable>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconCls}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-navy-950 font-display">{title}</p>
                        <p className="text-xs text-slate-600">{subtitle}</p>
                      </div>
                    </div>
                    <a
                      href={`tel:${number}`}
                      className="shrink-0 font-mono-data text-xs font-bold text-navy-800 bg-white px-3 py-1.5 rounded-xl border border-navy-200 hover:bg-navy-700 hover:text-white transition-smooth"
                    >
                      {number}
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Self-help */}
          <div>
            <SectionHeader title="Self-care Resources" subtitle="Guides and coping exercises" />
            <div className="space-y-2">
              {articles.map((a) => {
                const Icon = a.Icon;
                return (
                  <Card key={a.title} padding="md" hoverable onClick={() => setActiveArticle(a)}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 text-navy-700 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-navy-950 font-display truncate">{a.title}</p>
                        <p className="text-xs text-slate-500">{a.time}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Case info */}
          <div>
            <Card padding="md" className="border-slate-200/80 bg-white">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Your Case</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-slate-500">Case Number</span>
                  <span className="text-xs font-mono-data font-semibold text-navy-800">MH-2026-0041</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-slate-500">Court</span>
                  <span className="text-xs font-semibold text-navy-950">Family Court, Mumbai</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-slate-500">Next Hearing</span>
                  <span className="text-xs font-semibold text-risk-700">Sep 18, 2026</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCaseSummary(true)}
                className="inline-flex items-center gap-1 text-xs text-navy-700 font-semibold mt-3 hover:underline cursor-pointer"
              >
                <span>View full case details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Card>
          </div>

          {/* Privacy note */}
          <div>
            <Card padding="md" className="bg-navy-950 border-0 text-white">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 text-safe-400 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold font-display mb-1">Your Privacy is Protected</p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your check-ins and personal details are encrypted. Only your assigned counsellor can view your summaries, and nothing is shared without explicit consent.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Emergency Modal */}
      <Modal open={showEmergency} onClose={() => setShowEmergency(false)} title="Emergency Help">
        <div className="space-y-3">
          <Card padding="md" className="bg-critical-50 border-critical-200">
            <p className="text-sm font-semibold text-critical-700 mb-1.5">If you are in immediate danger:</p>
            <a href="tel:112" className="flex items-center justify-between">
              <span className="text-base font-bold text-critical-700">Police Emergency</span>
              <span className="font-mono-data text-xl font-bold text-critical-700 bg-critical-100 px-3 py-1 rounded-xl">
                112
              </span>
            </a>
          </Card>
          {resources.map(({ Icon, title, subtitle, number, iconCls }) => (
            <a
              key={number}
              href={`tel:${number}`}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-smooth"
            >
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconCls}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-navy-950">{title}</p>
                  <p className="text-xs text-slate-500">{subtitle}</p>
                </div>
              </div>
              <span className="font-mono-data text-sm font-bold text-navy-800">{number}</span>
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
            <div className="w-12 h-12 bg-navy-700 rounded-xl flex items-center justify-center text-white font-bold font-display">
              MI
            </div>
            <div>
              <p className="font-bold font-display text-navy-950">Dr. Meera Iyer</p>
              <p className="text-xs text-slate-600">Clinical Psychologist · Mumbai</p>
            </div>
          </div>

          {contactConfirmation && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-safe-50 border border-safe-200 text-xs font-semibold text-safe-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{contactConfirmation}</span>
            </div>
          )}

          {contactAction === "menu" && (
            <>
              <p className="text-sm text-slate-600">Choose how you would like to reach out:</p>
              <div className="space-y-2">
                <a
                  href="tel:+912212345678"
                  className="flex items-center gap-3 p-3 bg-safe-50 border border-safe-200/70 rounded-xl hover:bg-safe-100/70 transition-smooth"
                >
                  <PhoneCall className="w-5 h-5 text-safe-700 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-navy-950">Call Directly</p>
                    <p className="text-xs text-slate-600">Mon–Fri, 9 AM – 6 PM</p>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setContactConfirmation(null);
                    setContactAction("message");
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/70 rounded-xl hover:bg-slate-100 transition-smooth text-left cursor-pointer"
                >
                  <MessageSquare className="w-5 h-5 text-navy-700 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-navy-950">Send a Message</p>
                    <p className="text-xs text-slate-600">Response within 2 hours</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setContactConfirmation(null);
                    setContactAction("book");
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/70 rounded-xl hover:bg-slate-100 transition-smooth text-left cursor-pointer"
                >
                  <Calendar className="w-5 h-5 text-navy-700 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-navy-950">Book a Session</p>
                    <p className="text-xs text-slate-600">Next available: Sep 6, 11:00 AM</p>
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
              <label className="block text-xs font-semibold text-slate-600">
                Message to Dr. Meera Iyer
              </label>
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
                    className={`p-3 rounded-xl border text-left text-xs font-bold transition-smooth cursor-pointer ${
                      selectedSessionSlot === slot
                        ? "border-navy-600 bg-navy-50 text-navy-950"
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

          <Button variant="outline" fullWidth onClick={() => setShowContact(false)}>
            Close
          </Button>
        </div>
      </Modal>

      <CalmingToolkitModal
        open={showToolkit}
        onClose={() => setShowToolkit(false)}
        initialTab={toolkitTab}
      />

      <SafetyPlanModal open={showSafetyPlan} onClose={() => setShowSafetyPlan(false)} />

      {/* Article Reader Modal */}
      <Modal
        open={!!activeArticle}
        onClose={() => setActiveArticle(null)}
        title={activeArticle ? activeArticle.title : "Self-care Guide"}
        maxWidth="max-w-md"
      >
        {activeArticle && (
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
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
                <Wind className="w-4 h-4" />
                Launch Guided Breathing Timer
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
        title="Your Case Details"
        maxWidth="max-w-md"
      >
        <div className="space-y-3">
          <Card padding="md" className="bg-slate-50 border-slate-200 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Case Number</span>
              <span className="font-mono-data font-bold text-navy-950">MH-2026-0041</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Case Category</span>
              <span className="font-semibold text-navy-950">Domestic Violence Support</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Court</span>
              <span className="font-semibold text-navy-950">Family Court, Mumbai</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Next Hearing</span>
              <span className="font-bold text-risk-700">Sep 18, 2026</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Assigned Counsellor</span>
              <span className="font-semibold text-navy-950">Dr. Meera Iyer</span>
            </div>
          </Card>
          <p className="text-xs text-slate-600 leading-relaxed">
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
