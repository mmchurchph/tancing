/**
 * formatDateISO
 * Format a Date value to an ISO string
 * @param date The value to be formatted
 * @returns The formatted ISO string as YYYY-MM-DD
 */
export const formatDateISO = (date?: Date) => {
  if (!date) return '—';
  const toFormat = new Date(date);

  const year = toFormat.getFullYear();
  const month = String(toFormat.getMonth() + 1).padStart(2, '0');
  const day = String(toFormat.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};
