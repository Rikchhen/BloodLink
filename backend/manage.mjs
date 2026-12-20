import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { openStore } from './store.mjs';
import { text, coordinates, email } from './validation.mjs';

const data = process.env.BLOODLINK_DATA_DIR || fileURLToPath(new URL('./data/', import.meta.url));
const db = openStore(join(data, 'bloodlink.sqlite'));
try {
  const [command, value] = process.argv.slice(2);
  if (command === 'promote-admin') {
    const user = db.prepare('SELECT id FROM users WHERE email=?').get(email(value));
    if (!user) throw new Error('Register this account first, then promote it locally.');
    db.prepare('INSERT OR IGNORE INTO admins VALUES (?)').run(user.id);
    console.log('Administrator permission granted to the existing account.');
  } else if (command === 'import-hospitals') {
    const records = JSON.parse(readFileSync(value, 'utf8'));
    if (!Array.isArray(records) || !records.length) throw new Error('Expected a nonempty array of verified hospitals.');
    const docs = records.map(r => ({ _id: r._id ? text(r._id, 'ID', 80) : randomUUID(), name: text(r.name, 'Hospital name', 150),
      location: coordinates(r.location), isActive: r.isActive !== false }));
    db.exec('BEGIN IMMEDIATE');
    try {
      for (const doc of docs) db.prepare('INSERT INTO hospitals VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET doc=excluded.doc').run(doc._id, JSON.stringify(doc));
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    console.log(`Imported ${docs.length} hospitals.`);
  } else throw new Error('Usage: node manage.mjs promote-admin <email> | import-hospitals <file.json>');
} finally { db.close(); }
