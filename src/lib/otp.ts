import crypto from 'node:crypto';
import { EmailOtp, type OtpPurpose } from '@/models';
import { sendMail } from './mailer';

export const OTP_TTL_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_SECONDS = 45;

function hashCode(email: string, code: string) {
  const secret = process.env.JWT_SECRET || 'mindsafe-dev-secret-change-in-production';
  return crypto.createHmac('sha256', secret).update(`${email}:${code}`).digest('hex');
}

const PURPOSE_COPY: Record<OtpPurpose, { subject: string; line: string }> = {
  verify: { subject: 'Confirm your MindSafe email', line: 'Use this code to confirm your email and finish creating your account' },
  login: { subject: 'Your MindSafe sign-in code', line: 'Use this code to sign in to MindSafe' },
  reset: { subject: 'Reset your MindSafe password', line: 'Use this code to set a new password' },
};

export type IssueResult =
  | { ok: true; delivered: boolean; devCode?: string; resendIn: number }
  | { ok: false; retryAfter: number };

/** Creates a fresh 6-digit code (replacing any earlier one) and emails it. */
export async function issueOtp(email: string, purpose: OtpPurpose): Promise<IssueResult> {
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

  const copy = PURPOSE_COPY[purpose];
  const text = `${copy.line}: ${code}\n\nThe code expires in ${OTP_TTL_MINUTES} minutes. If you didn't ask for it, you can ignore this email.`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:440px;margin:auto;padding:24px;color:#1A2422">
  <h2 style="font-family:Georgia,serif;color:#245B4E;margin:0 0 12px">MindSafe</h2>
  <p>${copy.line}:</p>
  <p style="font-size:32px;letter-spacing:8px;font-weight:700;margin:16px 0;color:#163A34">${code}</p>
  <p style="color:#56625F;font-size:14px">The code expires in ${OTP_TTL_MINUTES} minutes. If you didn't ask for it, you can ignore this email.</p>
</div>`;
  const { delivered } = await sendMail(email, copy.subject, text, html);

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
