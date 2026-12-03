import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthenticatedCounsellor } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const auth = await getAuthenticatedCounsellor(req);
    if (auth.error) return auth.error;

    const { counsellor } = auth;
    return NextResponse.json({
      id: counsellor._id.toString(),
      email: counsellor.email,
      name: counsellor.name,
      title: counsellor.title ?? null,
      city: counsellor.city ?? null,
      is_active: counsellor.isActive,
    });
  } catch (err) {
    console.error('Auth me error:', err);
    return NextResponse.json({ detail: 'Server error' }, { status: 500 });
  }
}
