import { ApprovalRequestDocument, ApprovalRequestModel } from '@mmchurchph/models';

import {
  ApprovalRequest,
  ApprovalRequestAction,
  ApprovalRequestStatus,
  ApprovalRequestTargetType,
} from '@mmchurchph/types';

import { formatMemberName } from '@/lib/utils';
import { getMembersByIds, restoreMember, softDeleteMember } from '@/services/member';
import { getRecordSummaries, softDeleteRecord } from '@/services/record';
import { ApprovalRequestWithTarget, TargetAudit } from '@/types/approvalRequest';

// Only matches a pending request, so a request Constantina has just cancelled
// or another admin has just reviewed can't be reviewed again
const claimApprovalRequest = async (
  request_id: string,
  status: ApprovalRequestStatus,
): Promise<ApprovalRequestDocument | null> => {
  return await ApprovalRequestModel.findOneAndUpdate(
    { request_id, status: ApprovalRequestStatus.Pending },
    { status, reviewed_at: new Date() },
    { returnDocument: 'after' },
  );
};

const releaseApprovalRequest = async (request_id: string): Promise<void> => {
  await ApprovalRequestModel.updateOne(
    { request_id },
    {
      $set: { status: ApprovalRequestStatus.Pending },
      $unset: { reviewed_at: 1 },
    },
  );
};

const applyApprovalRequest = async ({
  action,
  request_id,
  target_id,
}: ApprovalRequestDocument): Promise<TargetAudit | null> => {
  if (action === ApprovalRequestAction.MemberDelete) {
    const member = await softDeleteMember(target_id);

    return (
      member && {
        action: 'Member Deleted',
        target_type: 'Member',
        target_id,
        details: { name: formatMemberName(member), request_id },
      }
    );
  }

  if (action === ApprovalRequestAction.MemberRestore) {
    const member = await restoreMember(target_id);

    return (
      member && {
        action: 'Member Restored',
        target_type: 'Member',
        target_id,
        details: { name: formatMemberName(member), request_id },
      }
    );
  }

  if (action === ApprovalRequestAction.RecordDelete) {
    const record = await softDeleteRecord(target_id);

    return (
      record && {
        action: 'Record Deleted',
        target_type: 'Record',
        target_id,
        details: {
          member_id: record.member_id,
          record_type: record.record_type,
          request_id,
        },
      }
    );
  }

  return null;
};

/**
 * Approves a pending request and applies its action to the target. The request
 * goes back to pending if the action can't be applied.
 * @param request_id - The id of the request to approve.
 * @returns The approved request (null if no pending request matched) and the
 * audit for the target (null if the action couldn't be applied).
 */
export const approveApprovalRequest = async (
  request_id: string,
): Promise<{
  approvalRequest: ApprovalRequestDocument | null;
  targetAudit: TargetAudit | null;
}> => {
  const approvalRequest = await claimApprovalRequest(
    request_id,
    ApprovalRequestStatus.Approved,
  );

  if (!approvalRequest) return { approvalRequest: null, targetAudit: null };

  try {
    const targetAudit = await applyApprovalRequest(approvalRequest);

    if (!targetAudit) await releaseApprovalRequest(request_id);

    return { approvalRequest, targetAudit };
  } catch (error) {
    await releaseApprovalRequest(request_id);
    throw error;
  }
};

export const getPendingApprovalRequests = async (): Promise<
  ApprovalRequestWithTarget[]
> => {
  const requests = await ApprovalRequestModel.find({
    status: ApprovalRequestStatus.Pending,
  })
    .sort({ createdAt: 1 })
    .lean<(ApprovalRequest & { createdAt: Date })[]>();

  const getTargetIds = (targetType: ApprovalRequestTargetType) =>
    requests
      .filter(({ target_type }) => target_type === targetType)
      .map(({ target_id }) => target_id);

  const records = await getRecordSummaries(
    getTargetIds(ApprovalRequestTargetType.Record),
  );

  const members = await getMembersByIds([
    ...getTargetIds(ApprovalRequestTargetType.Member),
    ...records.map(({ member_id }) => member_id),
  ]);

  const membersById = new Map(members.map(member => [member.member_id, member]));
  const recordsById = new Map(records.map(record => [record.record_id, record]));

  return requests.map(request => {
    const record = recordsById.get(request.target_id);
    const member = membersById.get(record?.member_id ?? request.target_id);

    return {
      ...request,
      target: member
        ? {
            member_name: formatMemberName(member),
            record_type: record?.record_type,
            registry_number: member.registry_number,
          }
        : null,
    };
  });
};

export const rejectApprovalRequest = async (
  request_id: string,
): Promise<ApprovalRequestDocument | null> => {
  return await claimApprovalRequest(request_id, ApprovalRequestStatus.Rejected);
};
