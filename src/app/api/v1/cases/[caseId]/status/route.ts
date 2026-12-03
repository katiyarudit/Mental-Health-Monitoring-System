import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { findAuthorizedCase, getAuthenticatedCounsellor } from '@/lib/auth';

const updateStatusSchema = z.object({
  status: z.enum(['active', 'monitoring', 'resolved']).optional(),
  risk_level: z.enum(['stable', 'moderate', 'high', 'critical']).optional(),
  next_hearing_date: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ caseId: string }> }
) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const { caseId } = await context.params;
    const body = await req.json();
    const parsed = updateStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ detail: 'Invalid status payload' }, { status: 422 });
    }

    const { status, risk_level, next_hearing_date } = parsed.data;
    if (status === undefined && risk_level === undefined && next_hearing_date === undefined) {
      return NextResponse.json(
        { detail: 'At least one field must be provided' },
        { status: 400 }
      );
    }

    const found = await findAuthorizedCase(caseId, auth.counsellor._id);
    if (found.error) return found.error;

    const { caseDoc } = found;
    if (status !== undefined) caseDoc.status = status;
    if (risk_level !== undefined) caseDoc.riskLevel = risk_level;
    if (next_hearing_date !== undefined) {
      const dt = new Date(next_hearing_date);
      if (Number.isNaN(dt.getTime())) {
        return NextResponse.json({ detail: 'Invalid next_hearing_date' }, { status: 422 });
      }
      caseDoc.nextHearingDate = dt;
    }

    await caseDoc.save();
    return NextResponse.json({
      status: 'success',
      case_id: caseDoc.caseNumber,
      case_status: caseDoc.status,
      risk_level: caseDoc.riskLevel,
      next_hearing_date: caseDoc.nextHearingDate
        ? caseDoc.nextHearingDate.toISOString().slice(0, 10)
        : null,
    });
  } catch (err) {
    console.error('Update case status error:', err);
    return NextResponse.json({ detail: 'Failed to update case status' }, { status: 500 });
  }
}
