const DEFAULT_TIMEZONE = process.env.APP_TIMEZONE || 'Asia/Kolkata';

/**
 * Returns today's date as YYYY-MM-DD in the configured application timezone
 * (defaults to Asia/Kolkata), avoiding UTC day-shift bugs.
 */
export function getTodayDateString(timeZone = DEFAULT_TIMEZONE) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

/**
 * Strictly validates YYYY-MM-DD calendar dates without timezone conversion.
 */
export function isValidDateString(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;

  const [year, month, day] = trimmed.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const checkDate = new Date(Date.UTC(year, month - 1, day));
  return (
    checkDate.getUTCFullYear() === year &&
    checkDate.getUTCMonth() === month - 1 &&
    checkDate.getUTCDate() === day
  );
}

/**
 * Business logic for follow-up classification:
 * - closed: status is Won or Lost (never overdue)
 * - no-date: no follow-up date assigned (active lead)
 * - overdue: follow-up date < today AND status is New or Contacted
 * - due-today: follow-up date === today AND status is New or Contacted
 * - upcoming: follow-up date > today AND status is New or Contacted
 */
export function classifyFollowUp(status, followUpDate, todayStr = getTodayDateString()) {
  if (status === 'Won' || status === 'Lost') {
    return 'closed';
  }
  if (!followUpDate) {
    return 'no-date';
  }
  if (followUpDate < todayStr) {
    return 'overdue';
  }
  if (followUpDate === todayStr) {
    return 'due-today';
  }
  return 'upcoming';
}
