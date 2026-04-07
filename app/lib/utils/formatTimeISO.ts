/**
 * formatTimeISO
 * Format a Date value to an ISO string
 * @param date The value to be formatted
 * @returns The formatted ISO string as HH:MM:SS AM/PM
 */
export const formatTimeISO = (date?: Date) => {
  if (!date) return '—';
  const toFormat = new Date(date);

  const timeValue = toFormat.toLocaleTimeString('en-US', {
    hour12: true,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return timeValue;
};
