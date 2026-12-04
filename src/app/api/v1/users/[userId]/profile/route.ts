import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { getAuthorizedCitizen, serializeAuthUser } from '@/lib/citizen';
import { Alert, Case } from '@/models';

const list = z.array(z.string().trim().max(60)).max(12);

const profileSchema = z.object({
  nickname: z.string().trim().max(40).optional(),
  ageRange: z.string().max(20).optional(),
  gender: z.string().max(30).optional(),
  language: z.string().max(30).optional(),
  goals: list.optional(),
  stressors: list.optional(),
  sleep: z.string().max(30).optional(),
  phq4: z.array(z.number().int().min(0).max(3)).length(4).optional(),
  supportPeople: list.optional(),
  trustedContactName: z.string().trim().max(60).optional(),
  trustedContactPhone: z.string().trim().max(20).regex(/^[+\d\s-]*$/, 'Phone can only contain digits').optional(),
  hearingDate: z.string().max(20).nullable().optional(),
  copingPrefs: list.optional(),
  checkInTime: z.string().max(20).optional(),
  complete: z.boolean().optional(),
});

type Ctx = { params: Promise<{ userId: string }> };

export async function GET(req: NextRequest, context: Ctx) {
  await connectDB();
  const { userId } = await context.params;
  const auth = await getAuthorizedCitizen(req, userId);
  if (auth.error) return auth.error;
  return NextResponse.json(serializeAuthUser(auth.user));
}

export async function PUT(req: NextRequest, context: Ctx) {
  try {
    await connectDB();
    const { userId } = await context.params;
    const auth = await getAuthorizedCitizen(req, userId);
    if (auth.error) return auth.error;

    const parsed = profileSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ detail: parsed.error.issues[0]?.message || 'Invalid profile' }, { status: 400 });
    }
    const { complete, language, ...profile } = parsed.data;
    const user = auth.user;
    user.profile = { ...(user.profile || {}), ...profile };
    if (language) user.language = language;
    if (complete) {
      user.onboardingCompleted = true;
      user.profile.completedAt = new Date().toISOString();
    }
    user.markModified('profile');
    await user.save();

    // A baseline PHQ-4 of 6+ (moderate) or 9+ (severe) asks the assigned counsellor to reach out.
    const phqTotal = profile.phq4?.reduce((a, b) => a + b, 0);
    if (complete && phqTotal !== undefined && phqTotal >= 6 && user.caseId) {
      const caseDoc = await Case.findById(user.caseId);
      if (caseDoc) {
        const severe = phqTotal >= 9;
        await Alert.create({
          caseId: caseDoc._id,
          caseNumber: caseDoc.caseNumber,
          severity: severe ? 'high' : 'moderate',
          type: 'ONBOARDING_SCREEN',
          title: severe ? 'High distress on first screening' : 'Elevated distress on first screening',
          message: `Baseline PHQ-4 score ${phqTotal}/12 during onboarding.`,
          aiExplanation: 'PHQ-4 ≥ 6 suggests moderate and ≥ 9 severe anxiety/depression symptoms. This is a screen, not a diagnosis.',
          recommendedActions: ['Call within 24 hours', 'Review or build a safety plan together'],
          isRead: false,
          isResolved: false,
        }).catch((e) => console.error('Onboarding alert failed', e));
      }
    }
    return NextResponse.json(serializeAuthUser(user));
  } catch (err) {
    console.error('Update profile error:', err);
    return NextResponse.json({ detail: 'Could not save your answers' }, { status: 500 });
  }
}
