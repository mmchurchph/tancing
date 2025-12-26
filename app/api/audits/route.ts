import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getAudits } from '@/services/audit';

/**
 * Retrieves all audits.
 * @returns NextResponse with array of audits or error.
 */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const configs = await getAudits();

    return NextResponse.json(configs);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
