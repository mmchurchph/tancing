import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getAudits } from '@/services/audit';

export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const audits = await getAudits();

    return NextResponse.json(audits);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 },
    );
  }
});
