import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { findAuthorizedCase, getAuthenticatedCounsellor } from '@/lib/auth';
import { Alert, User } from '@/models';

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

    const { caseDoc } = found;
    const [victim, activeAlertCount] = await Promise.all([
      caseDoc.victimId ? User.findById(caseDoc.victimId).lean() : Promise.resolve(null),
      Alert.countDocuments({ caseId: caseDoc._id, isResolved: false }),
    ]);

    return NextResponse.json({
      id: caseDoc.caseNumber,
      caseNumber: caseDoc.caseNumber,
      victimName: 'Anonymized Beneficiary',
      victimAge: victim?.age ?? null,
      language: victim?.language ?? 'Hindi',
      caseType: caseDoc.caseType,
      courtName: caseDoc.court ?? 'Family Court',
      city: caseDoc.city ?? 'Mumbai',
      riskScore: caseDoc.riskScore ?? 0,
      riskLevel: caseDoc.riskLevel ?? 'stable',
      status: caseDoc.status ?? 'active',
      trend: caseDoc.trend === 'worsening' ? 'declining' : caseDoc.trend ?? 'stable',
      hearingDate: caseDoc.nextHearingDate
        ? caseDoc.nextHearingDate.toISOString().slice(0, 10)
        : 'TBD',
      checkInStreak: caseDoc.streak ?? 0,
      totalSessions: caseDoc.totalSessions ?? 0,
      caseStartDate: caseDoc.createdAt
        ? caseDoc.createdAt.toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      alertCount: activeAlertCount,
      assignedCounsellor: auth.counsellor.name,
    });
  } catch (err) {
    console.error('Get case error:', err);
    return NextResponse.json({ detail: 'Failed to load case details' }, { status: 500 });
  }
}
