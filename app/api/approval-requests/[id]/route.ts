import { NextResponse } from 'next/server';

import {
  ApprovalRequestStatus,
  AuditAction,
  AuditTargetType,
} from '@mmchurchph/core';

import {
  approveApprovalRequest,
  rejectApprovalRequest,
} from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  RouteContext,
  withApiAuth,
} from '@/lib/server';

/**
 * Approves or rejects a pending approval request. Approving applies its action
 * to the target.
 */
export const PATCH = withApiAuth(
  async (request: Request, context: RouteContext) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { payload } = await request.json();
      const isApproval = payload?.status === ApprovalRequestStatus.Approved;

      if (!isApproval && payload?.status !== ApprovalRequestStatus.Rejected) {
        return errorResponse(
          'The review status must be Approved or Rejected.',
          400,
        );
      }

      const { approvalRequest, targetAudit } = isApproval
        ? await approveApprovalRequest(id)
        : {
            approvalRequest: await rejectApprovalRequest(id),
            targetAudit: null,
          };

      if (!approvalRequest) {
        return errorResponse(
          'This request has already been reviewed or cancelled.',
          404,
        );
      }

      if (isApproval && !targetAudit) {
        return errorResponse(
          'Its target no longer exists or has already been changed.',
          409,
        );
      }

      const action = isApproval
        ? AuditAction.RequestApproved
        : AuditAction.RequestRejected;

      await logAudit(
        request,
        {
          action,
          target_type: AuditTargetType.Request,
          target_id: approvalRequest.request_id,
          details: {
            action: approvalRequest.action,
            target_type: approvalRequest.target_type,
            target_id: approvalRequest.target_id,
          },
        },
        ...(targetAudit ? [targetAudit] : []),
      );

      return NextResponse.json(approvalRequest);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);
