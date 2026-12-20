# BloodLink local backend

This server implements the mobile client's API using Node.js 24 LTS and a
persistent SQLite database. No npm dependencies or separate database installation
are required. Node's built-in SQLite and crypto APIs are documented at
https://nodejs.org/docs/latest-v24.x/api/sqlite.html and
https://nodejs.org/docs/latest-v24.x/api/crypto.html.

## Start and test

From this directory in PowerShell:

```powershell
.\start.ps1 -Demo -LocalMail -LocalPhone
node --test test/api.test.mjs
```

The startup script uses Node on PATH, or the Node runtime already installed on
this PC. Without the switches, no demo hospital or local outboxes are enabled.
The VS Code launch task enables local outboxes for development. Local phone
codes are written to `data/phone-outbox`; this mode is for development only.
Health check: `http://127.0.0.1:5050/api/health`.
Android emulator URL: `http://10.0.2.2:5050/api`.

There are no preset accounts or administrator passwords. Register in the app.
All eight blood groups are seeded once with persistent IDs. Demo mode creates
one clearly labelled fictional hospital in Kathmandu for testing only; it does
not claim the hospital exists or can provide blood.

## Storage and settings

`data/bloodlink.sqlite` holds users, salted password hashes, hashed sessions,
requests, hospitals, phone-verification proofs, and donation ratings. Images are
in `data/uploads`.
The data directory is excluded from version control. Preserve it between runs.
For a simple consistent backup, stop the server and copy the entire data folder;
restore it while the server is stopped. Do not copy only the database while a
writer is active because recent changes may be in its WAL file.

Environment variables:

| Variable | Default / purpose |
| --- | --- |
| `HOST` | `127.0.0.1`; local access only |
| `PORT` | `5050` |
| `BLOODLINK_DATA_DIR` | `backend/data`; use an absolute path to override |
| `BLOODLINK_DEMO` | `true` explicitly enables the demo hospital |
| `BLOODLINK_MAIL_MODE` | `local` writes test recovery messages to `data/outbox` |
| `BLOODLINK_PHONE_MODE` | `local` writes test OTPs to `data/phone-outbox`; never use in production |
| `TWILIO_ACCOUNT_SID` | Twilio account SID for production SMS |
| `TWILIO_AUTH_TOKEN` | Twilio auth token for production SMS |
| `TWILIO_VERIFY_SERVICE_SID` | Twilio Verify service SID |
| `BLOODLINK_CORS_ORIGINS` | Comma-separated exact allowed browser origins; none by default |

For real phone verification, configure all three Twilio variables and leave
`BLOODLINK_PHONE_MODE` unset. An OTP must be verified before an account can be
created, and each phone number can be used by only one account. Without Twilio
configuration, verification is unavailable unless explicit local test mode is
enabled. Local test codes are not returned by the API or shown in the app.

The default loopback binding works with the Android emulator. Physical phones
need a reachable address and a deliberate host/firewall configuration.

## Implemented routes

All routes below start with `/api`. Responses use `success`, `data`, and an
optional `message`; errors have meaningful HTTP status codes.

| Area | Endpoints |
| --- | --- |
| Accounts | POST `/auth/phone-verification/send`, `/auth/phone-verification/verify`, `/auth/register`, `/auth/login`, `/auth/logout` |
| Recovery | POST `/auth/forgot-password`, `/auth/reset-password` |
| Profile and donors | GET `/user/profile`, GET `/user/donors`, PUT `/user/update-profile`, PUT `/user/profile/upload` |
| Blood groups | GET `/bloodGroup`, `/bloodGroup/:id` |
| Hospitals | GET `/hospital`, `/hospital/:id` |
| Requests | POST/GET `/request`, GET/PATCH/DELETE `/request/:id` |
| Donation | PATCH `/request/:id/accept`, `/request/:id/finish` |
| Ratings | POST `/request/:id/rating` |
| History and search | GET `/request/my/history`, `/request/matched` |
| Legacy client lock calls | PATCH `/user/:userId/lock-active-request/:requestId` and `/user/:userId/unlock-active-request/:requestId` |
| Administrator | POST `/admin/hospitals/create`, `/admin/bloodGroups/create` |

Authentication uses expiring opaque bearer tokens (seven days). Passwords use
salted scrypt hashes. Recovery codes expire in 15 minutes, are single-use, and
revoke prior sessions. Login and recovery are rate limited. Recovery responses
do not reveal whether an email exists. In local mail mode codes are **not emailed**;
open the latest message in `data/outbox`, paste its code into the app, then remove
the test message when finished. Without a delivery adapter, recovery returns a
clear configuration error. `createApp` accepts a `resetDelivery` adapter for a
future authenticated mail provider; no external provider is configured yet.

Only owners may edit/delete pending requests. Only a requester or assigned donor
may finish an accepted request. Acceptance and its donor lock are atomic, with a
database uniqueness constraint preventing two ongoing donations for one donor.
Repeat acceptance/finish by the same authorized participant is idempotent.
Contact numbers are returned to participants; user emails, dates of birth and
health profiles are excluded from public request listings. Profile images have
random names, size limits, and PNG/JPEG signature checks. Images are publicly
readable by URL, matching the existing mobile client.

Matched requests use the hospital's distance from the supplied coordinates and
an exact blood-group match. This is a search filter, not a clinical eligibility
or transfusion-compatibility decision. Users' entered request details are visible
to authenticated users, so avoid putting private identifiers into that field.

After a donation is finished, each participant can submit one 1–5 star rating
for the other participant. The donor directory returns available verified users
with the signed-in user's blood group, sorted by average rating (then rating
count). Directory results do not expose phone numbers or email addresses.

## Verified hospitals and administration

Import a reviewed JSON array (longitude first, then latitude):

```json
[
  {
    "_id": "your-stable-hospital-id",
    "name": "Verified hospital name",
    "location": { "type": "Point", "coordinates": [85.324, 27.7172] },
    "isActive": true
  }
]
```

```powershell
node manage.mjs import-hospitals verified-hospitals.json
node manage.mjs promote-admin your-existing-account@example.com
```

Promotion is a local operator action on an existing account; registration cannot
assign administrator privileges. Re-importing an existing ID updates it. To
retire demo data, import its actual ID with `isActive: false`. Do not delete rows
referenced by historical requests.

## Remaining work before public deployment

This is a tested local backend, not a deployed public blood-donation service.
Live use still needs verified hospital data, Twilio Verify credentials, email
delivery and email ownership verification, HTTPS hosting, managed backups and
retention/access policies for
personal information. Email changes are rejected until verification is available.
The server uses one local SQLite writer and in-memory rate limits; multi-instance
deployment needs a shared limiter and an appropriate database strategy. Profile
uploads check signatures, not a complete image decode/re-encode pipeline. The
local recovery outbox must never be exposed by a production web server.

Tests use an isolated temporary database and test accounts; they do not modify
the running app database. They exercise validation, authorization, private field
redaction, acceptance races, lifecycle/history, uploads, recovery, persistence,
and logout.


## Email verification (added for the web app)

Signup can now prove the email address is real, mirroring the existing phone
flow.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/auth/email-verification/send` | Emails a 6-digit code |
| `POST /api/auth/email-verification/verify` | Exchanges the code for a 10-minute `verificationToken` |

`POST /api/auth/register` accepts an optional `emailVerificationToken`.

**It is optional on purpose.** The Flutter app does not send it, and making it
mandatory would break every existing client. When present it is verified and
the account is stored with `emailVerified: true`; when absent the account is
created with `emailVerified: false`, exactly as before.

### Configuration

Testing — writes codes to `data/email-outbox/` instead of sending:

```powershell
$env:BLOODLINK_EMAIL_MODE = "local"
```

Real delivery through Gmail:

```powershell
$env:GMAIL_USER = "you@gmail.com"
$env:GMAIL_APP_PASSWORD = "xxxxxxxxxxxxxxxx"
$env:GMAIL_FROM = "Blood Link <you@gmail.com>"   # optional
```

`GMAIL_APP_PASSWORD` must be a Google **App Password**, not the account
password — Google stopped accepting account passwords for SMTP in 2022.
Generate one at myaccount.google.com/apppasswords with 2-Step Verification
enabled. Keep it in the environment, never in source.

`GET /api/health` reports `emailVerification` as `configured`,
`local-outbox` or `not-configured`.

> Mail sent from a `gmail.com` address programmatically often lands in spam,
> and Gmail caps sending at roughly 500/day. A dedicated provider is worth
> considering if real users start signing up.

### New dependency

This adds `nodemailer`, the first runtime dependency in this backend. It
handles SMTP, which is fiddly to get right by hand.
