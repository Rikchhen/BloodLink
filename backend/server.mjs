import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { createApp } from './app.mjs';
import { createLocalPhoneVerification, createTwilioPhoneVerification } from './phone_verification.mjs';
import { createGmailEmailVerification, createLocalEmailVerification } from './email_verification.mjs';

const dataDir = process.env.BLOODLINK_DATA_DIR || fileURLToPath(new URL('./data/', import.meta.url));
const demo = process.env.BLOODLINK_DEMO === 'true';
// Local recovery testing writes codes only to disk, never to an HTTP response.
const resetDelivery = process.env.BLOODLINK_MAIL_MODE === 'local' ? async message => {
  const outbox = join(dataDir, 'outbox'); await mkdir(outbox, { recursive: true });
  await writeFile(join(outbox, `${Date.now()}-${randomUUID()}.json`), JSON.stringify(message, null, 2), { mode: 0o600 });
} : null;
const localPhone = process.env.BLOODLINK_PHONE_MODE === 'local';
const phoneVerification = localPhone
  ? createLocalPhoneVerification(dataDir)
  : createTwilioPhoneVerification({
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    serviceSid: process.env.TWILIO_VERIFY_SERVICE_SID,
  });
// Email verification. BLOODLINK_EMAIL_MODE=local writes codes to
// data/email-outbox for testing; otherwise real mail needs a Gmail App
// Password (NOT the account password — Google stopped accepting those).
const localEmail = process.env.BLOODLINK_EMAIL_MODE === 'local';
const emailVerification = localEmail
  ? createLocalEmailVerification(dataDir)
  : createGmailEmailVerification({
    user: process.env.GMAIL_USER,
    appPassword: process.env.GMAIL_APP_PASSWORD,
    from: process.env.GMAIL_FROM,
  });

const app = await createApp({ database: join(dataDir, 'bloodlink.sqlite'), dataDir, demo, resetDelivery,
  localRecovery: process.env.BLOODLINK_MAIL_MODE === 'local', phoneVerification,
  localPhoneVerification: localPhone,
  emailVerification, localEmailVerification: localEmail,
  allowedOrigins: (process.env.BLOODLINK_CORS_ORIGINS ?? '').split(',').filter(Boolean) });
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 5050);
app.server.listen(port, host, () => console.log(`BloodLink backend ready at http://${host}:${port} (${demo ? 'local demo' : 'local'}).`));
app.server.on('error', error => { console.error(`Cannot start backend: ${error.code}`); app.db.close(); process.exitCode = 1; });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => { await app.close(); process.exit(0); });
