import { NextResponse } from 'next/server';

import {
  AuditAction,
  AuditTargetType,
  formatOfficiantName,
} from '@mmchurchph/core';

import { createOfficiant, getOfficiants } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';
import { handleRouteError, logAudit, withApiAuth } from '@/lib/server';

/** Lists all officiants, active or not. */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const officiants = await getOfficiants();

    return NextResponse.json(officiants);
  } catch (error) {
    return handleRouteError(error);
  }
});

/** Creates an active officiant. */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const officiant = await createOfficiant({
      first_name: payload?.first_name,
      middle_name: payload?.middle_name,
      last_name: payload?.last_name,
    });

    await logAudit(request, {
      action: AuditAction.OfficiantCreated,
      target_type: AuditTargetType.Officiant,
      target_id: officiant.officiant_id,
      details: { name: formatOfficiantName(officiant) },
    });

    return NextResponse.json(officiant, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
});
