import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import { issueOtp } from '@/lib/otp';
import { User } from '@/models';

const schema = z.object({
  email: z.string().email(),
  purpose: z.enum(['verify', 'login', 'reset']),
});

/** Sends a 6-digit code. Responds the same way whether or not the account exists (except for 'verify'). */
export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ detail: 'Enter a valid email address' }, { status: 400 });
    }
    await connectDB();
    const email = parsed.data.email.trim().toLowerCase();
    const { purpose } = parsed.data;
    const user = await User.findOne({ email });

    const generic = {
      sent: true,
      email,
      message: 'If an account exists for this email, a code is on its way.',
      resend_in: 45,
    };

    if (purpose === 'verify' && (!user || user.emailVerified !== false)) {
      return NextResponse.json({ detail: 'This email is already confirmed. Please sign in.' }, { status: 400 });
    }
    if (!user) return NextResponse.json(generic);

    const otp = await issueOtp(email, purpose, user.name);
    if (!otp.ok) {
      return NextResponse.json(
        { detail: `Please wait ${otp.retryAfter}s before asking for another code`, retry_after: otp.retryAfter },
        { status: 429 }
      );
    }
    return NextResponse.json({ ...generic, dev_code: otp.devCode, dev_reason: otp.devReason, resend_in: otp.resendIn });
  } catch (err) {
    console.error('Request OTP error:', err);
    if ((err as Error)?.message?.startsWith('We could not send')) {
      return NextResponse.json({ detail: (err as Error).message }, { status: 502 });
    }
    return NextResponse.json({ detail: 'Could not send a code right now' }, { status: 500 });
  }
}
