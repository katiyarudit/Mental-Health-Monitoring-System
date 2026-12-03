import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { findUserByIdOrExternal } from '@/lib/auth';
import { recordUserCheckIn } from '@/lib/checkInService';

const domainScoresArraySchema = z
  .array(
    z.object({
      domain: z.string().min(1),
      score: z.number().min(0).max(10),
    })
  )
  .min(1);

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
        { detail: 'Consent is required before check-in.' },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const audioFile = formData.get('audio_file');
    if (!(audioFile instanceof File) || audioFile.size === 0) {
      return NextResponse.json({ detail: 'Non-empty audio file required.' }, { status: 400 });
    }
    if (audioFile.size > 10 * 1024 * 1024) {
      return NextResponse.json({ detail: 'Audio file too large (max 10MB).' }, { status: 413 });
    }

    const rawScores = formData.get('domain_scores');
    if (typeof rawScores !== 'string') {
      return NextResponse.json({ detail: 'domain_scores JSON is required.' }, { status: 422 });
    }

    let parsedScores;
    try {
      const jsonVal = JSON.parse(rawScores);
      parsedScores = domainScoresArraySchema.parse(jsonVal);
    } catch {
      return NextResponse.json({ detail: 'Invalid domain_scores JSON.' }, { status: 422 });
    }

    const moodVal = formData.get('mood');
    const durationVal = formData.get('duration_seconds');
    const durationSeconds =
      typeof durationVal === 'string' && !Number.isNaN(Number(durationVal))
        ? Math.max(0, Math.round(Number(durationVal)))
        : null;

    // Raw audio bytes are intentionally not persisted for victim privacy.
    const result = await recordUserCheckIn({
      user,
      mode: 'voice',
      mood: typeof moodVal === 'string' ? moodVal : null,
      domainScores: parsedScores,
      durationSeconds,
      answers: {
        voice_metadata: {
          mime_type: audioFile.type || 'audio/webm',
          byte_size: audioFile.size,
        },
      },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Voice check-in error:', err);
    return NextResponse.json({ detail: 'Failed to submit voice check-in' }, { status: 500 });
  }
}
