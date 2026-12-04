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

    found.alert.isRead = true;
    await found.alert.save();
    return NextResponse.json({ status: 'success', message: 'Alert acknowledged' });
  } catch (err) {
    console.error('Acknowledge alert error:', err);
    return NextResponse.json({ detail: 'Failed to acknowledge alert' }, { status: 500 });
  }
}
