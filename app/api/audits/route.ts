import { NextRequest, NextResponse } from 'next/server';

import { parsePageParams } from '@mmchurchph/core';
import { getAudits } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';
import { handleRouteError, withApiAuth } from '@/lib/server';

const MAX_PAGE_SIZE = 100;

/** Lists one page of audits, newest first. */
export const GET = withApiAuth(async (req: NextRequest) => {
  try {
    await connectDatabase();
    const { searchParams } = new URL(req.url);
    const audits = await getAudits(
      parsePageParams(searchParams, MAX_PAGE_SIZE),
    );

    return NextResponse.json(audits);
  } catch (error) {
    return handleRouteError(error);
  }
});
