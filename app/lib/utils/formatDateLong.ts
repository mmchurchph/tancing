/**
 * formatDateLong
 * Format a Date value to a long date string
 * @param date The value to be formatted
 * @returns The formatted date string as <Month> <Day>, <Year>
 */
export const formatDateLong = (date?: Date) => {
  if (!date) return '—';
  const toFormat = new Date(date);

  const dateValue = toFormat.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return dateValue;
};
