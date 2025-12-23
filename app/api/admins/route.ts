import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { createAdmin, getAdmins } from '@/services/admin';

/**
 * Retrieves all admins.
 * @returns NextResponse with list of admins or error.
 */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const admins = await getAdmins();

    return NextResponse.json(admins);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

/**
 * Creates a new admin.
 * @param request - Request with JSON payload containing admin data.
 * @returns NextResponse with created admin or error.
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const admin = await createAdmin(payload);

    return NextResponse.json(admin, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
