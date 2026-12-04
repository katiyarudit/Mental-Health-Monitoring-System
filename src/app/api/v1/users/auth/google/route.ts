import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { signAccessToken } from '@/lib/auth';
import { serializeAuthUser } from '@/lib/citizen';
import { verifyGoogleIdToken } from '@/lib/google';
import { User } from '@/models';

const schema = z.object({ credential: z.string().min(20) });

/** Sign in or sign up with a Google ID token. Google has already verified the email. */
export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ detail: 'Missing Google credential' }, { status: 400 });

  let identity;
  try {
    identity = await verifyGoogleIdToken(parsed.data.credential);
  } catch (err) {
    console.warn('Google token rejected:', (err as Error).message);
    return NextResponse.json({ detail: 'Google sign-in failed. Please try again.' }, { status: 401 });
  }
  if (!identity.emailVerified) {
    return NextResponse.json({ detail: 'Your Google email is not verified.' }, { status: 401 });
  }

  try {
    await connectDB();
    let user = await User.findOne({ googleId: identity.sub });
    let isNew = false;

    if (!user) {
      user = await User.findOne({ email: identity.email });
      if (user) {
        // Link Google to the existing account with the same (Google-verified) email.
        user.googleId = identity.sub;
        user.emailVerified = true;
        await user.save();
      } else {
        isNew = true;
        user = await User.create({
          externalId: crypto.randomUUID(),
          email: identity.email,
          googleId: identity.sub,
          name: identity.name?.trim() || identity.email.split('@')[0] || 'MindSafe Member',
          language: 'English',
          consentGiven: false,
          emailVerified: true,
          onboardingCompleted: false,
        });
      }
    }

    return NextResponse.json({
      access_token: signAccessToken(user._id.toString()),
      token_type: 'bearer',
      user: serializeAuthUser(user),
      is_new: isNew,
    });
  } catch (err) {
    console.error('Google auth error:', err);
    return NextResponse.json({ detail: 'Google sign-in failed. Please try again.' }, { status: 500 });
  }
}
