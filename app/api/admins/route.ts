import { NextResponse } from 'next/server';

import { AuditAction, AuditTargetType } from '@mmchurchph/core';
import { createAdmin, getAdmins } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';
import { handleRouteError, logAudit, withApiAuth } from '@/lib/server';

/** Lists all admins. */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const admins = await getAdmins();

    return NextResponse.json(admins);
  } catch (error) {
    return handleRouteError(error);
  }
});

/**
 * Creates an admin and responds with them and their new code, which is shown
 * only this once.
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const { admin, code } = await createAdmin({ name: payload?.name });

    await logAudit(request, {
      action: AuditAction.AdminCreated,
      target_type: AuditTargetType.Admin,
      target_id: admin.admin_id,
      details: { name: admin.name },
    });

    return NextResponse.json({ admin, code }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
});
