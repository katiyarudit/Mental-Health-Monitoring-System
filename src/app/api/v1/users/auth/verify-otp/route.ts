import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { hashPassword, signAccessToken } from '@/lib/auth';
import { serializeAuthUser } from '@/lib/citizen';
import { verifyOtp } from '@/lib/otp';
import { User } from '@/models';

const schema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
  purpose: z.enum(['verify', 'login', 'reset']),
  new_password: z.string().max(128).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ detail: parsed.error.issues[0]?.message || 'Invalid request' }, { status: 400 });
    }
    await connectDB();
    const email = parsed.data.email.trim().toLowerCase();
    const { code, purpose, new_password } = parsed.data;

    if (purpose === 'reset') {
      if (!new_password || new_password.length < 8 || !/[A-Za-z]/.test(new_password) || !/[0-9]/.test(new_password)) {
        return NextResponse.json({ detail: 'New password needs 8+ characters with letters and numbers' }, { status: 400 });
      }
    }

    const user = await User.findOne({ email });
    const result = user ? await verifyOtp(email, purpose, code) : ({ ok: false, reason: 'invalid' } as const);
    if (!result.ok || !user) {
      const detail =
        result.ok === false && result.reason === 'expired'
          ? 'This code has expired. Ask for a new one.'
          : result.ok === false && result.reason === 'locked'
            ? 'Too many wrong attempts. Ask for a new code.'
            : `That code isn't right.${result.ok === false && 'attemptsLeft' in result && result.attemptsLeft ? ` ${result.attemptsLeft} tries left.` : ''}`;
      return NextResponse.json({ detail }, { status: 400 });
    }

    // Any successful code proves the person controls the inbox.
    user.emailVerified = true;
    if (purpose === 'reset' && new_password) user.passwordHash = await hashPassword(new_password);
    await user.save();

    return NextResponse.json({
      access_token: signAccessToken(user._id.toString()),
      token_type: 'bearer',
      user: serializeAuthUser(user),
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return NextResponse.json({ detail: 'Could not verify the code right now' }, { status: 500 });
  }
}
