import crypto from 'node:crypto';
import { EmailOtp, type OtpPurpose } from '@/models';
import { sendMail } from './mailer';
import { otpEmail } from './emailTemplates';

export const OTP_TTL_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_SECONDS = 45;

function hashCode(email: string, code: string) {
  const secret = process.env.JWT_SECRET || 'mindsafe-dev-secret-change-in-production';
  return crypto.createHmac('sha256', secret).update(`${email}:${code}`).digest('hex');
}

export type IssueResult =
  | { ok: true; delivered: boolean; devCode?: string; resendIn: number }
  | { ok: false; retryAfter: number };

/** Creates a fresh 6-digit code (replacing any earlier one) and emails it. */
export async function issueOtp(email: string, purpose: OtpPurpose, name?: string): Promise<IssueResult> {
  const existing = await EmailOtp.findOne({ email, purpose }).sort({ createdAt: -1 });
  if (existing) {
    const age = (Date.now() - existing.createdAt.getTime()) / 1000;
    if (age < OTP_RESEND_SECONDS) return { ok: false, retryAfter: Math.ceil(OTP_RESEND_SECONDS - age) };
  }

  const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
  await EmailOtp.deleteMany({ email, purpose });
  await EmailOtp.create({
    email,
    purpose,
    codeHash: hashCode(email, code),
    expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60_000),
  });

  const mail = otpEmail({ code, purpose, name, minutes: OTP_TTL_MINUTES });
  let delivered = false;
  try {
    ({ delivered } = await sendMail(email, mail.subject, mail.text, mail.html));
  } catch (err) {
    console.error('[otp] email send failed:', (err as Error).message);
    if (process.env.NODE_ENV === 'production') {
      // Don't leave a code nobody received; let the caller show a retryable error.
      await EmailOtp.deleteMany({ email, purpose });
      throw new Error('We could not send the email. Please try again in a moment.');
    }
    // In development, keep going and show the code on screen so the flow can still be tested.
  }

  // Only expose the code to the browser in local development when no email provider is configured.
  const devCode = !delivered && process.env.NODE_ENV !== 'production' ? code : undefined;
  return { ok: true, delivered, devCode, resendIn: OTP_RESEND_SECONDS };
}

export type VerifyResult = { ok: true } | { ok: false; reason: 'expired' | 'invalid' | 'locked'; attemptsLeft?: number };

export async function verifyOtp(email: string, purpose: OtpPurpose, code: string): Promise<VerifyResult> {
  const record = await EmailOtp.findOne({ email, purpose }).sort({ createdAt: -1 });
  if (!record || record.expiresAt.getTime() < Date.now()) return { ok: false, reason: 'expired' };
  if (record.attempts >= OTP_MAX_ATTEMPTS) return { ok: false, reason: 'locked' };

  const expected = Buffer.from(record.codeHash, 'hex');
  const given = Buffer.from(hashCode(email, code.trim()), 'hex');
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) {
    record.attempts += 1;
    await record.save();
    const attemptsLeft = OTP_MAX_ATTEMPTS - record.attempts;
    return attemptsLeft <= 0 ? { ok: false, reason: 'locked' } : { ok: false, reason: 'invalid', attemptsLeft };
  }

  await EmailOtp.deleteMany({ email, purpose });
  return { ok: true };
}
