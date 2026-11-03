import { NextResponse } from 'next/server';

import { ApprovalRequestStatus } from '@mmchurchph/types';

import { connectDatabase } from '@/lib/database';
import { getAuditActor, getRequestLocation, withApiAuth } from '@/lib/server';
import { createAudit } from '@/services/audit';

import {
  approveApprovalRequest,
  rejectApprovalRequest,
} from '@/services/approvalRequest';

export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { payload } = await request.json();
      const isApproval = payload?.status === ApprovalRequestStatus.Approved;

      if (!isApproval && payload?.status !== ApprovalRequestStatus.Rejected) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }

      const { approvalRequest, targetAudit } = isApproval
        ? await approveApprovalRequest(id)
        : {
            approvalRequest: await rejectApprovalRequest(id),
            targetAudit: null,
          };

      if (!approvalRequest) {
        return NextResponse.json(
          { error: 'Pending request not found' },
          { status: 404 },
        );
      }

      if (isApproval && !targetAudit) {
        return NextResponse.json(
          { error: 'Request target is no longer available' },
          { status: 409 },
        );
      }

      const action = isApproval ? 'Request Approved' : 'Request Rejected';

      try {
        const actor = await getAuditActor();
        const location = getRequestLocation(request);

        await createAudit(actor, action, location, {
          target_type: 'Request',
          target_id: approvalRequest.request_id,
          details: {
            action: approvalRequest.action,
            target_type: approvalRequest.target_type,
            target_id: approvalRequest.target_id,
          },
        });

        if (targetAudit) {
          const { action: targetAction, ...extra } = targetAudit;

          await createAudit(actor, targetAction, location, extra);
        }
      } catch (auditError) {
        console.error(`Failed to create audit for ${action}`, auditError);
      }

      return NextResponse.json(approvalRequest);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Internal server error' },
        { status: 500 },
      );
    }
  },
);
