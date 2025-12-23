import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { createOfficiant, getOfficiants } from '@/services/officiant';

/**
 * Retrieves all officiants.
 * @returns NextResponse with list of officiants or error.
 */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const officiants = await getOfficiants();

    return NextResponse.json(officiants);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

/**
 * Creates a new officiant.
 * @param request - Request with JSON payload containing officiant data.
 * @returns NextResponse with created officiant or error.
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const officiant = await createOfficiant(payload);

    return NextResponse.json(officiant, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
