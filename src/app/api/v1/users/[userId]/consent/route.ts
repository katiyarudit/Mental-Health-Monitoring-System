import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { findUserByIdOrExternal } from '@/lib/auth';
import { ConsentLog } from '@/models';

const consentSchema = z.object({
  consent_type: z.string().min(1).default('data_collection_and_assessment'),
  ip_address: z.string().optional(),
  user_agent: z.string().optional(),
});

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

    const body = await req.json();
    const parsed = consentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ detail: 'Invalid consent payload' }, { status: 422 });
    }

    const now = new Date();
    const log = await ConsentLog.create({
      userId: user._id,
      consentType: parsed.data.consent_type,
      ipAddress: parsed.data.ip_address ?? null,
      userAgent: parsed.data.user_agent ?? null,
    });

    user.consentGiven = true;
    user.consentDate = now;
    await user.save();

    return NextResponse.json(
      {
        id: log._id.toString(),
        user_id: user.externalId || user._id.toString(),
        consent_type: log.consentType,
        created_at: log.createdAt.toISOString(),
        user_consent_given: user.consentGiven,
        user_consent_date: user.consentDate.toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Consent error:', err);
    return NextResponse.json({ detail: 'Failed to save consent' }, { status: 500 });
  }
}
