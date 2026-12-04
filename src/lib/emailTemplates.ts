/**
 * Email templates. Email clients (Gmail, Outlook, Apple Mail) ignore <style> blocks
 * and modern CSS inconsistently, so this uses table layout with inline styles,
 * web-safe font stacks and a plain-text alternative.
 */
import type { OtpPurpose } from '@/models';

const C = {
  bg: '#F7F4EE',
  card: '#FFFFFF',
  ink: '#1A2422',
  ink2: '#56625F',
  ink3: '#75807D',
  line: '#E6E1D6',
  brand: '#245B4E',
  brandDark: '#163A34',
  brandSoft: '#EEF6F3',
  warnSoft: '#FDF7EC',
  warn: '#9A6512',
};

const serif = "Georgia, 'Times New Roman', serif";
const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const COPY: Record<OtpPurpose, { subject: string; preheader: string; heading: string; intro: string; cta: string }> = {
  verify: {
    subject: 'Your MindSafe verification code',
    preheader: 'Use this code to confirm your email and finish creating your account.',
    heading: 'Confirm your email',
    intro: 'Welcome to MindSafe. Enter this code in the app to confirm your email and finish creating your private space.',
    cta: 'Enter this code on the verification screen',
  },
  login: {
    subject: 'Your MindSafe sign-in code',
    preheader: 'Use this one-time code to sign in to MindSafe.',
    heading: 'Your sign-in code',
    intro: 'Here is your one-time code to sign in to MindSafe. No password needed.',
    cta: 'Enter this code on the sign-in screen',
  },
  reset: {
    subject: 'Reset your MindSafe password',
    preheader: 'Use this code to set a new password.',
    heading: 'Reset your password',
    intro: 'We received a request to reset your MindSafe password. Enter this code in the app, then choose a new password.',
    cta: 'Enter this code with your new password',
  },
};

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export function otpEmail({
  code,
  purpose,
  name,
  minutes,
}: {
  code: string;
  purpose: OtpPurpose;
  name?: string;
  minutes: number;
}) {
  const copy = COPY[purpose];
  const first = name?.trim().split(/\s+/)[0];
  const greeting = first ? `Hi ${escapeHtml(first)},` : 'Hi there,';
  const year = new Date().getFullYear();

  const digits = code
    .split('')
    .map(
      (d) => `<td style="padding:0 3px;">
        <div style="width:38px;height:50px;line-height:50px;text-align:center;border-radius:10px;background:${C.brandSoft};border:1px solid #B6D8CD;font-family:${sans};font-size:24px;font-weight:700;color:${C.brandDark};">${d}</div>
      </td>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${copy.subject}</title>
</head>
<body style="margin:0;padding:0;background:${C.bg};-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${copy.preheader} Code: ${code}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
    <tr>
      <td align="center" style="padding:28px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">

          <!-- Brand -->
          <tr>
            <td style="padding:0 4px 20px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="width:36px;height:36px;border-radius:10px;background:${C.brand};text-align:center;vertical-align:middle;font-family:${serif};font-size:20px;line-height:36px;color:#ffffff;">m</td>
                  <td style="padding-left:10px;font-family:${serif};font-size:20px;font-weight:600;color:${C.ink};">MindSafe</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:${C.card};border:1px solid ${C.line};border-radius:20px;padding:28px 20px;">
              <h1 style="margin:0 0 8px;font-family:${serif};font-size:26px;line-height:1.2;font-weight:600;color:${C.ink};">${copy.heading}</h1>
              <p style="margin:0 0 4px;font-family:${sans};font-size:15px;line-height:1.6;color:${C.ink};">${greeting}</p>
              <p style="margin:0 0 24px;font-family:${sans};font-size:15px;line-height:1.6;color:${C.ink2};">${copy.intro}</p>

              <p style="margin:0 0 10px;font-family:${sans};font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${C.ink3};">Your code</p>
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px -3px;">
                <tr>${digits}</tr>
              </table>
              <p style="margin:0 0 24px;font-family:${sans};font-size:13px;color:${C.ink3};">${copy.cta}. It expires in <strong style="color:${C.ink};">${minutes} minutes</strong> and can only be used once.</p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.warnSoft};border-radius:12px;">
                <tr>
                  <td style="padding:14px 16px;font-family:${sans};font-size:13px;line-height:1.55;color:${C.warn};">
                    <strong>Didn't ask for this?</strong> You can safely ignore this email — no one can get in without the code.
                    MindSafe will never ask you to share this code with anyone, including your counsellor.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Support -->
          <tr>
            <td style="padding:20px 8px 0;font-family:${sans};font-size:13px;line-height:1.6;color:${C.ink2};text-align:center;">
              Need to talk to someone now? Call <strong style="color:${C.ink};">Tele-MANAS 14416</strong> (free, 24×7).<br>
              In an emergency, call <strong style="color:${C.ink};">112</strong>.
            </td>
          </tr>
          <tr>
            <td style="padding:16px 8px 0;font-family:${sans};font-size:11px;line-height:1.6;color:${C.ink3};text-align:center;">
              This is an automated message from MindSafe — please don't reply.<br>
              © ${year} MindSafe · Confidential wellbeing support
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `${copy.heading}

${first ? `Hi ${first},` : 'Hi there,'}

${copy.intro}

Your code: ${code}

It expires in ${minutes} minutes and can only be used once.

Didn't ask for this? You can ignore this email. MindSafe will never ask you to share this code with anyone.

Need to talk to someone now? Call Tele-MANAS 14416 (free, 24x7). In an emergency, call 112.

— MindSafe`;

  return { subject: copy.subject, html, text };
}
