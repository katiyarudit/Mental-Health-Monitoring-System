import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { findAuthorizedCase, getAuthenticatedCounsellor } from '@/lib/auth';
import { analyzeTemporal, buildExplainabilityResult } from '@/lib/riskEngine';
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
    if (checkIns.length === 0) {
      return NextResponse.json(
        { detail: 'No check-ins available for this case' },
        { status: 404 }
      );
    }

    const latest = checkIns[checkIns.length - 1];
    const temporal = analyzeTemporal(
      checkIns.map((ci) => ({
        timestamp: ci.createdAt,
        riskScore: ci.riskScore,
        riskLevel: ci.riskLevel,
      }))
    );

    const explanation = buildExplainabilityResult(
      latest.riskScore,
      latest.riskLevel,
      latest.mode,
      latest.domainScores,
      temporal
    );

    return NextResponse.json(explanation);
  } catch (err) {
    console.error('Case explanation error:', err);
    return NextResponse.json({ detail: 'Failed to generate explanation' }, { status: 500 });
  }
}
