import { Member } from '@mmchurchph/types';

/**
 * formatMemberName
 * Format a member's full name
 * @param member The member whose name will be formatted
 * @returns The full name as "First Middle Last Suffix", omitting empty parts
 */
export const formatMemberName = (
  member: Pick<Member, 'first_name' | 'middle_name' | 'last_name' | 'suffix'>,
) => {
  return [
    member.first_name,
    member.middle_name,
    member.last_name,
    member.suffix,
  ]
    .filter(Boolean)
    .join(' ');
};
