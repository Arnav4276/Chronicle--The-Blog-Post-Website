import nodemailer from 'nodemailer';
import type { ValidatedContactPayload } from './validation.js';

export class MailConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MailConfigurationError';
  }
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatContactEmail(input: ValidatedContactPayload): {
  subjectLine: string;
  textBody: string;
  htmlBody: string;
} {
  const fullName = `${input.first_name} ${input.last_name}`.trim();
  const subjectLine = `[Chronicle Contact] ${input.subject} — ${fullName}`;
  const textBody = [
    `New contact message submitted on Chronicle`,
    ``,
    `Name: ${fullName}`,
    `Email: ${input.email}`,
    `Subject: ${input.subject}`,
    ``,
    `Message:`,
    input.message,
  ].join('\n');

  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(input.email);
  const safeSubject = escapeHtml(input.subject);
  const safeMessageHtml = escapeHtml(input.message).replace(/\r?\n/g, '<br>');

  const htmlBody = `
<div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #FAF7EF; color: #141311; border: 1px solid #DDD4C3;">
  <p style="font-family: monospace; font-size: 12px; color: #E83E1E; margin: 0 0 8px;">CHRONICLE &middot; EDITORIAL DESK</p>
  <h2 style="margin: 0 0 16px; font-size: 22px;">${safeSubject}</h2>
  <p style="margin: 0 0 6px; font-size: 14px;"><strong>From:</strong> ${safeName} (${safeEmail})</p>
  <hr style="border: 0; border-top: 1px solid #DDD4C3; margin: 16px 0;" />
  <div style="font-family: sans-serif; font-size: 15px; line-height: 1.6; color: #141311;">
    ${safeMessageHtml}
  </div>
</div>`.trim();

  return { subjectLine, textBody, htmlBody };
}

function cleanEnvValue(value: string | undefined): string {
  const trimmed = (value || '').trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function getMailConfig(env: NodeJS.ProcessEnv = process.env): {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  recipient: string;
  resendApiKey: string;
} {
  const smtpHost = cleanEnvValue(env.SMTP_HOST) || 'smtp.gmail.com';
  const parsedPort = Number.parseInt(cleanEnvValue(env.SMTP_PORT) || '465', 10);
  const smtpPort = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 465;
  const smtpUser =
    cleanEnvValue(env.SMTP_USER) ||
    cleanEnvValue(env.GMAIL_USER) ||
    cleanEnvValue(env.EMAIL_USER) ||
    cleanEnvValue(env.MAIL_USER);
  const smtpPass =
    cleanEnvValue(env.SMTP_PASS) ||
    cleanEnvValue(env.GMAIL_APP_PASSWORD) ||
    cleanEnvValue(env.GMAIL_PASS) ||
    cleanEnvValue(env.EMAIL_PASS) ||
    cleanEnvValue(env.MAIL_PASS);
  const recipient =
    cleanEnvValue(env.CONTACT_TO_EMAIL) ||
    cleanEnvValue(env.TO_EMAIL) ||
    smtpUser;
  const resendApiKey = cleanEnvValue(env.RESEND_API_KEY);

  return { smtpHost, smtpPort, smtpUser, smtpPass, recipient, resendApiKey };
}

export function isMailConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  const cfg = getMailConfig(env);
  const hasSmtp = Boolean(cfg.smtpUser && cfg.smtpPass && cfg.recipient);
  const hasResend = Boolean(cfg.resendApiKey && cfg.recipient);
  return hasSmtp || hasResend;
}

export async function sendContactEmail(
  input: ValidatedContactPayload,
  env: NodeJS.ProcessEnv = process.env
): Promise<{ messageId: string; provider: 'smtp' | 'resend' }> {
  const cfg = getMailConfig(env);
  const { subjectLine, textBody, htmlBody } = formatContactEmail(input);
  const senderName = `${input.first_name} ${input.last_name}`.replace(/"/g, '');

  if (cfg.smtpUser && cfg.smtpPass && cfg.recipient) {
    const transporter = nodemailer.createTransport({
      host: cfg.smtpHost,
      port: cfg.smtpPort,
      secure: cfg.smtpPort === 465,
      auth: {
        user: cfg.smtpUser,
        pass: cfg.smtpPass,
      },
      connectionTimeout: 12000,
      greetingTimeout: 12000,
      socketTimeout: 15000,
    });

    const info = await transporter.sendMail({
      from: `"Chronicle Contact Desk" <${cfg.smtpUser}>`,
      to: cfg.recipient,
      replyTo: `"${senderName}" <${input.email}>`,
      subject: subjectLine,
      text: textBody,
      html: htmlBody,
    });

    return {
      messageId: info.messageId || `smtp-${Date.now()}`,
      provider: 'smtp',
    };
  }

  if (cfg.resendApiKey && cfg.recipient) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Chronicle Contact <onboarding@resend.dev>',
          to: [cfg.recipient],
          reply_to: input.email,
          subject: subjectLine,
          text: textBody,
          html: htmlBody,
        }),
        signal: controller.signal,
      });

      const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      if (!response.ok) {
        const errMsg = typeof body.message === 'string' ? body.message : `HTTP ${response.status}`;
        throw new Error(`Resend API error: ${errMsg}`);
      }

      return {
        messageId: typeof body.id === 'string' ? body.id : `resend-${Date.now()}`,
        provider: 'resend',
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new MailConfigurationError(
    'Real email delivery requires server mail secrets (SMTP_USER and SMTP_PASS, or RESEND_API_KEY and CONTACT_TO_EMAIL) to be configured.'
  );
}
