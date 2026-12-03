import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { findAuthorizedCase, getAuthenticatedCounsellor } from '@/lib/auth';
import { Hearing } from '@/models';

const createHearingSchema = z.object({
  hearing_date: z.string().min(1),
  hearing_type: z.string().trim().min(2).max(255),
  court: z.string().trim().max(255).optional(),
  notes: z.string().trim().optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ caseId: string }> }
) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const { caseId } = await context.params;
    const found = await findAuthorizedCase(caseId, auth.counsellor._id);
    if (found.error) return found.error;

    const hearings = await Hearing.find({ caseId: found.caseDoc._id }).sort({ hearingDate: 1 });
    return NextResponse.json(
      hearings.map((h) => ({
        id: h._id.toString(),
        case_id: found.caseDoc.caseNumber,
        hearing_date: h.hearingDate.toISOString().slice(0, 10),
        hearing_type: h.hearingType,
        court: h.court ?? null,
        notes: h.notes ?? null,
        created_at: h.createdAt ? h.createdAt.toISOString() : null,
      }))
    );
  } catch (err) {
    console.error('List hearings error:', err);
    return NextResponse.json({ detail: 'Failed to load hearings' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ caseId: string }> }
) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const { caseId } = await context.params;
    const body = await req.json();
    const parsed = createHearingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { detail: parsed.error.issues[0]?.message || 'Invalid hearing payload' },
        { status: 422 }
      );
    }

    const hearingDate = new Date(parsed.data.hearing_date);
    if (Number.isNaN(hearingDate.getTime())) {
      return NextResponse.json({ detail: 'Invalid hearing_date' }, { status: 422 });
    }

    const found = await findAuthorizedCase(caseId, auth.counsellor._id);
    if (found.error) return found.error;

    const { caseDoc } = found;
    const hearing = await Hearing.create({
      caseId: caseDoc._id,
      hearingDate,
      hearingType: parsed.data.hearing_type,
      court: parsed.data.court || caseDoc.court || null,
      notes: parsed.data.notes ?? null,
    });

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const currentNext = caseDoc.nextHearingDate;
    if (
      !currentNext ||
      (hearingDate >= today && (currentNext < today || hearingDate < currentNext))
    ) {
      caseDoc.nextHearingDate = hearingDate;
      await caseDoc.save();
    }

    return NextResponse.json(
      {
        id: hearing._id.toString(),
        case_id: caseDoc.caseNumber,
        hearing_date: hearing.hearingDate.toISOString().slice(0, 10),
        hearing_type: hearing.hearingType,
        court: hearing.court ?? null,
        notes: hearing.notes ?? null,
        created_at: hearing.createdAt ? hearing.createdAt.toISOString() : null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Create hearing error:', err);
    return NextResponse.json({ detail: 'Failed to schedule hearing' }, { status: 500 });
  }
}
