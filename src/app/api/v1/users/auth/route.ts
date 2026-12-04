import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { hashPassword, signAccessToken, verifyPassword } from '@/lib/auth';
import { User } from '@/models';
import { serializeAuthUser } from '@/lib/citizen';
import { issueOtp } from '@/lib/otp';

const userAuthSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Password is required').max(128),
  name: z.string().trim().optional(),
  mode: z.enum(['login', 'register']).default('login'),
});

const DEMO_USER_EMAIL = 'priya.sharma@mindsafe.org';
const DEMO_USER_EXTERNAL_ID = '11111111-1111-1111-1111-111111111111';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = userAuthSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { detail: parsed.error.issues[0]?.message || 'Valid email and password (min 6 chars) required' },
        { status: 400 }
      );
    }

    await connectDB();

    const email = parsed.data.email.trim().toLowerCase();
    const { password, name, mode } = parsed.data;

    if (mode === 'register') {
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        return NextResponse.json(
          { detail: 'Use at least 8 characters, with letters and numbers' },
          { status: 400 }
        );
      }
      const existing = await User.findOne({ email });
      if (existing && existing.emailVerified === false) {
        existing.passwordHash = await hashPassword(password);
        if (name && name.trim()) existing.name = name.trim();
        await existing.save();
        const otp = await issueOtp(email, 'verify', existing.name);
        return NextResponse.json(
          {
            verification_required: true,
            email,
            dev_code: otp.ok ? otp.devCode : undefined,
          dev_reason: otp.ok ? otp.devReason : undefined,
            resend_in: otp.ok ? otp.resendIn : otp.retryAfter,
          },
          { status: 202 }
        );
      }
      if (existing) {
        return NextResponse.json(
          { detail: 'An account with this email already exists' },
          { status: 409 }
        );
      }

      const displayName = (name && name.trim()) || email.split('@')[0] || 'MindSafe Member';
      const passwordHash = await hashPassword(password);
      const userPayload = {
        externalId: crypto.randomUUID(),
        email,
        passwordHash,
        name: displayName,
        language: 'English',
        consentGiven: false,
        emailVerified: false,
        onboardingCompleted: false,
      };

      let created;
      try {
        created = await User.create(userPayload);
      } catch (err: any) {
        // Legacy MongoDB collections created prior to sparse phone index may have a non-sparse phone_1 unique index
        if (err?.code === 11000 && JSON.stringify(err?.keyPattern || {}).includes('phone')) {
          await User.collection.dropIndex('phone_1').catch(() => {});
          created = await User.create(userPayload);
        } else {
          throw err;
        }
      }

      const otp = await issueOtp(email, 'verify', displayName);
      return NextResponse.json(
        {
          verification_required: true,
          email,
          dev_code: otp.ok ? otp.devCode : undefined,
          dev_reason: otp.ok ? otp.devReason : undefined,
          resend_in: otp.ok ? otp.resendIn : otp.retryAfter,
        },
        { status: 202 }
      );
    }

    let user = await User.findOne({ email });

    // Seamless backfill for seeded demo user if DB was seeded prior to email login fields
    if (!user && email === DEMO_USER_EMAIL) {
      const demoUser = await User.findOne({ externalId: DEMO_USER_EXTERNAL_ID });
      if (demoUser) {
        demoUser.email = DEMO_USER_EMAIL;
        if (!demoUser.passwordHash) {
          demoUser.passwordHash = await hashPassword('password123');
        }
        await demoUser.save();
        user = demoUser;
      }
    }

    if (!user || !user.passwordHash) {
      return NextResponse.json({ detail: 'Invalid email or password' }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ detail: 'Invalid email or password' }, { status: 401 });
    }

    if (user.emailVerified === false) {
      const otp = await issueOtp(email, 'verify', user.name);
      return NextResponse.json(
        {
          verification_required: true,
          email,
          detail: 'Please confirm your email first. We sent you a new code.',
          dev_code: otp.ok ? otp.devCode : undefined,
          dev_reason: otp.ok ? otp.devReason : undefined,
          resend_in: otp.ok ? otp.resendIn : otp.retryAfter,
        },
        { status: 202 }
      );
    }

    const accessToken = signAccessToken(user._id.toString());
    return NextResponse.json({
      access_token: accessToken,
      token_type: 'bearer',
      user: serializeAuthUser(user),
    });
  } catch (err) {
    console.error('User email auth error:', err);
    if ((err as Error)?.message?.startsWith('We could not send')) {
      return NextResponse.json({ detail: (err as Error).message }, { status: 502 });
    }
    return NextResponse.json({ detail: 'Authentication failed' }, { status: 500 });
  }
}
