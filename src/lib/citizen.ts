import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { User, type IUser } from '@/models';
import { verifyAccessToken } from './auth';

export function serializeAuthUser(user: IUser) {
  return {
    id: user.externalId || user._id.toString(),
    email: user.email ?? null,
    phone: user.phone ?? null,
    name: user.name,
    language: user.language ?? 'English',
    consent_given: user.consentGiven,
    consent_date: user.consentDate ? user.consentDate.toISOString() : null,
    email_verified: user.emailVerified !== false,
    // Only accounts created with the new sign-up flow are sent through onboarding automatically.
    onboarding_completed: user.onboardingCompleted !== false,
    profile: user.profile ?? null,
  };
}

/** Resolves the citizen from the Bearer token and checks it matches the :userId in the URL. */
export async function getAuthorizedCitizen(
  req: NextRequest,
  userId: string
): Promise<{ user: IUser; error?: never } | { user?: never; error: NextResponse }> {
  const header = req.headers.get('authorization') || '';
  const payload = header.startsWith('Bearer ') ? verifyAccessToken(header.slice(7).trim()) : null;
  if (!payload || !Types.ObjectId.isValid(payload.sub)) {
    return { error: NextResponse.json({ detail: 'Please sign in again' }, { status: 401 }) };
  }
  const user = await User.findById(payload.sub);
  if (!user || (user.externalId !== userId && user._id.toString() !== userId)) {
    return { error: NextResponse.json({ detail: 'Not allowed' }, { status: 403 }) };
  }
  return { user };
}
