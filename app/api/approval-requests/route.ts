import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getPendingApprovalRequests } from '@/services/approvalRequest';

export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const approvalRequests = await getPendingApprovalRequests();

    return NextResponse.json(approvalRequests);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 },
    );
  }
});
