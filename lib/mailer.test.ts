import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, formatContactEmail, getMailConfig, isMailConfigured, MailConfigurationError, sendContactEmail } from './mailer.js';

test('escapeHtml neutralizes HTML special characters in contact fields', () => {
  assert.equal(escapeHtml('<script>alert("xss")</script> & \'test\''), '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;');
});

test('formatContactEmail builds escaped HTML and clean text payload', () => {
  const formatted = formatContactEmail({
    first_name: 'Priya',
    last_name: 'Singh',
    email: 'priya@example.com',
    subject: 'Editorial Pitch',
    message: 'Hello <b>team</b>\nSecond line',
  });

  assert.equal(formatted.subjectLine, '[Chronicle Contact] Editorial Pitch — Priya Singh');
  assert.ok(formatted.textBody.includes('Name: Priya Singh'));
  assert.ok(formatted.textBody.includes('Email: priya@example.com'));
  assert.ok(formatted.htmlBody.includes('Hello &lt;b&gt;team&lt;/b&gt;<br>Second line'));
});

test('isMailConfigured checks SMTP or Resend credentials cleanly', () => {
  assert.equal(isMailConfigured({}), false);
  assert.equal(isMailConfigured({ SMTP_USER: 'me@gmail.com', SMTP_PASS: 'apppass' }), true);
  assert.equal(getMailConfig({ SMTP_USER: 'me@gmail.com', SMTP_PASS: 'apppass' }).recipient, 'me@gmail.com');
  assert.equal(isMailConfigured({ RESEND_API_KEY: 're_123', CONTACT_TO_EMAIL: 'desk@example.com' }), true);
  assert.equal(isMailConfigured({ RESEND_API_KEY: 're_123' }), false);
  assert.equal(isMailConfigured({ SMTP_USER: '"me@gmail.com"', SMTP_PASS: '"abcd efgh"' }), true);
  assert.equal(getMailConfig({ SMTP_USER: '"me@gmail.com"' }).smtpUser, 'me@gmail.com');
  assert.equal(isMailConfigured({ GMAIL_USER: 'me@gmail.com', GMAIL_APP_PASSWORD: 'app' }), true);
});

test('sendContactEmail throws MailConfigurationError when secrets are missing', async () => {
  await assert.rejects(
    () =>
      sendContactEmail(
        {
          first_name: 'Alex',
          last_name: 'Ray',
          email: 'alex@example.com',
          subject: 'General Inquiry',
          message: 'Testing delivery check.',
        },
        {}
      ),
    (err: unknown) => err instanceof MailConfigurationError
  );
});
