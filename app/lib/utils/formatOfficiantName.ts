import { Officiant } from '@mmchurchph/types';

/**
 * formatOfficiantName
 * Format an officiant's full name
 * @param officiant The officiant whose name will be formatted
 * @returns The full name as "First Middle Last", omitting the middle name if empty
 */
export const formatOfficiantName = (
  officiant?: Pick<
    Officiant,
    'first_name' | 'middle_name' | 'last_name'
  > | null,
) => {
  if (!officiant) return '';

  return [officiant.first_name, officiant.middle_name, officiant.last_name]
    .filter(Boolean)
    .join(' ');
};
