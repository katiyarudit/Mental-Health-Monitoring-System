import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { hashPassword, signAccessToken, verifyPassword } from '@/lib/auth';
import { User } from '@/models';

const userAuthSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().trim().optional(),
  mode: z.enum(['login', 'register']).default('login'),
});

const DEMO_USER_EMAIL = 'priya.sharma@mindsafe.org';
const DEMO_USER_EXTERNAL_ID = '11111111-1111-1111-1111-111111111111';

function serializeAuthUser(user: {
  _id: { toString(): string };
  externalId?: string;
  email?: string;
  phone?: string;
  name: string;
  language?: string;
  consentGiven: boolean;
  consentDate?: Date | null;
}) {
  return {
    id: user.externalId || user._id.toString(),
    email: user.email ?? null,
    phone: user.phone ?? null,
    name: user.name,
    language: user.language ?? 'English',
    consent_given: user.consentGiven,
    consent_date: user.consentDate ? user.consentDate.toISOString() : null,
  };
}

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
      const existing = await User.findOne({ email });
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

      const accessToken = signAccessToken(created._id.toString());
      return NextResponse.json(
        {
          access_token: accessToken,
          token_type: 'bearer',
          user: serializeAuthUser(created),
        },
        { status: 201 }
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

    const accessToken = signAccessToken(user._id.toString());
    return NextResponse.json({
      access_token: accessToken,
      token_type: 'bearer',
      user: serializeAuthUser(user),
    });
  } catch (err) {
    console.error('User email auth error:', err);
    return NextResponse.json({ detail: 'Authentication failed' }, { status: 500 });
  }
}
