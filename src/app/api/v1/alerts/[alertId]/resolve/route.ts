import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedCounsellor } from '@/lib/auth';
import { findAuthorizedAlert } from '@/lib/alertAuth';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ alertId: string }> }
) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const { alertId } = await context.params;
    const found = await findAuthorizedAlert(alertId, auth.counsellor._id);
    if (found.error) return found.error;

    if (found.alert.isResolved) {
      return NextResponse.json({ detail: 'Alert is already resolved' }, { status: 400 });
    }

    found.alert.isResolved = true;
    found.alert.isRead = true;
    found.alert.resolvedBy = auth.counsellor._id;
    found.alert.resolvedAt = new Date();
    await found.alert.save();

    return NextResponse.json({ status: 'success', message: 'Alert resolved' });
  } catch (err) {
    console.error('Resolve alert error:', err);
    return NextResponse.json({ detail: 'Failed to resolve alert' }, { status: 500 });
  }
}
