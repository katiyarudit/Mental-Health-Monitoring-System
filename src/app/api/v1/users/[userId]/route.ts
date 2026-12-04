import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { findUserByIdOrExternal } from '@/lib/auth';

export async function GET(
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

    return NextResponse.json({
      id: user.externalId || user._id.toString(),
      email: user.email ?? null,
      phone: user.phone ?? null,
      name: user.name,
      age: user.age ?? null,
      language: user.language ?? null,
      case_id: user.caseId ? user.caseId.toString() : null,
      consent_given: user.consentGiven,
      consent_date: user.consentDate ? user.consentDate.toISOString() : null,
    });
  } catch (err) {
    console.error('Get user error:', err);
    return NextResponse.json({ detail: 'Failed to load user' }, { status: 500 });
  }
}
