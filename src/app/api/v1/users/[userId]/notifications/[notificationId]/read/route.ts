import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { findUserByIdOrExternal } from '@/lib/auth';
import { Notification } from '@/models';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ userId: string; notificationId: string }> }
) {
  try {
    await connectDB();
    const { userId, notificationId } = await context.params;
    const user = await findUserByIdOrExternal(userId);
    if (!user) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    if (!Types.ObjectId.isValid(notificationId)) {
      return NextResponse.json({ detail: 'Notification not found' }, { status: 404 });
    }

    const notif = await Notification.findOne({ _id: notificationId, userId: user._id });
    if (!notif) {
      return NextResponse.json({ detail: 'Notification not found' }, { status: 404 });
    }

    notif.isRead = true;
    await notif.save();

    return NextResponse.json({
      status: 'success',
      id: notificationId,
      is_read: true,
    });
  } catch (err) {
    console.error('Mark notification read error:', err);
    return NextResponse.json({ detail: 'Failed to update notification' }, { status: 500 });
  }
}
