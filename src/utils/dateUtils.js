/**
 * Local-timezone date helpers.
 * All follow-up dates are stored and compared strictly as YYYY-MM-DD strings
 * in the user's local timezone to prevent UTC day-shift bugs.
 */

const pad2 = (n) => String(n).padStart(2, '0');

export function toLocalDateString(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getTodayLocalString() {
  return toLocalDateString(new Date());
}

export function getRelativeLocalDateString(offsetDays) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return toLocalDateString(d);
}

export function parseLocalDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((p) => Number.isNaN(p))) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function formatDisplayDate(dateStr) {
  const date = parseLocalDate(dateStr);
  if (!date) return 'No date set';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTodayBanner() {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDayDifferenceFromToday(dateStr) {
  const target = parseLocalDate(dateStr);
  if (!target) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

/**
 * PRD Business Logic for follow-up categories:
 * - completed: status is Won or Lost
 * - overdue: followUpDate < today AND status is New or Contacted
 * - due_today: followUpDate === today AND status is New or Contacted
 * - upcoming: followUpDate > today AND status is New or Contacted
 * - unscheduled: no followUpDate AND status is New or Contacted
 */
export function getFollowUpCategory(lead) {
  if (lead.status === 'Won' || lead.status === 'Lost') {
    return 'completed';
  }
  if (!lead.followUpDate) {
    return 'unscheduled';
  }
  const todayStr = getTodayLocalString();
  if (lead.followUpDate < todayStr) return 'overdue';
  if (lead.followUpDate === todayStr) return 'due_today';
  return 'upcoming';
}

export function isOverdueLead(lead) {
  return getFollowUpCategory(lead) === 'overdue';
}

export function getRelativeDateLabel(dateStr) {
  const diff = getDayDifferenceFromToday(dateStr);
  if (diff === null) return '';
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff < -1) return `${Math.abs(diff)} days ago`;
  return `In ${diff} days`;
}
