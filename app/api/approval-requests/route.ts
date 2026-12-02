import { NextResponse } from 'next/server';

import { getPendingApprovalRequests } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';
import { handleRouteError, withApiAuth } from '@/lib/server';

/**
 * Lists pending approval requests, oldest first, each with a summary of its
 * target.
 */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const approvalRequests = await getPendingApprovalRequests();

    return NextResponse.json(approvalRequests);
  } catch (error) {
    return handleRouteError(error);
  }
});
