export const LEAD_STATUSES = ['New', 'Contacted', 'Won', 'Lost'];

/**
 * Enterprise CRM status styles (zero purple/violet):
 * New: Blue, Contacted: Teal, Won: Green, Lost: Red
 */
export const STATUS_STYLES = {
  New: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
    bar: 'bg-blue-500',
  },
  Contacted: {
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    dot: 'bg-teal-500',
    bar: 'bg-teal-500',
  },
  Won: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-600',
    bar: 'bg-emerald-600',
  },
  Lost: {
    badge: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-red-500',
    bar: 'bg-red-500',
  },
};

export const FOLLOW_UP_STYLES = {
  overdue: {
    label: 'Overdue',
    badge: 'bg-red-50 text-red-700 border-red-200',
    text: 'text-red-700',
  },
  due_today: {
    label: 'Due Today',
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    text: 'text-orange-700',
  },
  upcoming: {
    label: 'Upcoming',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    text: 'text-blue-700',
  },
  completed: {
    label: 'Completed',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    text: 'text-crm-muted',
  },
  unscheduled: {
    label: 'No Date',
    badge: 'bg-slate-100 text-crm-muted border-crm-border',
    text: 'text-crm-muted',
  },
};

// Neutral & restrained avatar palette (zero purple/violet)
const AVATAR_PALETTES = [
  'bg-slate-100 text-slate-700 border-slate-200',
  'bg-blue-50 text-blue-700 border-blue-200',
  'bg-teal-50 text-teal-700 border-teal-200',
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-amber-50 text-amber-800 border-amber-200',
  'bg-sky-50 text-sky-700 border-sky-200',
];

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAvatarColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[index];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLeadForm(values) {
  const errors = {};
  const trimmedName = (values.name || '').trim();
  const trimmedEmail = (values.email || '').trim();
  const trimmedPhone = (values.phone || '').trim();

  if (!trimmedName) {
    errors.name = 'Customer name is required.';
  }

  if (!trimmedEmail && !trimmedPhone) {
    errors.contact = 'Please provide at least an email address or a phone number.';
  }

  if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!LEAD_STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid lead status.';
  }

  return errors;
}

export function generateLeadId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
