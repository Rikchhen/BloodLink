import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

export const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export function openStore(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path, { timeout: 5000 });
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS blood (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE);
    CREATE TABLE IF NOT EXISTS hospitals (id TEXT PRIMARY KEY, doc TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL, doc TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, user_id TEXT NOT NULL
      REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS admins (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE);
    CREATE TABLE IF NOT EXISTS resets (hash TEXT PRIMARY KEY, user_id TEXT NOT NULL UNIQUE
      REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS requests (id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES users(id),
      donor TEXT REFERENCES users(id), status TEXT NOT NULL CHECK(status IN ('pending','accepted','finished')),
      blood_id TEXT NOT NULL REFERENCES blood(id), hospital_id TEXT NOT NULL REFERENCES hospitals(id),
      doc TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS phone_verifications (hash TEXT PRIMARY KEY, phone_number TEXT NOT NULL,
      expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS email_verifications (hash TEXT PRIMARY KEY, email TEXT NOT NULL,
      expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS ratings (request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
      reviewer_id TEXT NOT NULL REFERENCES users(id), rated_user_id TEXT NOT NULL REFERENCES users(id),
      score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 5), created_at TEXT NOT NULL,
      PRIMARY KEY(request_id, reviewer_id), CHECK(reviewer_id <> rated_user_id));
    CREATE UNIQUE INDEX IF NOT EXISTS one_active_donation ON requests(donor) WHERE status='accepted';
    CREATE INDEX IF NOT EXISTS request_owner ON requests(owner);
    CREATE INDEX IF NOT EXISTS request_status ON requests(status);
    CREATE INDEX IF NOT EXISTS ratings_target ON ratings(rated_user_id);
    PRAGMA user_version=2;`);
  const userColumns = db.prepare('PRAGMA table_info(users)').all().map(row => row.name);
  if (!userColumns.includes('phone_number')) {
    db.exec('ALTER TABLE users ADD COLUMN phone_number TEXT');
    const users = db.prepare('SELECT id, doc FROM users').all();
    const updatePhone = db.prepare('UPDATE users SET phone_number=?, doc=? WHERE id=?');
    for (const user of users) {
      const doc = JSON.parse(user.doc);
      if (typeof doc.phoneNumber !== 'string') continue;
      const compact = doc.phoneNumber.replace(/[ ()-]/g, '');
      const phoneNumber = compact.startsWith('+')
        ? compact
        : compact.length === 10
          ? `+977${compact}`
          : compact;
      doc.phoneNumber = phoneNumber;
      updatePhone.run(phoneNumber, JSON.stringify(doc), user.id);
    }
  }
  db.exec('CREATE INDEX IF NOT EXISTS users_phone_number ON users(phone_number)');
  const insert = db.prepare('INSERT OR IGNORE INTO blood VALUES (?, ?)');
  for (const group of groups) insert.run(randomUUID(), group);
  return db;
}
