/**
 * Sends transactional email. Uses the Resend HTTP API when RESEND_API_KEY is set
 * (no extra dependency). Without a key, the message is logged to the server console
 * so OTP sign-up still works in local development.
 */
export interface MailResult {
  delivered: boolean;
}

export async function sendMail(to: string, subject: string, text: string, html?: string): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || 'MindSafe <onboarding@resend.dev>';

  if (!apiKey) {
    console.info(`[mailer] RESEND_API_KEY not set — email not sent.\n  To: ${to}\n  Subject: ${subject}\n  ${text}`);
    return { delivered: false };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
  });
  if (!res.ok) {
    console.error('[mailer] send failed', res.status, await res.text().catch(() => ''));
    throw new Error('Email could not be sent');
  }
  return { delivered: true };
}
