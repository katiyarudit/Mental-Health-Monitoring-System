import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { findUserByIdOrExternal } from '@/lib/auth';
import { Notification } from '@/models';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    await connectDB();
    const { userId } = await context.params;
    const user = await findUserByIdOrExternal(userId);
    if (!user) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    const res = await Notification.updateMany(
      { userId: user._id, isRead: false },
      { $set: { isRead: true } }
    );

    return NextResponse.json({
      status: 'success',
      marked_read: res.modifiedCount ?? 0,
    });
  } catch (err) {
    console.error('Mark all notifications read error:', err);
    return NextResponse.json({ detail: 'Failed to update notifications' }, { status: 500 });
  }
}
