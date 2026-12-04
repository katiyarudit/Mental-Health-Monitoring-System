import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { hashPassword } from '@/lib/auth';
import {
  Alert,
  Case,
  CaseNote,
  CheckIn,
  ConsentLog,
  Counsellor,
  Hearing,
  Notification,
  User,
} from '@/models';

function loadEnvFiles() {
  for (const filename of ['.env.local', '.env']) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

async function seed() {
  loadEnvFiles();
  await connectDB();

  await Promise.all([
    ConsentLog.deleteMany({}),
    Notification.deleteMany({}),
    CaseNote.deleteMany({}),
    Hearing.deleteMany({}),
    Alert.deleteMany({}),
    CheckIn.deleteMany({}),
    Case.deleteMany({}),
    User.deleteMany({}),
    Counsellor.deleteMany({}),
  ]);

  const passwordHash = await hashPassword('password123');
  const counsellor = await Counsellor.create({
    externalId: '00000000-0000-0000-0000-000000000001',
    email: 'dr.meera.iyer@wcd.gov.in',
    passwordHash,
    name: 'Dr. Meera Iyer',
    title: 'Senior Counsellor',
    city: 'Mumbai',
    isActive: true,
  });

  const usersSeed = [
    { externalId: '11111111-1111-1111-1111-111111111111', email: 'priya.sharma@mindsafe.org', passwordHash, phone: '+919876543210', name: 'Priya Sharma', age: 28, language: 'English', consentGiven: true },
    { externalId: '22222222-2222-2222-2222-222222222222', email: 'kavitha.reddy@mindsafe.org', passwordHash, phone: '+919876543211', name: 'Kavitha Reddy', age: 34, language: 'Telugu', consentGiven: true },
    { externalId: '33333333-3333-3333-3333-333333333333', email: 'lakshmi.patel@mindsafe.org', passwordHash, phone: '+919876543212', name: 'Lakshmi Patel', age: 22, language: 'Tamil', consentGiven: true },
    { externalId: '44444444-4444-4444-4444-444444444444', email: 'sunita.devi@mindsafe.org', passwordHash, phone: '+919876543213', name: 'Sunita Devi', age: 45, language: 'Hindi', consentGiven: true },
    { externalId: '55555555-5555-5555-5555-555555555555', email: 'anjali.bose@mindsafe.org', passwordHash, phone: '+919876543214', name: 'Anjali Bose', age: 31, language: 'Bengali', consentGiven: true },
    { externalId: '66666666-6666-6666-6666-666666666666', email: 'rekha.gupta@mindsafe.org', passwordHash, phone: '+919876543215', name: 'Rekha Gupta', age: 38, language: 'Hindi', consentGiven: true },
  ];

  const users = await User.insertMany(
    usersSeed.map((u) => ({ ...u, consentDate: new Date() }))
  );

  const casesSeed = [
    { caseNumber: 'MH-2026-0041', victimId: users[0]._id, counsellorId: counsellor._id, caseType: 'Domestic Violence', court: 'Family Court Mumbai', riskScore: 78, riskLevel: 'high' as const, status: 'active' as const, city: 'Mumbai', nextHearingDate: new Date('2026-09-18'), streak: 12, totalSessions: 34, trend: 'worsening' as const },
    { caseNumber: 'MH-2026-0028', victimId: users[1]._id, counsellorId: counsellor._id, caseType: 'Sexual Violence', court: 'Sessions Court Bengaluru', riskScore: 41, riskLevel: 'moderate' as const, status: 'active' as const, city: 'Bengaluru', nextHearingDate: new Date('2026-09-25'), streak: 28, totalSessions: 51, trend: 'improving' as const },
    { caseNumber: 'MH-2026-0015', victimId: users[2]._id, counsellorId: counsellor._id, caseType: 'Domestic Violence', court: 'Family Court Chennai', riskScore: 92, riskLevel: 'critical' as const, status: 'active' as const, city: 'Chennai', nextHearingDate: new Date('2026-09-10'), streak: 3, totalSessions: 18, trend: 'worsening' as const },
    { caseNumber: 'MH-2026-0037', victimId: users[3]._id, counsellorId: counsellor._id, caseType: 'Harassment', court: 'High Court Jaipur', riskScore: 23, riskLevel: 'stable' as const, status: 'monitoring' as const, city: 'Jaipur', nextHearingDate: new Date('2026-10-02'), streak: 45, totalSessions: 67, trend: 'stable' as const },
    { caseNumber: 'MH-2026-0043', victimId: users[4]._id, counsellorId: counsellor._id, caseType: 'Domestic Violence', court: 'Family Court Kolkata', riskScore: 65, riskLevel: 'moderate' as const, status: 'active' as const, city: 'Kolkata', nextHearingDate: new Date('2026-09-22'), streak: 8, totalSessions: 22, trend: 'worsening' as const },
    { caseNumber: 'MH-2026-0051', victimId: users[5]._id, counsellorId: counsellor._id, caseType: 'Sexual Violence', court: 'Sessions Court Lucknow', riskScore: 55, riskLevel: 'moderate' as const, status: 'active' as const, city: 'Lucknow', nextHearingDate: new Date('2026-09-30'), streak: 15, totalSessions: 39, trend: 'stable' as const },
  ];

  const cases = await Case.insertMany(casesSeed);

  await Promise.all(
    users.map((u, idx) =>
      User.updateOne({ _id: u._id }, { $set: { caseId: cases[idx]._id } })
    )
  );

  await Alert.insertMany([
    {
      caseId: cases[2]._id,
      caseNumber: cases[2].caseNumber,
      severity: 'critical',
      type: 'Distress Spike',
      title: 'Distress Spike Detected',
      message: 'Distress Spike Detected — Lakshmi, critical, surged 68->92',
      aiExplanation: 'Elevated sleep disruption and pre-hearing anxiety detected across recent check-ins.',
      recommendedActions: ['Contact beneficiary immediately', 'Safety protocol review'],
      isRead: false,
      isResolved: false,
    },
    {
      caseId: cases[0]._id,
      caseNumber: cases[0].caseNumber,
      severity: 'high',
      type: 'Missed Check-in',
      title: 'Missed Check-in',
      message: 'Missed Check-in — Priya, high, 2 days missed',
      aiExplanation: 'Two consecutive missed check-ins following declining trend.',
      recommendedActions: ['Schedule counselling session'],
      isRead: false,
      isResolved: false,
    },
    {
      caseId: cases[4]._id,
      caseNumber: cases[4].caseNumber,
      severity: 'moderate',
      type: 'Trend Decline',
      title: 'Trend Decline',
      message: 'Trend Decline — Anjali, moderate, 7-day score +18',
      isRead: true,
      isResolved: false,
    },
    {
      caseId: cases[5]._id,
      caseNumber: cases[5].caseNumber,
      severity: 'moderate',
      type: 'Pre-hearing Anxiety',
      title: 'Pre-hearing Anxiety',
      message: 'Pre-hearing Anxiety — Rekha, moderate, hearing in 5 days',
      isRead: true,
      isResolved: false,
    },
    {
      caseId: cases[1]._id,
      caseNumber: cases[1].caseNumber,
      severity: 'low',
      type: 'Routine Reminder',
      title: 'Routine Reminder',
      message: 'Routine Reminder — Kavitha, low, overdue 6h',
      isRead: true,
      isResolved: true,
      resolvedBy: counsellor._id,
      resolvedAt: new Date(),
    },
  ]);

  await Hearing.insertMany(
    cases.map((c) => ({
      caseId: c._id,
      hearingDate: c.nextHearingDate || new Date('2026-09-18'),
      hearingType: 'Scheduled Court Hearing',
      court: c.court,
      notes: 'Pre-hearing supportive check-in recommended 48 hours prior.',
    }))
  );

  await CheckIn.insertMany([
    {
      userId: users[0]._id,
      caseId: cases[0]._id,
      mode: 'questionnaire',
      mood: 'negative',
      domainScores: [
        { domain: 'mood', score: 8 },
        { domain: 'sleep', score: 7 },
        { domain: 'safety', score: 5 },
        { domain: 'social_support', score: 5 },
        { domain: 'legal_anxiety', score: 9 },
      ],
      rawScore: 34,
      wellbeingScore: 32,
      riskScore: 68,
      riskLevel: 'high',
      durationSeconds: 185,
    },
    {
      userId: users[0]._id,
      caseId: cases[0]._id,
      mode: 'voice',
      mood: 'anxious',
      domainScores: [
        { domain: 'mood', score: 8 },
        { domain: 'sleep', score: 8 },
        { domain: 'safety', score: 6 },
        { domain: 'social_support', score: 7 },
        { domain: 'legal_anxiety', score: 10 },
      ],
      rawScore: 39,
      wellbeingScore: 22,
      riskScore: 78,
      riskLevel: 'critical',
      durationSeconds: 240,
    },
    {
      userId: users[2]._id,
      caseId: cases[2]._id,
      mode: 'questionnaire',
      mood: 'negative',
      domainScores: [
        { domain: 'mood', score: 9 },
        { domain: 'sleep', score: 9 },
        { domain: 'safety', score: 9 },
        { domain: 'social_support', score: 9 },
        { domain: 'legal_anxiety', score: 10 },
      ],
      rawScore: 46,
      wellbeingScore: 8,
      riskScore: 92,
      riskLevel: 'critical',
      durationSeconds: 160,
    },
  ]);

  await CaseNote.create({
    caseId: cases[0]._id,
    counsellorId: counsellor._id,
    content: 'Pre-hearing coping plan reviewed with beneficiary. Follow-up scheduled.',
  });

  await Notification.insertMany([
    {
      userId: users[0]._id,
      type: 'hearing_reminder',
      title: 'Hearing Reminder',
      message: 'Your next court hearing is coming up on Sep 18. Support resources are ready.',
      isRead: false,
    },
    {
      userId: users[0]._id,
      type: 'counsellor_message',
      title: 'Message from Dr. Meera',
      message: 'Hello Priya, checking in ahead of Friday. Let us know if you want a call.',
      isRead: true,
    },
    {
      userId: users[0]._id,
      type: 'check_in',
      title: 'Check-in Complete',
      message: 'Your weekly wellbeing summary is available in My Progress.',
      isRead: true,
    },
  ]);

  console.log('Seeded MindSafe MongoDB database:');
  console.log('  Counsellor login: dr.meera.iyer@wcd.gov.in / password123');
  console.log('  Users:', users.length, '| Cases:', cases.length);

  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
