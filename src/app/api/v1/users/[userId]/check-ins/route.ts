import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { findUserByIdOrExternal } from '@/lib/auth';
import { recordUserCheckIn } from '@/lib/checkInService';
import { CheckIn } from '@/models';

const checkInSchema = z.object({
  mode: z.enum(['questionnaire', 'voice']).default('questionnaire'),
  mood: z.string().optional().nullable(),
  domain_scores: z
    .array(
      z.object({
        domain: z.string().min(1),
        score: z.number().min(0).max(10),
      })
    )
    .min(1),
  duration_seconds: z.number().int().min(0).optional().nullable(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    await connectDB();
    const { userId } = await context.params;
    const user = await findUserByIdOrExternal(userId);
    if (!user) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    const checkIns = await CheckIn.find({ userId: user._id }).sort({ createdAt: -1 });
    return NextResponse.json(
      checkIns.map((ci) => ({
        id: ci._id.toString(),
        mode: ci.mode,
        raw_score: ci.rawScore,
        wellbeing_score: ci.wellbeingScore,
        risk_score: ci.riskScore,
        risk_level: ci.riskLevel,
        mood: ci.mood ?? null,
        duration_seconds: ci.durationSeconds ?? null,
        created_at: ci.createdAt.toISOString(),
        domain_scores: ci.domainScores,
      }))
    );
  } catch (err) {
    console.error('Get check-in history error:', err);
    return NextResponse.json({ detail: 'Failed to load check-in history' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    await connectDB();
    const { userId } = await context.params;
    const user = await findUserByIdOrExternal(userId);
    if (!user) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    if (!user.consentGiven) {
      return NextResponse.json(
        { detail: 'User has not given consent. Consent is required before check-in.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = checkInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { detail: parsed.error.issues[0]?.message || 'Invalid check-in payload' },
        { status: 422 }
      );
    }

    const result = await recordUserCheckIn({
      user,
      mode: parsed.data.mode,
      mood: parsed.data.mood ?? null,
      domainScores: parsed.data.domain_scores,
      durationSeconds: parsed.data.duration_seconds ?? null,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Submit check-in error:', err);
    return NextResponse.json({ detail: 'Failed to submit check-in' }, { status: 500 });
  }
}
