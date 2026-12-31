import { getDatabase } from '../config/database.js';
import { classifyFollowUp, getTodayDateString } from '../utils/dateUtils.js';

function mapLeadRow(row, todayStr) {
  if (!row) return null;
  const followUpDate = row.follow_up_date || '';
  return {
    id: row.id,
    name: row.name,
    email: row.email || '',
    phone: row.phone || '',
    status: row.status,
    followUpDate,
    followUpCategory: classifyFollowUp(row.status, followUpDate, todayStr),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function normalizeEmail(email) {
  if (typeof email !== 'string') return null;
  const normalized = email.trim().toLowerCase();
  return normalized || null;
}

export function normalizePhone(phone) {
  if (typeof phone !== 'string') return null;
  const normalized = phone.replace(/\D/g, '');
  return normalized || null;
}

export function findDuplicateLead({ email, phone }, excludeId = null) {
  const db = getDatabase();
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const conditions = [];
  const params = [];

  if (normalizedEmail) {
    conditions.push('normalized_email = ?');
    params.push(normalizedEmail);
  }
  if (normalizedPhone) {
    conditions.push('normalized_phone = ?');
    params.push(normalizedPhone);
  }
  if (conditions.length === 0) return null;

  if (excludeId !== null) {
    params.push(excludeId);
  }

  const contactClause = conditions.join(' OR ');
  const row = db.prepare(`
    SELECT id, name, email, phone, status, follow_up_date, created_at, updated_at
    FROM leads
    WHERE (${contactClause})
    ${excludeId !== null ? 'AND id != ?' : ''}
    LIMIT 1
  `).get(...params);
  return mapLeadRow(row, getTodayDateString());
}

export function isUniqueConstraintError(error) {
  return (
    error?.code === 'SQLITE_CONSTRAINT_UNIQUE' ||
    error?.code === 'SQLITE_CONSTRAINT_PRIMARYKEY' ||
    error?.message?.includes('UNIQUE constraint failed')
  );
}

export function findAllLeads({ search = '', status = 'All', followUp = '' } = {}) {
  const db = getDatabase();
  const conditions = [];
  const params = [];

  const trimmedSearch = typeof search === 'string' ? search.trim() : '';
  if (trimmedSearch) {
    conditions.push('LOWER(name) LIKE ?');
    params.push(`%${trimmedSearch.toLowerCase()}%`);
  }

  const trimmedStatus = typeof status === 'string' ? status.trim() : '';
  if (trimmedStatus && trimmedStatus.toLowerCase() !== 'all') {
    conditions.push('status = ?');
    params.push(trimmedStatus);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const stmt = db.prepare(`
    SELECT id, name, email, phone, status, follow_up_date, created_at, updated_at
    FROM leads
    ${whereClause}
    ORDER BY datetime(created_at) DESC, id DESC
  `);

  const todayStr = getTodayDateString();
  const rows = stmt.all(...params).map((row) => mapLeadRow(row, todayStr));

  const normalizedFollowUp = typeof followUp === 'string' ? followUp.trim().toLowerCase() : '';
  if (!normalizedFollowUp || normalizedFollowUp === 'all') {
    return rows;
  }

  const aliasMap = {
    due_today: 'due-today',
    unscheduled: 'no-date',
    completed: 'closed',
  };
  const targetCategory = aliasMap[normalizedFollowUp] || normalizedFollowUp;

  return rows.filter((lead) => lead.followUpCategory === targetCategory);
}

export function findLeadsPage({
  page = 1,
  limit = 10,
  search = '',
  status = 'All',
  followUp = '',
} = {}) {
  const db = getDatabase();
  const conditions = [];
  const params = [];

  const trimmedSearch = typeof search === 'string' ? search.trim() : '';
  if (trimmedSearch) {
    conditions.push('LOWER(name) LIKE ?');
    params.push(`%${trimmedSearch.toLowerCase()}%`);
  }

  const trimmedStatus = typeof status === 'string' ? status.trim() : '';
  if (trimmedStatus && trimmedStatus.toLowerCase() !== 'all') {
    conditions.push('status = ?');
    params.push(trimmedStatus);
  }

  const todayStr = getTodayDateString();
  const normalizedFollowUp = typeof followUp === 'string'
    ? followUp.trim().toLowerCase()
    : '';
  const aliasMap = {
    due_today: 'due-today',
    unscheduled: 'no-date',
    completed: 'closed',
  };
  const targetCategory = aliasMap[normalizedFollowUp] || normalizedFollowUp;

  if (targetCategory === 'overdue') {
    conditions.push('status IN (?, ?)');
    params.push('New', 'Contacted');
    conditions.push('follow_up_date IS NOT NULL');
    conditions.push('follow_up_date < ?');
    params.push(todayStr);
  } else if (targetCategory === 'due-today') {
    conditions.push('status IN (?, ?)');
    params.push('New', 'Contacted');
    conditions.push('follow_up_date = ?');
    params.push(todayStr);
  } else if (targetCategory === 'upcoming') {
    conditions.push('status IN (?, ?)');
    params.push('New', 'Contacted');
    conditions.push('follow_up_date IS NOT NULL');
    conditions.push('follow_up_date > ?');
    params.push(todayStr);
  } else if (targetCategory === 'no-date') {
    conditions.push('status IN (?, ?)');
    params.push('New', 'Contacted');
    conditions.push('(follow_up_date IS NULL OR follow_up_date = ?)');
    params.push('');
  } else if (targetCategory === 'closed') {
    conditions.push('status IN (?, ?)');
    params.push('Won', 'Lost');
  }

  const whereClause = conditions.length > 0
    ? `WHERE ${conditions.join(' AND ')}`
    : '';
  const countRow = db.prepare(
    `SELECT COUNT(*) AS total FROM leads ${whereClause}`
  ).get(...params);
  const totalRecords = Number(countRow?.total || 0);
  const offset = (page - 1) * limit;
  const rows = db.prepare(`
    SELECT id, name, email, phone, status, follow_up_date, created_at, updated_at
    FROM leads
    ${whereClause}
    ORDER BY datetime(created_at) DESC, id DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  return {
    data: rows.map((row) => mapLeadRow(row, todayStr)),
    totalRecords,
  };
}

export function findLeadById(id) {
  const db = getDatabase();
  const stmt = db.prepare(`
    SELECT id, name, email, phone, status, follow_up_date, created_at, updated_at
    FROM leads
    WHERE id = ?
  `);
  const row = stmt.get(id);
  return mapLeadRow(row, getTodayDateString());
}

export function insertLead({ name, email, phone, status, followUpDate }) {
  const db = getDatabase();
  const nowIso = new Date().toISOString();
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const stmt = db.prepare(`
    INSERT INTO leads (
      name, email, phone, status, follow_up_date, created_at, updated_at,
      normalized_email, normalized_phone
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    name,
    email || null,
    phone || null,
    status,
    followUpDate || null,
    nowIso,
    nowIso,
    normalizedEmail,
    normalizedPhone
  );
  return findLeadById(Number(result.lastInsertRowid));
}

export function updateLeadById(id, { name, email, phone, status, followUpDate }) {
  const db = getDatabase();
  const nowIso = new Date().toISOString();
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const stmt = db.prepare(`
    UPDATE leads
    SET name = ?,
        email = ?,
        phone = ?,
        status = ?,
        follow_up_date = ?,
        updated_at = ?,
        normalized_email = ?,
        normalized_phone = ?
    WHERE id = ?
  `);
  const result = stmt.run(
    name,
    email || null,
    phone || null,
    status,
    followUpDate || null,
    nowIso,
    normalizedEmail,
    normalizedPhone,
    id
  );
  if (result.changes === 0) {
    return null;
  }
  return findLeadById(id);
}

export function deleteLeadById(id) {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM leads WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

export function computeDashboardStats() {
  const leads = findAllLeads();
  let newLeads = 0;
  let contactedLeads = 0;
  let wonLeads = 0;
  let lostLeads = 0;
  let overdueFollowUps = 0;
  let dueTodayFollowUps = 0;

  for (const lead of leads) {
    if (lead.status === 'New') newLeads += 1;
    else if (lead.status === 'Contacted') contactedLeads += 1;
    else if (lead.status === 'Won') wonLeads += 1;
    else if (lead.status === 'Lost') lostLeads += 1;

    if (lead.followUpCategory === 'overdue') overdueFollowUps += 1;
    else if (lead.followUpCategory === 'due-today') dueTodayFollowUps += 1;
  }

  return {
    totalLeads: leads.length,
    newLeads,
    contactedLeads,
    overdueFollowUps,
    dueTodayFollowUps,
    wonLeads,
    lostLeads,
  };
}
