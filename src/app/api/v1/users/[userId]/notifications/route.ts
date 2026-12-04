import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { findUserByIdOrExternal } from '@/lib/auth';
import { Notification } from '@/models';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    await connectDB();
    const { userId } = await context.params;
    const user = await findUserByIdOrExternal(userId);
    if (!user) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    const unreadOnly = req.nextUrl.searchParams.get('unread_only') === 'true';
    const filter: Record<string, unknown> = { userId: user._id };
    if (unreadOnly) filter.isRead = false;

    const notifications = await Notification.find(filter).sort({ createdAt: -1 });
    return NextResponse.json(
      notifications.map((n) => ({
        id: n._id.toString(),
        user_id: user.externalId || user._id.toString(),
        type: n.type,
        title: n.title,
        message: n.message,
        is_read: Boolean(n.isRead),
        created_at: n.createdAt ? n.createdAt.toISOString() : null,
      }))
    );
  } catch (err) {
    console.error('List notifications error:', err);
    return NextResponse.json({ detail: 'Failed to load notifications' }, { status: 500 });
  }
}
