import { isValidDateString } from './dateUtils.js';

export const ALLOWED_STATUSES = ['New', 'Contacted', 'Won', 'Lost'];
export const ALLOWED_FOLLOW_UP_FILTERS = [
  'overdue',
  'due-today',
  'upcoming',
  'no-date',
  'closed',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseLeadId(rawId) {
  if (typeof rawId !== 'string' && typeof rawId !== 'number') return null;
  const str = String(rawId).trim();
  if (!/^\d+$/.test(str)) return null;
  const id = Number.parseInt(str, 10);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return id;
}

function normalizeOptionalString(value) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  return value.trim();
}

export function validateLeadPayload(payload, existingLead = null) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      isValid: false,
      errors: { body: 'Request body must be a valid JSON object.' },
      data: null,
    };
  }

  const errors = {};

  // Name
  const hasName = Object.prototype.hasOwnProperty.call(payload, 'name');
  const rawName = hasName ? payload.name : existingLead?.name;
  const name = typeof rawName === 'string' ? rawName.trim() : '';
  if (!name) {
    errors.name = 'Customer name is required.';
  }

  // Email
  const hasEmail = Object.prototype.hasOwnProperty.call(payload, 'email');
  const email = hasEmail
    ? normalizeOptionalString(payload.email)
    : existingLead?.email || '';
  if (email === null) {
    errors.email = 'Email must be a text value.';
  } else if (email && !EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  // Phone
  const hasPhone = Object.prototype.hasOwnProperty.call(payload, 'phone');
  const phone = hasPhone
    ? normalizeOptionalString(payload.phone)
    : existingLead?.phone || '';
  if (phone === null) {
    errors.phone = 'Phone must be a text value.';
  }

  // At least one contact method required
  if (email !== null && phone !== null && !email && !phone) {
    errors.contact = 'At least one contact method (email or phone) must be provided.';
  }

  // Status
  const hasStatus = Object.prototype.hasOwnProperty.call(payload, 'status');
  const rawStatus = hasStatus
    ? payload.status
    : existingLead?.status ?? 'New';
  const status = typeof rawStatus === 'string' ? rawStatus.trim() : '';
  if (!ALLOWED_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`;
  }

  // Follow-up date (accepts camelCase followUpDate or snake_case follow_up_date)
  const hasFollowUpCamel = Object.prototype.hasOwnProperty.call(payload, 'followUpDate');
  const hasFollowUpSnake = Object.prototype.hasOwnProperty.call(payload, 'follow_up_date');
  let rawFollowUp;
  if (hasFollowUpCamel) {
    rawFollowUp = payload.followUpDate;
  } else if (hasFollowUpSnake) {
    rawFollowUp = payload.follow_up_date;
  } else {
    rawFollowUp = existingLead?.followUpDate ?? '';
  }

  const followUpDate = normalizeOptionalString(rawFollowUp);
  if (followUpDate === null) {
    errors.followUpDate = 'Follow-up date must be a string in YYYY-MM-DD format.';
  } else if (followUpDate && !isValidDateString(followUpDate)) {
    errors.followUpDate = 'Follow-up date must be a valid date in YYYY-MM-DD format.';
  }

  if (Object.keys(errors).length > 0) {
    return { isValid: false, errors, data: null };
  }

  return {
    isValid: true,
    errors: {},
    data: {
      name,
      email: email || '',
      phone: phone || '',
      status,
      followUpDate: followUpDate || '',
    },
  };
}
