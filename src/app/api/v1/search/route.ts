import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedCounsellor } from '@/lib/auth';
import { Alert, Case, CaseNote, Hearing } from '@/models';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const rawQuery = (req.nextUrl.searchParams.get('q') || '').trim();
    if (!rawQuery) {
      return NextResponse.json({
        query: '',
        cases: [],
        alerts: [],
        notes: [],
        hearings: [],
      });
    }

    const regex = new RegExp(escapeRegex(rawQuery), 'i');

    const ownedCases = await Case.find({ counsellorId: auth.counsellor._id })
      .select('_id caseNumber caseType court city riskLevel riskScore status nextHearingDate')
      .lean();
    const ownedCaseIds = ownedCases.map((c) => c._id);
    const caseNumberById = new Map(ownedCases.map((c) => [c._id.toString(), c.caseNumber]));

    if (ownedCaseIds.length === 0) {
      return NextResponse.json({
        query: rawQuery,
        cases: [],
        alerts: [],
        notes: [],
        hearings: [],
      });
    }

    const [matchingCases, matchingAlerts, matchingNotes, matchingHearings] = await Promise.all([
      Case.find({
        counsellorId: auth.counsellor._id,
        $or: [
          { caseNumber: regex },
          { caseType: regex },
          { city: regex },
          { court: regex },
          { riskLevel: regex },
          { status: regex },
        ],
      })
        .sort({ updatedAt: -1 })
        .limit(8)
        .lean(),
      Alert.find({
        caseId: { $in: ownedCaseIds },
        $or: [{ title: regex }, { type: regex }, { message: regex }, { caseNumber: regex }],
      })
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      CaseNote.find({
        caseId: { $in: ownedCaseIds },
        content: regex,
      })
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Hearing.find({
        caseId: { $in: ownedCaseIds },
        $or: [{ hearingType: regex }, { court: regex }, { notes: regex }],
      })
        .sort({ hearingDate: 1 })
        .limit(8)
        .lean(),
    ]);

    return NextResponse.json({
      query: rawQuery,
      cases: matchingCases.map((c) => ({
        id: c.caseNumber,
        caseNumber: c.caseNumber,
        caseType: c.caseType,
        city: c.city ?? null,
        court: c.court ?? null,
        riskLevel: c.riskLevel,
        riskScore: c.riskScore,
        status: c.status,
      })),
      alerts: matchingAlerts.map((a) => ({
        id: a._id.toString(),
        caseNumber: a.caseNumber || caseNumberById.get(a.caseId.toString()) || '',
        severity: a.severity,
        type: a.type,
        title: a.title,
        message: a.message,
        isResolved: Boolean(a.isResolved),
      })),
      notes: matchingNotes.map((n) => ({
        id: n._id.toString(),
        caseNumber: caseNumberById.get(n.caseId.toString()) || '',
        content: n.content,
        createdAt: n.createdAt ? n.createdAt.toISOString() : null,
      })),
      hearings: matchingHearings.map((h) => ({
        id: h._id.toString(),
        caseNumber: caseNumberById.get(h.caseId.toString()) || '',
        hearingDate: h.hearingDate.toISOString().slice(0, 10),
        hearingType: h.hearingType ?? 'Hearing',
        court: h.court ?? null,
      })),
    });
  } catch (err) {
    console.error('Global search error:', err);
    return NextResponse.json({ detail: 'Search failed' }, { status: 500 });
  }
}
