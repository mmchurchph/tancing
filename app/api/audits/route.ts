import { NextRequest, NextResponse } from 'next/server';

import { getAudits } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';
import { handleRouteError, withApiAuth } from '@/lib/server';

/** Lists one page of audits, newest first. */
export const GET = withApiAuth(async (req: NextRequest) => {
  try {
    await connectDatabase();
    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get('limit') ?? 20);
    const skip = Number(searchParams.get('skip') ?? 0);
    const audits = await getAudits({ limit, skip });

    return NextResponse.json(audits);
  } catch (error) {
    return handleRouteError(error);
  }
});
