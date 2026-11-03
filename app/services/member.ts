import { MemberDocument, MemberModel } from '@mmchurchph/models';
import { Member } from '@mmchurchph/types';

export const getMembersByIds = async (
  member_ids: string[],
): Promise<Member[]> => {
  return await MemberModel.find({ member_id: { $in: member_ids } }).lean<
    Member[]
  >();
};

export const restoreMember = async (
  member_id: string,
): Promise<MemberDocument | null> => {
  return await MemberModel.findOneAndUpdate(
    { member_id, deleted_at: { $ne: null } },
    { $unset: { deleted_at: 1 } },
    { returnDocument: 'after' },
  );
};

export const softDeleteMember = async (
  member_id: string,
): Promise<MemberDocument | null> => {
  return await MemberModel.findOneAndUpdate(
    { member_id, deleted_at: null },
    { deleted_at: new Date() },
    { returnDocument: 'after' },
  );
};
