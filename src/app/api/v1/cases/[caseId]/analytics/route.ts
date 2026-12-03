import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { findAuthorizedCase, getAuthenticatedCounsellor } from '@/lib/auth';
import { analyzeTemporal } from '@/lib/riskEngine';
import { CheckIn } from '@/models';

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

    const checkIns = await CheckIn.find({ caseId: found.caseDoc._id }).sort({ createdAt: 1 });
    const temporal = analyzeTemporal(
      checkIns.map((ci) => ({
        timestamp: ci.createdAt,
        riskScore: ci.riskScore,
        riskLevel: ci.riskLevel,
      }))
    );

    return NextResponse.json({
      case_id: found.caseDoc.caseNumber,
      latest_score: temporal.latest_score,
      previous_score: temporal.previous_score,
      delta: temporal.delta,
      trajectory: temporal.trajectory,
      trend_strength: temporal.trend_strength,
      observations: temporal.observations,
      data_quality: temporal.data_quality,
      history: temporal.history,
    });
  } catch (err) {
    console.error('Case analytics error:', err);
    return NextResponse.json({ detail: 'Failed to load case analytics' }, { status: 500 });
  }
}
