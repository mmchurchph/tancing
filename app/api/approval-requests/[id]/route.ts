import { NextResponse } from 'next/server';

import {
  approvalRequestAudit,
  ApprovalRequestStatus,
  AuditAction,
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
        approvalRequestAudit(action, approvalRequest),
        ...(targetAudit ? [targetAudit] : []),
      );

      return NextResponse.json(approvalRequest);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);
