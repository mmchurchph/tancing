/**
 * formatDateISO
 * Format a Date value to an ISO string
 * @param date The value to be formatted
 * @returns The formatted ISO string as YYYY-MM-DD
 */
export const formatDateISO = (date?: Date) => {
  if (!date) return '—';
  const toFormat = new Date(date);
  return toFormat.toISOString().split('T')[0];
};
