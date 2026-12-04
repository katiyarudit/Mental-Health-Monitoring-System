import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { findUserByIdOrExternal } from '@/lib/auth';
import { analyzeTemporal } from '@/lib/riskEngine';
import { CheckIn } from '@/models';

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

    const checkIns = await CheckIn.find({ userId: user._id }).sort({ createdAt: 1 });
    const temporal = analyzeTemporal(
      checkIns.map((ci) => ({
        timestamp: ci.createdAt,
        riskScore: ci.riskScore,
        riskLevel: ci.riskLevel,
      }))
    );

    return NextResponse.json({
      user_id: user.externalId || user._id.toString(),
      ...temporal,
    });
  } catch (err) {
    console.error('Risk trajectory error:', err);
    return NextResponse.json({ detail: 'Failed to compute trajectory' }, { status: 500 });
  }
}
