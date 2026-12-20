import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { openStore, groups } from './store.mjs';
import { check, HttpError, text, email, password, phone, accountPhone, choice, coordinates, profile } from './validation.mjs';
import { token, digest, hashPassword, verifyPassword } from './security.mjs';

const now = () => new Date().toISOString();
const parse = row => row ? JSON.parse(row.doc) : null;
const day = 86400000;

// A single local server owns this database. All state transitions below are
// synchronous transactions; no network or password hashing occurs inside them.
export async function createApp({ database = ':memory:', dataDir, demo = false,
  allowedOrigins = [], resetDelivery = null, localRecovery = false, phoneVerification = null,
  localPhoneVerification = false, emailVerification = null,
  localEmailVerification = false } = {}) {
  const db = openStore(database);
  const dummyPassword = await hashPassword(token());
  const one = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const transaction = fn => {
    db.exec('BEGIN IMMEDIATE');
    try { const result = fn(); db.exec('COMMIT'); return result; }
    catch (error) { db.exec('ROLLBACK'); throw error; }
  };
  const blood = id => { const row = one('SELECT * FROM blood WHERE id=?', id); return row && { _id: row.id, bloodGroup: row.name }; };
  const hospital = id => parse(one('SELECT * FROM hospitals WHERE id=?', id));
  const userRow = id => one('SELECT * FROM users WHERE id=?', id);
  const active = id => one("SELECT id FROM requests WHERE donor=? AND status='accepted'", id)?.id ?? null;
  const user = id => {
    const doc = parse(userRow(id));
    if (!doc) return null;
    const aggregate = one('SELECT AVG(score) AS average, COUNT(*) AS count FROM ratings WHERE rated_user_id=?', id);
    return { ...doc, bloodId: blood(doc.bloodId), activeAcceptedRequestId: active(id),
      ratingAverage: Number(aggregate.average ?? 0), ratingCount: aggregate.count,
      // Clients need this to decide whether to offer the administration area.
      // Every administrative route still checks the admins table itself, so
      // this flag grants nothing on its own.
      isAdmin: !!one('SELECT user_id FROM admins WHERE user_id=?', id) };
  };
  const saveHospital = body => {
    const doc = { _id: randomUUID(), name: text(body.name, 'Hospital name', 150),
      location: coordinates(body.location), isActive: true };
    run('INSERT INTO hospitals VALUES (?, ?)', doc._id, JSON.stringify(doc));
    return doc;
  };
  if (demo && !one('SELECT id FROM hospitals LIMIT 1')) {
    saveHospital({ name: 'DEMO Hospital — testing only', location: { type: 'Point', coordinates: [85.324, 27.7172] } });
  }
  const requestRow = id => one('SELECT * FROM requests WHERE id=?', id);
  const requestView = (row, viewer) => {
    if (!row) return null;
    const participant = row.owner === viewer || row.donor === viewer;
    const contact = id => {
      const u = user(id);
      return u && { _id: u._id, fullName: u.fullName, profilePicture: u.profilePicture,
        bloodId: u.bloodId, email: '', phoneNumber: participant ? u.phoneNumber : '',
        ratingAverage: u.ratingAverage, ratingCount: u.ratingCount };
    };
    const doc = parse(row);
    const ownRating = participant
      ? one('SELECT score FROM ratings WHERE request_id=? AND reviewer_id=?', row.id, viewer)?.score ?? null
      : null;
    return { ...doc, patientName: participant ? doc.patientName : null,
      patientPhone: participant ? doc.patientPhone : null,
      relationToPatient: participant ? doc.relationToPatient : null,
      recipientBloodId: blood(row.blood_id), hospitalId: hospital(row.hospital_id),
      postedBy: contact(row.owner), donorId: row.donor ? contact(row.donor) : null,
      requestStatus: row.status, canRate: row.status === 'finished' && participant && ownRating === null,
      myRating: ownRating };
  };
  const requestInput = body => {
    const b = text(body.recipientBloodId, 'Blood group', 80);
    const h = text(body.hospitalId, 'Hospital', 80);
    check(blood(b), 400, 'Choose an existing blood group.');
    check(hospital(h)?.isActive, 400, 'Choose an active hospital.');
    const requestFor = choice(body.requestFor, ['self', 'others'], 'request recipient');
    return { recipientBloodId: b, hospitalId: h, requestFor,
      recipientDetails: text(body.recipientDetails, 'Request details', 2000),
      recipientCondition: choice(body.recipientCondition, ['critical', 'urgent', 'stable'], 'condition'),
      relationToPatient: requestFor === 'others' ? text(body.relationToPatient, 'Relationship', 100) : null,
      patientName: requestFor === 'others' ? text(body.patientName, 'Patient name', 100) : null,
      patientPhone: requestFor === 'others' ? phone(body.patientPhone) : null };
  };
  const limits = new Map();
  function limit(key, max) {
    const time = Date.now();
    for (const [k, value] of limits) if (value.until <= time) limits.delete(k);
    const value = limits.get(key) ?? { count: 0, until: time + 15 * 60000 };
    value.count++; limits.set(key, value);
    check(value.count <= max, 429, 'Too many attempts. Try again in 15 minutes.');
  }
  async function bodyBuffer(req, max = 65536) {
    const chunks = []; let length = 0;
    for await (const chunk of req) {
      length += chunk.length; check(length <= max, 413, 'Upload or request is too large.'); chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }
  async function jsonBody(req) {
    check((req.headers['content-type'] ?? '').startsWith('application/json'), 415, 'Send JSON data.');
    try {
      const obj = JSON.parse((await bodyBuffer(req)).toString());
      check(obj && typeof obj === 'object' && !Array.isArray(obj), 400, 'Invalid JSON object.'); return obj;
    } catch (error) { if (error instanceof HttpError) throw error; throw new HttpError(400, 'Invalid JSON.'); }
  }
  const authenticate = req => {
    const raw = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization ?? '')?.[1];
    check(raw, 401, 'Please log in.');
    const session = one('SELECT * FROM sessions WHERE hash=? AND expires>?', digest(raw), Date.now());
    check(session, 401, 'Your session expired. Please log in again.');
    return session.user_id;
  };
  const requireAdmin = uid => check(one('SELECT user_id FROM admins WHERE user_id=?', uid), 403, 'Administrator access required.');
  const server = createServer(async (req, res) => {
    const send = (data, status = 200, extra = {}) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: true, data, ...extra }));
    };
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    try {
      const origin = req.headers.origin;
      if (origin) {
        check(allowedOrigins.includes(origin), 403, 'This browser origin is not allowed.');
        res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      }
      if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
      const url = new URL(req.url, 'http://localhost');
      const path = url.pathname.replace(/\/$/, '');
      const method = req.method;
      limit(`all:${req.socket.remoteAddress}`, 1000);
      if (path === '/api/health' && method === 'GET') return send({
        status: 'ok', mode: demo ? 'local-demo' : 'local',
        passwordReset: resetDelivery ? (localRecovery ? 'local-outbox' : 'configured') : 'not-configured',
        phoneVerification: phoneVerification ? (localPhoneVerification ? 'local-outbox' : 'configured') : 'not-configured',
        emailVerification: emailVerification ? (localEmailVerification ? 'local-outbox' : 'configured') : 'not-configured',
      });
      if (path.startsWith('/uploads/') && method === 'GET') {
        const name = path.slice('/uploads/'.length);
        check(/^[a-f0-9-]{36}\.(jpg|png)$/.test(name), 404, 'Image not found.');
        let image;
        try { image = await readFile(join(dataDir, 'uploads', name)); }
        catch { throw new HttpError(404, 'Image not found.'); }
        res.writeHead(200, { 'Content-Type': name.endsWith('.png') ? 'image/png' : 'image/jpeg' }); return res.end(image);
      }
      if (path === '/api/bloodGroup' && method === 'GET') return send(all('SELECT * FROM blood ORDER BY rowid').map(r => blood(r.id)));
      if (path.startsWith('/api/bloodGroup/') && method === 'GET') {
        const result = blood(path.split('/').at(-1)); check(result, 404, 'Blood group not found.'); return send(result);
      }
      // A shared request link is opened by people who have no account, so
      // this one route is deliberately unauthenticated. It returns only the
      // fields a stranger may see: no name, number or address, and nothing
      // about the patient.
      const publicMatch = /^\/api\/request\/([^/]+)\/public$/.exec(path);
      if (publicMatch && method === 'GET') {
        limit(`public:${req.socket.remoteAddress}`, 200);
        const row = requestRow(publicMatch[1]);
        check(row, 404, 'That request no longer exists.');
        const doc = parse(row);
        return send({
          _id: doc._id,
          recipientBloodId: blood(row.blood_id),
          hospitalId: hospital(row.hospital_id),
          recipientDetails: doc.recipientDetails,
          recipientCondition: doc.recipientCondition,
          requestStatus: row.status,
          createdAt: doc.createdAt,
        });
      }
      if (path === '/api/hospital' && method === 'GET') return send(all('SELECT * FROM hospitals').map(parse).filter(h => h.isActive));
      if (path.startsWith('/api/hospital/') && method === 'GET') {
        const result = hospital(path.split('/').at(-1)); check(result, 404, 'Hospital not found.'); return send(result);
      }
      if (path === '/api/auth/register' && method === 'POST') {
        limit(`register:${req.socket.remoteAddress}`, 20);
        const body = await jsonBody(req); const doc = profile(body);
        check(blood(doc.bloodId), 400, 'Choose an existing blood group.');
        password(body.password); check(body.password === body.confirmPassword, 400, 'Passwords do not match.');
        // Optional, like the email token. The Flutter app still sends it and
        // is verified as before; the web app verifies the email instead, so
        // people are not asked for two codes to create one account.
        let proofHash = null;
        if (body.phoneVerificationToken !== undefined && body.phoneVerificationToken !== null) {
          proofHash = digest(text(body.phoneVerificationToken, 'Phone verification token', 64, 64));
          check(one('SELECT hash FROM phone_verifications WHERE hash=? AND phone_number=? AND expires>?', proofHash, doc.phoneNumber, Date.now()),
            400, 'Verify this phone number before creating your account.');
        }
        // Optional on purpose: the mobile app does not send this yet, and
        // making it mandatory would break every existing client. When it is
        // present we check it properly and record a verified email.
        let emailProofHash = null;
        if (body.emailVerificationToken !== undefined && body.emailVerificationToken !== null) {
          emailProofHash = digest(text(body.emailVerificationToken, 'Email verification token', 64, 64));
          check(one('SELECT hash FROM email_verifications WHERE hash=? AND email=? AND expires>?',
            emailProofHash, doc.email, Date.now()), 400, 'Verify this email address before creating your account.');
        }
        const encoded = await hashPassword(body.password);
        doc._id = randomUUID(); doc.profilePicture = null;
        doc.phoneVerified = proofHash !== null;
        doc.emailVerified = emailProofHash !== null;
        doc.createdAt = doc.updatedAt = now();
        transaction(() => {
          check(!one('SELECT id FROM users WHERE email=?', doc.email), 409, 'This email is already registered.');
          check(!one('SELECT id FROM users WHERE phone_number=?', doc.phoneNumber), 409, 'This phone number is already registered.');
          if (proofHash) {
            check(one('SELECT hash FROM phone_verifications WHERE hash=? AND phone_number=? AND expires>?', proofHash, doc.phoneNumber, Date.now()),
              400, 'Verify this phone number before creating your account.');
          }
          run('INSERT INTO users (id, email, password, doc, phone_number) VALUES (?, ?, ?, ?, ?)',
            doc._id, doc.email, encoded, JSON.stringify(doc), doc.phoneNumber);
          if (emailProofHash) {
            check(one('SELECT hash FROM email_verifications WHERE hash=? AND email=? AND expires>?',
              emailProofHash, doc.email, Date.now()), 400, 'Verify this email address before creating your account.');
          }
          if (proofHash) run('DELETE FROM phone_verifications WHERE hash=?', proofHash);
          if (emailProofHash) run('DELETE FROM email_verifications WHERE hash=?', emailProofHash);
        });
        return send(user(doc._id), 201);
      }
      if (path === '/api/auth/phone-verification/send' && method === 'POST') {
        limit(`phone-send-ip:${req.socket.remoteAddress}`, 5);
        check(phoneVerification, 503, 'Phone verification delivery has not been configured.');
        const phoneNumber = accountPhone((await jsonBody(req)).phoneNumber);
        limit(`phone-send:${digest(phoneNumber)}`, 3);
        check(!one('SELECT id FROM users WHERE phone_number=?', phoneNumber), 409, 'This phone number is already registered.');
        await phoneVerification.send(phoneNumber);
        return send({ phoneNumber, expiresInMinutes: 10 }, 202);
      }
      if (path === '/api/auth/phone-verification/verify' && method === 'POST') {
        limit(`phone-verify-ip:${req.socket.remoteAddress}`, 15);
        check(phoneVerification, 503, 'Phone verification delivery has not been configured.');
        const body = await jsonBody(req);
        const phoneNumber = accountPhone(body.phoneNumber);
        limit(`phone-verify:${digest(phoneNumber)}`, 10);
        const code = text(body.code, 'Verification code', 6, 6);
        check(/^\d{6}$/.test(code), 400, 'Enter the six-digit verification code.');
        check(await phoneVerification.verify(phoneNumber, code), 400, 'The verification code is incorrect or expired.');
        const verificationToken = token();
        run('DELETE FROM phone_verifications WHERE expires<=?', Date.now());
        run('INSERT INTO phone_verifications VALUES (?, ?, ?)', digest(verificationToken), phoneNumber, Date.now() + 10 * 60_000);
        return send({ verificationToken, expiresInMinutes: 10 });
      }
      if (path === '/api/auth/email-verification/send' && method === 'POST') {
        limit(`email-send-ip:${req.socket.remoteAddress}`, 5);
        check(emailVerification, 503, 'Email verification delivery has not been configured.');
        const address = email((await jsonBody(req)).email);
        limit(`email-send:${digest(address)}`, 3);
        check(!one('SELECT id FROM users WHERE email=?', address), 409, 'This email is already registered.');
        await emailVerification.send(address);
        return send({ email: address, expiresInMinutes: 10,
          ...(localEmailVerification ? { localOutbox: 'backend/data/email-outbox' } : {}) }, 202);
      }
      if (path === '/api/auth/email-verification/verify' && method === 'POST') {
        limit(`email-verify-ip:${req.socket.remoteAddress}`, 15);
        check(emailVerification, 503, 'Email verification delivery has not been configured.');
        const body = await jsonBody(req);
        const address = email(body.email);
        limit(`email-verify:${digest(address)}`, 10);
        const code = text(body.code, 'Verification code', 6, 6);
        check(/^\d{6}$/.test(code), 400, 'Enter the six-digit verification code.');
        check(await emailVerification.verify(address, code), 400, 'The verification code is incorrect or expired.');
        const verificationToken = token();
        run('DELETE FROM email_verifications WHERE expires<=?', Date.now());
        run('INSERT INTO email_verifications VALUES (?, ?, ?)', digest(verificationToken), address, Date.now() + 10 * 60_000);
        return send({ verificationToken, expiresInMinutes: 10 });
      }
      if (path === '/api/auth/login' && method === 'POST') {
        limit(`login:${req.socket.remoteAddress}`, 30);
        const body = await jsonBody(req); const address = email(body.email);
        check(typeof body.password === 'string' && body.password.length <= 128, 400, 'Enter a password.');
        const row = one('SELECT * FROM users WHERE email=?', address);
        const valid = await verifyPassword(body.password, row?.password ?? dummyPassword);
        check(row && valid, 401, 'Incorrect email or password.');
        const raw = token();
        run('DELETE FROM sessions WHERE expires<=?', Date.now());
        run('INSERT INTO sessions VALUES (?, ?, ?)', digest(raw), row.id, Date.now() + 7 * day);
        return send(user(row.id), 200, { token: raw });
      }
      if (path === '/api/auth/forgot-password' && method === 'POST') {
        limit(`forgot:${req.socket.remoteAddress}`, 10);
        check(resetDelivery, 503, 'Password recovery delivery has not been configured.');
        const address = email((await jsonBody(req)).email);
        const row = one('SELECT * FROM users WHERE email=?', address);
        if (row) {
          const raw = token();
          run('INSERT OR REPLACE INTO resets VALUES (?, ?, ?)', digest(raw), row.id, Date.now() + 15 * 60000);
          await resetDelivery({ email: address, code: raw, expiresInMinutes: 15 });
        }
        return send(null, 200, { message: localRecovery
          ? 'Local test mode: if this account exists, its recovery code is in the backend/data/outbox folder on your PC. No email was sent.'
          : 'If this account exists, a recovery code has been sent.' });
      }
      if (path === '/api/auth/reset-password' && method === 'POST') {
        limit(`reset:${req.socket.remoteAddress}`, 15);
        const body = await jsonBody(req); const hash = digest(text(body.code, 'Recovery code', 64, 64));
        password(body.password); check(body.password === body.confirmPassword, 400, 'Passwords do not match.');
        const encoded = await hashPassword(body.password);
        transaction(() => {
          const reset = one('SELECT * FROM resets WHERE hash=? AND expires>?', hash, Date.now());
          check(reset, 400, 'Recovery code is invalid or expired.');
          run('UPDATE users SET password=? WHERE id=?', encoded, reset.user_id);
          run('DELETE FROM resets WHERE user_id=?', reset.user_id);
          run('DELETE FROM sessions WHERE user_id=?', reset.user_id);
        }); return send(null);
      }
      const uid = authenticate(req);
      if (path === '/api/auth/logout' && method === 'POST') {
        run('DELETE FROM sessions WHERE hash=?', digest(req.headers.authorization.slice(7))); return send(null);
      }
      if (path === '/api/user/profile' && method === 'GET') return send(user(uid));
      if (path === '/api/user/donors' && method === 'GET') {
        const page = Number(url.searchParams.get('page') ?? 1);
        const size = Number(url.searchParams.get('size') ?? 20);
        check(Number.isSafeInteger(page) && page >= 1 && page <= 100000 &&
          Number.isInteger(size) && size >= 1 && size <= 100, 400, 'Invalid page or size.');
        const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
        check(search.length <= 200, 400, 'Search is too long.');
        const bloodId = parse(userRow(uid)).bloodId;
        const donors = all('SELECT * FROM users WHERE id<>?', uid)
          .map(row => {
            const profile = parse(row);
            const aggregate = one('SELECT AVG(score) AS average, COUNT(*) AS count FROM ratings WHERE rated_user_id=?', row.id);
            return { profile, average: Number(aggregate.average ?? 0), count: aggregate.count };
          })
          .filter(donor => (donor.profile.phoneVerified === true || donor.profile.emailVerified === true) &&
            donor.profile.bloodId === bloodId && !active(donor.profile._id) &&
            donor.profile.fullName.toLowerCase().includes(search))
          .sort((a, b) => b.average - a.average || b.count - a.count ||
            a.profile.fullName.localeCompare(b.profile.fullName))
          .map(({ profile, average, count }) => ({
            _id: profile._id, fullName: profile.fullName, profilePicture: profile.profilePicture,
            bloodId: blood(profile.bloodId), phoneNumber: '', email: '',
            ratingAverage: average, ratingCount: count,
          }));
        return send(donors.slice((page - 1) * size, page * size), 200,
          { pagination: { page, size, total: donors.length, totalPages: Math.ceil(donors.length / size) } });
      }
      const donorMatch = /^\/api\/user\/donors\/([^/]+)$/.exec(path);
      if (donorMatch && method === 'GET') {
        const row = userRow(donorMatch[1]);
        check(row, 404, 'That donor profile no longer exists.');
        const profile = parse(row);
        check(profile.phoneVerified === true || profile.emailVerified === true, 404, 'That donor profile no longer exists.');
        const scores = all('SELECT * FROM ratings WHERE rated_user_id=? ORDER BY created_at DESC', row.id);
        const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        for (const r of scores) breakdown[r.score]++;
        const average = scores.length ? scores.reduce((t, r) => t + r.score, 0) / scores.length : 0;
        return send({
          _id: profile._id, fullName: profile.fullName, profilePicture: profile.profilePicture,
          bloodId: blood(profile.bloodId), ratingAverage: average, ratingCount: scores.length,
          // Completed donations is a different count from ratings received,
          // because not every requester leaves one.
          donationCount: all("SELECT id FROM requests WHERE donor=? AND status='finished'", row.id).length,
          isAvailable: !active(row.id), breakdown,
          // The ratings table holds a score only, so no comment is returned.
          reviews: scores.map(r => ({
            _id: r.request_id + ':' + r.reviewer_id, requestId: r.request_id, subjectId: r.rated_user_id,
            reviewerName: user(r.reviewer_id)?.fullName ?? 'A Blood Link member',
            reviewerPicture: user(r.reviewer_id)?.profilePicture ?? null,
            score: r.score, comment: null, createdAt: r.created_at,
          })),
        });
      }
      if (path === '/api/user/reviews' && method === 'GET') {
        const scores = all('SELECT * FROM ratings WHERE rated_user_id=? ORDER BY created_at DESC', uid);
        return send(scores.map(r => ({
          _id: r.request_id + ':' + r.reviewer_id, requestId: r.request_id, subjectId: r.rated_user_id,
          reviewerName: user(r.reviewer_id)?.fullName ?? 'A Blood Link member',
          reviewerPicture: user(r.reviewer_id)?.profilePicture ?? null,
          score: r.score, comment: null, createdAt: r.created_at,
        })));
      }
      if (path === '/api/user/update-profile' && method === 'PUT') {
        const body = await jsonBody(req); const row = userRow(uid);
        check(!body.password && !body.confirmPassword, 400, 'Use password recovery to change your password.');
        const doc = { ...parse(row), ...profile({ ...parse(row), ...body }), updatedAt: now() };
        check(blood(doc.bloodId), 400, 'Choose an existing blood group.');
        check(doc.email === row.email, 400, 'Changing email requires verification and is not available yet.');
        run('UPDATE users SET doc=? WHERE id=?', JSON.stringify(doc), uid); return send(user(uid));
      }
      if (path === '/api/user/profile/upload' && method === 'PUT') {
        check(dataDir, 503, 'Image storage is not configured.');
        const bytes = await bodyBuffer(req, 3 * 1024 * 1024);
        let form;
        try { form = await new Request('http://localhost/upload', { method: 'POST', headers: { 'Content-Type': req.headers['content-type'] ?? '' }, body: bytes }).formData(); }
        catch { throw new HttpError(400, 'Invalid image upload.'); }
        const file = form.get('profilePicture');
        check(file instanceof File && file.size > 0 && file.size <= 2 * 1024 * 1024, 400, 'Choose a PNG or JPEG image under 2 MB.');
        const image = Buffer.from(await file.arrayBuffer());
        const png = image.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
        const jpg = image[0] === 255 && image[1] === 216 && image[2] === 255;
        check(png || jpg, 400, 'Only PNG and JPEG images are supported.');
        const filename = `${randomUUID()}.${png ? 'png' : 'jpg'}`;
        await mkdir(join(dataDir, 'uploads'), { recursive: true });
        await writeFile(join(dataDir, 'uploads', filename), image, { flag: 'wx' });
        const doc = { ...parse(userRow(uid)), profilePicture: filename, updatedAt: now() };
        run('UPDATE users SET doc=? WHERE id=?', JSON.stringify(doc), uid); return send(user(uid));
      }
      if (path === '/api/admin/hospitals/create' && method === 'POST') {
        requireAdmin(uid); return send(saveHospital(await jsonBody(req)), 201);
      }
      if (path === '/api/admin/bloodGroups/create' && method === 'POST') {
        requireAdmin(uid); const group = choice((await jsonBody(req)).bloodGroup, groups, 'blood group');
        return send(blood(one('SELECT id FROM blood WHERE name=?', group).id));
      }
      if (path === '/api/request' && method === 'POST') {
        const doc = { ...requestInput(await jsonBody(req)), _id: randomUUID(), createdAt: now(), updatedAt: now() };
        run("INSERT INTO requests VALUES (?, ?, NULL, 'pending', ?, ?, ?)", doc._id, uid, doc.recipientBloodId, doc.hospitalId, JSON.stringify(doc));
        return send(requestView(requestRow(doc._id), uid), 201);
      }
      if (path === '/api/request/my/history' && method === 'GET') {
        const rows = all('SELECT * FROM requests WHERE owner=? OR donor=? ORDER BY rowid DESC', uid, uid);
        const select = predicate => rows.filter(predicate).map(r => requestView(r, uid));
        return send({ donated: select(r => r.donor === uid && r.status === 'finished'),
          received: select(r => r.owner === uid && r.status === 'finished'),
          ongoing: { requestedOngoing: select(r => r.owner === uid && r.status !== 'finished'),
            donationOngoing: select(r => r.donor === uid && r.status === 'accepted') } });
      }
      const ratingMatch = /^\/api\/request\/([^/]+)\/rating$/.exec(path);
      if (ratingMatch && method === 'POST') {
        const row = requestRow(ratingMatch[1]);
        check(row, 404, 'Request not found.');
        check(row.status === 'finished', 409, 'You can rate someone after the donation is finished.');
        check(row.owner === uid || row.donor === uid, 403, 'Only donation participants can leave a rating.');
        const ratedUserId = row.owner === uid ? row.donor : row.owner;
        const score = (await jsonBody(req)).score;
        check(Number.isInteger(score) && score >= 1 && score <= 5, 400, 'Choose a rating from 1 to 5 stars.');
        check(!one('SELECT request_id FROM ratings WHERE request_id=? AND reviewer_id=?', row.id, uid),
          409, 'You have already rated this donation.');
        run('INSERT INTO ratings (request_id, reviewer_id, rated_user_id, score, created_at) VALUES (?, ?, ?, ?, ?)',
          row.id, uid, ratedUserId, score, now());
        const aggregate = one('SELECT AVG(score) AS average, COUNT(*) AS count FROM ratings WHERE rated_user_id=?', ratedUserId);
        return send({ requestId: row.id, ratedUserId, score,
          ratingAverage: Number(aggregate.average ?? 0), ratingCount: aggregate.count });
      }
      if (['/api/request', '/api/request/matched'].includes(path) && method === 'GET') {
        const page = Number(url.searchParams.get('page') ?? 1), size = Number(url.searchParams.get('size') ?? 10);
        check(Number.isSafeInteger(page) && page >= 1 && page <= 100000 && Number.isInteger(size) && size >= 1 && size <= 100, 400, 'Invalid page or size.');
        const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
        check(search.length <= 200, 400, 'Search is too long.');
        let rows = all("SELECT * FROM requests WHERE status='pending' AND owner<>? ORDER BY rowid DESC", uid);
        if (path.endsWith('/matched')) {
          check(url.searchParams.has('lng') && url.searchParams.has('lat'), 400, 'Location is required.');
          const [lng, lat, km] = ['lng', 'lat', 'km'].map(k => Number(url.searchParams.get(k) ?? 5));
          coordinates({ type: 'Point', coordinates: [lng, lat] });
          check(Number.isFinite(km) && km > 0 && km <= 500, 400, 'Radius must be between 0 and 500 km.');
          rows = rows.filter(r => r.blood_id === parse(userRow(uid)).bloodId &&
            distance([lng, lat], hospital(r.hospital_id).location.coordinates) <= km);
        }
        rows = rows.filter(r => `${parse(r).recipientDetails} ${hospital(r.hospital_id).name} ${blood(r.blood_id).bloodGroup}`.toLowerCase().includes(search));
        return send(rows.slice((page - 1) * size, page * size).map(r => requestView(r, uid)), 200,
          { pagination: { page, size, total: rows.length, totalPages: Math.ceil(rows.length / size) } });
      }
      const lock = /^\/api\/user\/([^/]+)\/(un)?lock-active-request\/([^/]+)$/.exec(path);
      if (lock && method === 'PATCH') {
        check(lock[1] === uid, 403, 'You can only update your own donation status.');
        const row = requestRow(lock[3]); check(row && row.donor === uid, 403, 'This donation is not assigned to you.');
        check(lock[2] ? row.status === 'finished' : row.status === 'accepted', 409, 'Donation state does not allow this operation.');
        // The request itself is the source of truth for this derived lock.
        return send(user(uid));
      }
      const match = /^\/api\/request\/([^/]+)(?:\/(accept|finish))?$/.exec(path);
      if (match) {
        let row = requestRow(match[1]); check(row, 404, 'Request not found.');
        const owner = row.owner === uid, participant = owner || row.donor === uid;
        if (method === 'GET' && !match[2]) {
          check(participant || row.status === 'pending', 403, 'This request is private.'); return send(requestView(row, uid));
        }
        if (method === 'DELETE' && !match[2]) {
          check(owner, 403, 'Only the requester can delete this request.');
          check(row.status === 'pending', 409, 'An accepted or finished request cannot be deleted.');
          run('DELETE FROM requests WHERE id=?', row.id); return send(null);
        }
        if (method === 'PATCH' && !match[2]) {
          const body = await jsonBody(req);
          // Re-read after asynchronous body parsing to avoid overwriting an acceptance.
          row = requestRow(match[1]); check(row, 404, 'Request not found.');
          check(owner, 403, 'Only the requester can edit this request.'); check(row.status === 'pending', 409, 'Only pending requests can be edited.');
          const doc = { ...parse(row), ...requestInput(body), updatedAt: now() };
          run('UPDATE requests SET blood_id=?, hospital_id=?, doc=? WHERE id=?', doc.recipientBloodId, doc.hospitalId, JSON.stringify(doc), row.id);
          return send(requestView(requestRow(row.id), uid));
        }
        if (method === 'PATCH' && match[2]) {
          transaction(() => {
            row = requestRow(match[1]);
            if (match[2] === 'accept') {
              check(!owner, 409, 'You cannot accept your own request.');
              if (row.status === 'accepted' && row.donor === uid) return;
              check(row.status === 'pending', 409, 'This request is no longer available.');
              check(!active(uid), 409, 'Finish your current donation first.');
              check(row.blood_id === parse(userRow(uid)).bloodId, 409, 'This request is for a different blood group.');
              run("UPDATE requests SET donor=?, status='accepted', doc=? WHERE id=?", uid, JSON.stringify({ ...parse(row), updatedAt: now() }), row.id);
            } else {
              check(participant, 403, 'Only the requester or assigned donor can finish this request.');
              if (row.status === 'finished') return;
              check(row.status === 'accepted', 409, 'A donor must accept this request first.');
              run("UPDATE requests SET status='finished', doc=? WHERE id=?", JSON.stringify({ ...parse(row), updatedAt: now() }), row.id);
            }
          }); return send(requestView(requestRow(row.id), uid));
        }
      }
      throw new HttpError(404, 'Endpoint not found.');
    } catch (error) {
      const status = error.status ?? (error.code?.startsWith('SQLITE_CONSTRAINT') ? 409 : 500);
      if (status === 500) console.error('Backend error:', error.code ?? error.name);
      if (!res.headersSent) res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: false, message: error.status ? error.message : status === 409 ? 'This operation conflicts with an existing record.' : 'The server could not complete this request.' }));
    }
  });
  server.requestTimeout = 30000; server.headersTimeout = 15000;
  return { server, db, close: async () => { await new Promise(resolve => server.close(resolve)); db.close(); } };
}

function distance([lng1, lat1], [lng2, lat2]) {
  const rad = n => n * Math.PI / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}
