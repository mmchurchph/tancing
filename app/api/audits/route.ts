import { NextRequest, NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getAudits } from '@/services/audit';

export const GET = withApiAuth(async (req: NextRequest) => {
  try {
    await connectDatabase();
    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get('limit') ?? 20);
    const skip = Number(searchParams.get('skip') ?? 0);
    const audits = await getAudits(limit, skip);

    return NextResponse.json(audits);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 },
    );
  }
});
