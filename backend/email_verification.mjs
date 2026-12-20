import { randomInt, timingSafeEqual } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import nodemailer from 'nodemailer';

/**
 * Email verification, mirroring phone_verification.mjs.
 *
 * Two implementations with the same shape: Gmail for real delivery, and a
 * local one that writes codes to disk so the flow can be exercised without
 * sending anything or spending anything.
 */

const CODE_TTL_MS = 10 * 60_000;
const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0');

/** Constant-time compare so a wrong code cannot be narrowed by timing. */
function matches(expected, received) {
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && timingSafeEqual(a, b);
}

function body(code) {
  const text = [
    'Your Blood Link verification code is:',
    '',
    `    ${code}`,
    '',
    'It expires in 10 minutes.',
    '',
    'If you did not try to create a Blood Link account, you can ignore this',
    'email — nothing has been created.',
  ].join('\n');

  const html = `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1b1113">
  <h1 style="margin:0 0 16px;font-size:20px;color:#a72636">Blood Link</h1>
  <p style="margin:0 0 20px;line-height:1.6">Your verification code is:</p>
  <p style="margin:0 0 20px;font-size:32px;font-weight:700;letter-spacing:8px;color:#a72636">${code}</p>
  <p style="margin:0 0 20px;line-height:1.6">It expires in 10 minutes.</p>
  <p style="margin:0;font-size:14px;line-height:1.6;color:#645155">
    If you did not try to create a Blood Link account, you can ignore this email
    — nothing has been created.
  </p>
</div>`;

  return { text, html };
}

/**
 * Real delivery through Gmail.
 *
 * `appPassword` must be a Google App Password, not the account password:
 * Google stopped accepting account passwords for SMTP in 2022. Generate one
 * at myaccount.google.com/apppasswords with 2-Step Verification enabled.
 *
 * Returns null when not configured, which the routes report as a 503 rather
 * than failing mid-signup.
 */
export function createGmailEmailVerification({ user, appPassword, from }) {
  if (!user || !appPassword) return null;

  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass: appPassword },
  });

  const codes = new Map();

  return {
    async send(email) {
      const code = newCode();
      codes.set(email, { code, expires: Date.now() + CODE_TTL_MS });

      const { text, html } = body(code);
      await transport.sendMail({
        from: from || `Blood Link <${user}>`,
        to: email,
        subject: `${code} is your Blood Link verification code`,
        text,
        html,
      });
    },

    async verify(email, code) {
      const pending = codes.get(email);
      if (!pending || pending.expires <= Date.now()) {
        codes.delete(email);
        return false;
      }
      const valid = matches(pending.code, code);
      // Burn the code on success so it cannot be replayed.
      if (valid) codes.delete(email);
      return valid;
    },
  };
}

/**
 * Development delivery: writes the code to backend/data/email-outbox instead
 * of sending it. Never enable this in production — the code is readable by
 * anyone who can read the disk.
 */
export function createLocalEmailVerification(dataDir) {
  const codes = new Map();

  return {
    async send(email) {
      const code = newCode();
      codes.set(email, { code, expires: Date.now() + CODE_TTL_MS });

      const outbox = join(dataDir, 'email-outbox');
      await mkdir(outbox, { recursive: true });
      await writeFile(
        join(outbox, `${Date.now()}-${randomInt(0, 1_000_000)}.json`),
        JSON.stringify({ email, code, expiresInMinutes: 10 }, null, 2),
        { mode: 0o600, flag: 'wx' },
      );
    },

    async verify(email, code) {
      const pending = codes.get(email);
      if (!pending || pending.expires <= Date.now()) {
        codes.delete(email);
        return false;
      }
      const valid = matches(pending.code, code);
      if (valid) codes.delete(email);
      return valid;
    },
  };
}
