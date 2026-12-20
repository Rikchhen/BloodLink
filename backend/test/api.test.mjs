import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../app.mjs';

test('mobile API: accounts, authorization, requests, recovery and persistence', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'bloodlink-test-'));
  const messages = [];
  const phoneNumbers = [];
  let app = await createApp({ database: join(dir, 'test.sqlite'), dataDir: dir, demo: true,
    resetDelivery: async message => messages.push(message),
    phoneVerification: {
      send: async phoneNumber => phoneNumbers.push(phoneNumber),
      verify: async (phoneNumber, code) => phoneNumbers.includes(phoneNumber) && code === '123456',
    } });
  const listen = async () => { await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve)); return `http://127.0.0.1:${app.server.address().port}`; };
  let base = await listen();
  t.after(async () => { await app.close(); await rm(dir, { recursive: true, force: true }); });
  async function api(path, { method = 'GET', body, token, status = 200 } = {}) {
    const response = await fetch(`${base}/api${path}`, { method, headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined });
    const result = await response.json(); assert.equal(response.status, status, JSON.stringify(result)); return result;
  }
  const blood = (await api('/bloodGroup')).data;
  assert.equal(blood.length, 8); assert.equal(new Set(blood.map(b => b._id)).size, 8);
  const hospital = (await api('/hospital')).data[0];
  const account = n => ({ fullName: `Test User ${n}`, phoneNumber: `980000000${n}`, dob: '1995-01-01', gender: 'Male',
    email: `test${n}@example.test`, bloodId: blood[0]._id, password: 'Test password 123!', confirmPassword: 'Test password 123!', role: 'admin' });
  const verifiedAccount = async n => {
    const details = account(n);
    await api('/auth/phone-verification/send', { method: 'POST', body: { phoneNumber: details.phoneNumber }, status: 202 });
    const verification = await api('/auth/phone-verification/verify', {
      method: 'POST', body: { phoneNumber: details.phoneNumber, code: '123456' },
    });
    return { ...details, phoneVerificationToken: verification.data.verificationToken };
  };
  const users = [], tokens = [];
  await t.test('registration validation, duplicate email and private password storage', async () => {
    await api('/auth/register', { method: 'POST', body: { ...account(1), bloodId: 'missing' }, status: 400 });
    await api('/auth/register', { method: 'POST', body: { ...account(1), dob: '2020-02-31' }, status: 400 });
    // Verification tokens are optional, because the web client verifies an
    // email address rather than a telephone number. A registration without
    // either token therefore succeeds and the account is simply unverified.
    const plain = n => ({ ...account(n), phoneNumber: `981000000${n}`, email: `plain${n}@example.test` });
    const unverified = (await api('/auth/register', { method: 'POST', body: plain(9), status: 201 })).data;
    assert.equal(unverified.phoneVerified, false);
    assert.equal(unverified.emailVerified, false);
    for (const n of [1, 2, 3]) {
      const verified = await verifiedAccount(n);
      const user = (await api('/auth/register', { method: 'POST', body: verified, status: 201 })).data;
      assert.equal(user.password, undefined); assert.equal(user.role, undefined);
      assert.equal(user.phoneVerified, true); users.push(user);
      const login = await api('/auth/login', { method: 'POST', body: account(n) }); tokens.push(login.token);
    }
    await api('/auth/phone-verification/send', {
      method: 'POST', body: { phoneNumber: account(1).phoneNumber }, status: 409,
    });
    await api('/auth/register', { method: 'POST', body: { ...(await verifiedAccount(4)), email: 'TEST1@example.test' }, status: 409 });
    const row = app.db.prepare('SELECT password FROM users LIMIT 1').get(); assert.notEqual(row.password, account(1).password);
    const session = app.db.prepare('SELECT hash FROM sessions LIMIT 1').get(); assert(!tokens.includes(session.hash));
  });
  await t.test('authentication, admin protection and profile ownership', async () => {
    await api('/user/profile', { status: 401 });
    await api('/auth/login', { method: 'POST', body: { ...account(1), password: 'wrong' }, status: 401 });
    await api('/admin/hospitals/create', { method: 'POST', token: tokens[0], body: hospital, status: 403 });
    const changed = await api('/user/update-profile', { method: 'PUT', token: tokens[0], body: { ...account(1), password: undefined, confirmPassword: undefined, _id: users[1]._id, fullName: 'Updated Test' } });
    assert.equal(changed.data._id, users[0]._id); assert.equal((await api('/user/profile', { token: tokens[1] })).data.fullName, 'Test User 2');
    await api('/user/update-profile', { method: 'PUT', token: tokens[0], body: { email: 'changed@example.test' }, status: 400 });
  });
  const payload = { recipientBloodId: blood[0]._id, hospitalId: hospital._id, recipientDetails: 'Test request only', recipientCondition: 'urgent', requestFor: 'self' };
  let request;
  await t.test('request validation, editing, search, pagination and geographic matching', async () => {
    await api('/request', { method: 'POST', token: tokens[0], body: { ...payload, hospitalId: 'bad' }, status: 400 });
    request = (await api('/request', { method: 'POST', token: tokens[0], body: payload, status: 201 })).data;
    await api(`/request/${request._id}`, { method: 'PATCH', token: tokens[1], body: payload, status: 403 });
    await api(`/request/${request._id}`, { method: 'PATCH', token: tokens[0], body: payload });
    const list = await api('/request?search=test&size=1', { token: tokens[1] }); assert.equal(list.pagination.total, 1);
    assert.equal(list.data[0].postedBy.phoneNumber, ''); assert.equal(list.data[0].postedBy.email, '');
    assert.equal((await api('/request/matched?lng=85.324&lat=27.7172&km=5', { token: tokens[1] })).data.length, 1);
    assert.equal((await api('/request/matched?lng=0&lat=0&km=5', { token: tokens[1] })).data.length, 0);
    await api('/request?page=-1', { token: tokens[1], status: 400 });
    await api('/request/matched?lng=NaN&lat=0', { token: tokens[1], status: 400 });
  });
  await t.test('atomic acceptance, idempotency, ownership and history', async () => {
    await api(`/request/${request._id}/accept`, { method: 'PATCH', token: tokens[0], status: 409 });
    const responses = await Promise.all([1, 2].map(i => fetch(`${base}/api/request/${request._id}/accept`, { method: 'PATCH', headers: { Authorization: `Bearer ${tokens[i]}` } })));
    assert.deepEqual(responses.map(r => r.status).sort(), [200, 409]);
    const donor = responses[0].status === 200 ? 1 : 2, other = donor === 1 ? 2 : 1;
    await api(`/request/${request._id}/accept`, { method: 'PATCH', token: tokens[donor] });
    assert.equal((await api('/user/profile', { token: tokens[donor] })).data.activeAcceptedRequestId, request._id);
    await api(`/user/${users[donor]._id}/lock-active-request/${request._id}`, { method: 'PATCH', token: tokens[donor] });
    await api(`/user/${users[donor]._id}/unlock-active-request/${request._id}`, { method: 'PATCH', token: tokens[donor], status: 409 });
    await api(`/request/${request._id}`, { method: 'DELETE', token: tokens[0], status: 409 });
    await api(`/request/${request._id}/finish`, { method: 'PATCH', token: tokens[other], status: 403 });
    const second = (await api('/request', { method: 'POST', token: tokens[0], body: payload, status: 201 })).data;
    await api(`/request/${second._id}/accept`, { method: 'PATCH', token: tokens[donor], status: 409 });
    await api(`/request/${second._id}`, { method: 'DELETE', token: tokens[0] });
    await api(`/request/${request._id}/finish`, { method: 'PATCH', token: tokens[donor] });
    await api(`/request/${request._id}/finish`, { method: 'PATCH', token: tokens[0] });
    assert.equal((await api(`/request/${request._id}`, { token: tokens[0] })).data.canRate, true);
    assert.equal((await api('/user/profile', { token: tokens[donor] })).data.activeAcceptedRequestId, null);
    assert.equal((await api('/request/my/history', { token: tokens[0] })).data.received.length, 1);
    assert.equal((await api('/request/my/history', { token: tokens[donor] })).data.donated.length, 1);
    await api(`/request/${request._id}/rating`, { method: 'POST', token: tokens[0], body: { score: 6 }, status: 400 });
    await api(`/request/${request._id}/rating`, { method: 'POST', token: tokens[other], body: { score: 5 }, status: 403 });
    await api(`/request/${request._id}/rating`, { method: 'POST', token: tokens[0], body: { score: 4 } });
    assert.equal((await api(`/request/${request._id}`, { token: tokens[0] })).data.canRate, false);
    await api(`/request/${request._id}/rating`, { method: 'POST', token: tokens[0], body: { score: 5 }, status: 409 });
    await api(`/request/${request._id}/rating`, { method: 'POST', token: tokens[donor], body: { score: 5 } });
    const donorList = await api('/user/donors', { token: tokens[other] });
    assert.equal(donorList.data[0]._id, users[0]._id);
    assert.equal(donorList.data[0].ratingAverage, 5);
    assert.equal(donorList.data[0].ratingCount, 1);
    assert.equal(donorList.data[0].phoneNumber, '');
    assert.equal(donorList.data[0].email, '');
    await api(`/request/${request._id}`, { token: tokens[other], status: 403 });
  });
  await t.test('image upload and unsafe-file rejection', async () => {
    const form = new FormData(); form.append('profilePicture', new Blob(['<script>bad</script>'], { type: 'image/png' }), 'photo.png');
    assert.equal((await fetch(`${base}/api/user/profile/upload`, { method: 'PUT', headers: { Authorization: `Bearer ${tokens[0]}` }, body: form })).status, 400);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aL1sAAAAASUVORK5CYII=', 'base64');
    const good = new FormData(); good.append('profilePicture', new Blob([png], { type: 'image/png' }), '../../photo.png');
    const res = await fetch(`${base}/api/user/profile/upload`, { method: 'PUT', headers: { Authorization: `Bearer ${tokens[0]}` }, body: good });
    assert.equal(res.status, 200); const filename = (await res.json()).data.profilePicture;
    assert.match(filename, /^[a-f0-9-]+\.png$/); assert.equal((await fetch(`${base}/uploads/${filename}`)).status, 200);
  });
  await t.test('a shared request link exposes no personal detail', async () => {
    const payload = { recipientBloodId: blood[0]._id, hospitalId: hospital._id, requestFor: 'others',
      recipientDetails: 'Surgery scheduled this evening.', recipientCondition: 'critical',
      patientName: 'Patient Name', relationToPatient: 'Father', patientPhone: '9841020304' };
    const request = (await api('/request', { method: 'POST', token: tokens[0], body: payload, status: 201 })).data;
    // No Authorization header: a link pasted into a chat is opened by people
    // who have no account at all.
    const open = (await api(`/request/${request._id}/public`)).data;
    assert.equal(open.recipientBloodId.bloodGroup, blood[0].bloodGroup);
    assert.equal(open.recipientDetails, payload.recipientDetails);
    const text = JSON.stringify(open);
    for (const secret of ['Patient Name', '9841020304', 'Father', 'Test User', 'test1@example.test']) {
      assert.equal(text.includes(secret), false, `public view leaked ${secret}`);
    }
    await api('/request/missing-id/public', { status: 404 });
  });

  await t.test('a donor profile returns ratings but no contact details', async () => {
    const profile = (await api(`/user/donors/${users[1]._id}`, { token: tokens[0] })).data;
    assert.equal(profile._id, users[1]._id);
    assert.equal(typeof profile.ratingAverage, 'number');
    assert.ok(Array.isArray(profile.reviews));
    assert.equal(JSON.stringify(profile).includes('9800000002'), false);
  });

  await t.test('password reset is one-use and revokes previous sessions', async () => {
    const forgotten = await api('/auth/forgot-password', { method: 'POST', body: { email: account(1).email } });
    assert(!JSON.stringify(forgotten).includes(messages[0].code));
    const missing = await api('/auth/forgot-password', { method: 'POST', body: { email: 'missing@example.test' } });
    assert.deepEqual(forgotten, missing);
    const body = { code: messages[0].code, password: 'New password 123!', confirmPassword: 'New password 123!' };
    await api('/auth/reset-password', { method: 'POST', body });
    await api('/auth/reset-password', { method: 'POST', body, status: 400 });
    await api('/user/profile', { token: tokens[0], status: 401 });
    tokens[0] = (await api('/auth/login', { method: 'POST', body: { email: account(1).email, password: body.password } })).token;
  });
  await t.test('database and login survive server restart; logout revokes session', async () => {
    await app.close(); app = await createApp({ database: join(dir, 'test.sqlite'), dataDir: dir }); base = await listen();
    assert.equal((await api('/bloodGroup')).data[0]._id, blood[0]._id);
    assert.equal((await api('/user/profile', { token: tokens[0] })).data.fullName, 'Updated Test');
    await api('/auth/logout', { method: 'POST', token: tokens[0] });
    await api('/user/profile', { token: tokens[0], status: 401 });
  });
});
