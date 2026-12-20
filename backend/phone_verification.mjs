import { randomInt, timingSafeEqual } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export function createTwilioPhoneVerification({ accountSid, authToken, serviceSid }) {
  if (!accountSid || !authToken || !serviceSid) return null;

  const authorization = `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`;
  const endpoint = `https://verify.twilio.com/v2/Services/${encodeURIComponent(serviceSid)}`;
  const post = async (path, fields) => {
    const response = await fetch(`${endpoint}/${path}.json`, {
      method: 'POST',
      headers: {
        Authorization: authorization,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(fields),
    });
    if (!response.ok) throw new Error(`Twilio Verify returned HTTP ${response.status}`);
    return response.json();
  };

  return {
    async send(phoneNumber) {
      await post('Verifications', { To: phoneNumber, Channel: 'sms' });
    },
    async verify(phoneNumber, code) {
      const result = await post('VerificationCheck', { To: phoneNumber, Code: code });
      return result.status === 'approved';
    },
  };
}

export function createLocalPhoneVerification(dataDir) {
  const codes = new Map();
  return {
    async send(phoneNumber) {
      const code = String(randomInt(0, 1000000)).padStart(6, '0');
      codes.set(phoneNumber, { code, expires: Date.now() + 10 * 60_000 });
      const outbox = join(dataDir, 'phone-outbox');
      await mkdir(outbox, { recursive: true });
      await writeFile(
        join(outbox, `${Date.now()}-${randomInt(0, 1_000_000)}.json`),
        JSON.stringify({ phoneNumber, code, expiresInMinutes: 10 }, null, 2),
        { mode: 0o600, flag: 'wx' },
      );
    },
    async verify(phoneNumber, code) {
      const pending = codes.get(phoneNumber);
      if (!pending || pending.expires <= Date.now()) {
        codes.delete(phoneNumber);
        return false;
      }
      const expected = Buffer.from(pending.code);
      const received = Buffer.from(code);
      const valid = expected.length === received.length && timingSafeEqual(expected, received);
      if (valid) codes.delete(phoneNumber);
      return valid;
    },
  };
}
