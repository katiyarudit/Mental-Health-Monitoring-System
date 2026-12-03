import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedCounsellor } from '@/lib/auth';
import { Alert, Case } from '@/models';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const cases = await Case.find({ counsellorId: auth.counsellor._id }).select('_id caseNumber');
    const caseIds = cases.map((c) => c._id);
    if (caseIds.length === 0) {
      return NextResponse.json([]);
    }

    const alerts = await Alert.find({ caseId: { $in: caseIds } }).sort({ createdAt: -1 });
    return NextResponse.json(
      alerts.map((a) => ({
        id: a._id.toString(),
        case_id: a.caseNumber || a.caseId.toString(),
        severity: a.severity,
        type: a.type,
        title: a.title,
        message: a.message,
        ai_explanation: a.aiExplanation ?? null,
        recommended_actions: a.recommendedActions ?? [],
        created_at: a.createdAt ? a.createdAt.toISOString() : new Date().toISOString(),
        resolved_at: a.resolvedAt ? a.resolvedAt.toISOString() : null,
        is_read: Boolean(a.isRead),
        is_resolved: Boolean(a.isResolved),
        resolved_by: a.resolvedBy ? a.resolvedBy.toString() : null,
      }))
    );
  } catch (err) {
    console.error('List alerts error:', err);
    return NextResponse.json({ detail: 'Failed to list alerts' }, { status: 500 });
  }
}
