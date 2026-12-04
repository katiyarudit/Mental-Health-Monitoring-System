import nodemailer, { type Transporter } from 'nodemailer';

/**
 * Sends transactional email. Picks the first configured provider:
 *   1. SMTP (e.g. Gmail with an App Password): SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
 *   2. Resend HTTP API: RESEND_API_KEY
 * With neither, the message is logged to the server console so sign-up still
 * works in local development (the code is then shown on screen, dev only).
 */
export interface MailResult {
  delivered: boolean;
}

let smtp: Transporter | null = null;

function smtpTransport(): Transporter | null {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  if (!smtp) {
    const port = Number(SMTP_PORT || 465);
    smtp = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465, // 465 = TLS from the start; 587 upgrades with STARTTLS
      auth: { user: SMTP_USER, pass: SMTP_PASS.replace(/\s+/g, '') }, // Gmail shows app passwords with spaces
      pool: true,
      maxConnections: 3,
    });
  }
  return smtp;
}

function fromAddress() {
  return process.env.MAIL_FROM || (process.env.SMTP_USER ? `MindSafe <${process.env.SMTP_USER}>` : 'MindSafe <onboarding@resend.dev>');
}

export async function sendMail(to: string, subject: string, text: string, html?: string): Promise<MailResult> {
  const transport = smtpTransport();
  if (transport) {
    await transport.sendMail({ from: fromAddress(), to, subject, text, html });
    return { delivered: true };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: fromAddress(), to: [to], subject, text, html }),
    });
    if (!res.ok) {
      console.error('[mailer] Resend send failed', res.status, await res.text().catch(() => ''));
      throw new Error('Email could not be sent');
    }
    return { delivered: true };
  }

  console.info(`[mailer] No email provider configured — email not sent.\n  To: ${to}\n  Subject: ${subject}\n  ${text}`);
  return { delivered: false };
}

/** Checks the SMTP login without sending anything. */
export async function verifyMailer(): Promise<'smtp-ok' | 'resend' | 'none'> {
  const transport = smtpTransport();
  if (transport) {
    await transport.verify();
    return 'smtp-ok';
  }
  return process.env.RESEND_API_KEY ? 'resend' : 'none';
}
