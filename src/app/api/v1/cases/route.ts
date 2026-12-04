import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedCounsellor, serializeCase } from '@/lib/auth';
import { Case } from '@/models';

const createCaseSchema = z.object({
  case_number: z.string().trim().min(2).max(50),
  case_type: z.string().trim().min(2).max(255),
  court: z.string().trim().max(255).optional(),
  city: z.string().trim().max(100).optional(),
  risk_level: z.enum(['stable', 'moderate', 'high', 'critical']).default('stable'),
  risk_score: z.number().int().min(0).max(100).default(0),
  status: z.enum(['active', 'monitoring', 'resolved']).default('active'),
  next_hearing_date: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const cases = await Case.find({ counsellorId: auth.counsellor._id }).sort({ createdAt: -1 });
    return NextResponse.json(cases.map(serializeCase));
  } catch (err) {
    console.error('List cases error:', err);
    return NextResponse.json({ detail: 'Failed to list cases' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = createCaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { detail: parsed.error.issues[0]?.message || 'Invalid case payload' },
        { status: 422 }
      );
    }

    const data = parsed.data;
    const existing = await Case.findOne({ caseNumber: data.case_number });
    if (existing) {
      return NextResponse.json({ detail: 'Case number already exists' }, { status: 409 });
    }

    let nextHearing: Date | null = null;
    if (data.next_hearing_date) {
      const parsedDate = new Date(data.next_hearing_date);
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json({ detail: 'Invalid next_hearing_date' }, { status: 422 });
      }
      nextHearing = parsedDate;
    }

    const created = await Case.create({
      caseNumber: data.case_number,
      counsellorId: auth.counsellor._id,
      caseType: data.case_type,
      court: data.court ?? null,
      city: data.city ?? null,
      riskLevel: data.risk_level,
      riskScore: data.risk_score,
      status: data.status,
      nextHearingDate: nextHearing,
      trend: 'stable',
      streak: 0,
      totalSessions: 0,
    });

    return NextResponse.json(serializeCase(created), { status: 201 });
  } catch (err) {
    console.error('Create case error:', err);
    return NextResponse.json({ detail: 'Failed to create case' }, { status: 500 });
  }
}
