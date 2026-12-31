import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..', '..');

const configuredPath = process.env.DB_PATH || './data/leadflow.sqlite';
const dbFilePath = path.isAbsolute(configuredPath)
  ? configuredPath
  : path.resolve(backendRoot, configuredPath);

let dbInstance = null;

export function getDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  const dataDir = path.dirname(dbFilePath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const db = new DatabaseSync(dbFilePath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      status TEXT NOT NULL CHECK (status IN ('New', 'Contacted', 'Won', 'Lost')),
      follow_up_date TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      normalized_email TEXT,
      normalized_phone TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads (status);
    CREATE INDEX IF NOT EXISTS idx_leads_follow_up_date ON leads (follow_up_date);
  `);

  const columns = db.prepare('PRAGMA table_info(leads)').all();
  const columnNames = new Set(columns.map((column) => column.name));
  if (!columnNames.has('normalized_email')) {
    db.exec('ALTER TABLE leads ADD COLUMN normalized_email TEXT');
  }
  if (!columnNames.has('normalized_phone')) {
    db.exec('ALTER TABLE leads ADD COLUMN normalized_phone TEXT');
  }

  const normalizeEmail = (email) => {
    if (typeof email !== 'string') return null;
    const normalized = email.trim().toLowerCase();
    return normalized || null;
  };
  const normalizePhone = (phone) => {
    if (typeof phone !== 'string') return null;
    const normalized = phone.replace(/\D/g, '');
    return normalized || null;
  };

  const migrationRows = db.prepare(
    'SELECT id, email, phone, normalized_email, normalized_phone FROM leads'
  ).all();
  const migrationUpdate = db.prepare(
    'UPDATE leads SET normalized_email = ?, normalized_phone = ? WHERE id = ?'
  );
  for (const row of migrationRows) {
    const nextEmail = normalizeEmail(row.email);
    const nextPhone = normalizePhone(row.phone);
    if (row.normalized_email !== nextEmail || row.normalized_phone !== nextPhone) {
      migrationUpdate.run(nextEmail, nextPhone, row.id);
    }
  }

  const duplicateEmail = db.prepare(`
    SELECT normalized_email, COUNT(*) AS duplicate_count
    FROM leads
    WHERE normalized_email IS NOT NULL
    GROUP BY normalized_email
    HAVING COUNT(*) > 1
  `).all();
  const duplicatePhone = db.prepare(`
    SELECT normalized_phone, COUNT(*) AS duplicate_count
    FROM leads
    WHERE normalized_phone IS NOT NULL
    GROUP BY normalized_phone
    HAVING COUNT(*) > 1
  `).all();

  if (duplicateEmail.length > 0) {
    console.warn(
      `[LeadFlow] Existing duplicate email values found: ${duplicateEmail.length}. Unique email index was not created.`
    );
  } else {
    db.exec(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_unique_normalized_email
      ON leads (normalized_email)
      WHERE normalized_email IS NOT NULL
    `);
  }

  if (duplicatePhone.length > 0) {
    console.warn(
      `[LeadFlow] Existing duplicate phone values found: ${duplicatePhone.length}. Unique phone index was not created.`
    );
  } else {
    db.exec(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_unique_normalized_phone
      ON leads (normalized_phone)
      WHERE normalized_phone IS NOT NULL
    `);
  }

  dbInstance = db;
  return dbInstance;
}

export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
