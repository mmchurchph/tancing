import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { officiantService } from '@/services/officiantService';

/**
 * GET /api/officiants
 */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const officiants = await officiantService.getOfficiants();

    return NextResponse.json(officiants);
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch officiants' },
      { status: 500 }
    );
  }
});

/**
 * POST /api/officiants
 * @param request The data for the new Officiant
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const requestData = await request.json();
    const officiant = await officiantService.createOfficiant(requestData);

    return NextResponse.json(officiant, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to create officiant' },
      { status: 500 }
    );
  }
});
