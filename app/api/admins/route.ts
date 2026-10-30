import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getAuditActor, getRequestLocation, withApiAuth } from '@/lib/server';
import { createAdmin, getAdmins } from '@/services/admin';
import { createAudit } from '@/services/audit';

export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const admins = await getAdmins();

    return NextResponse.json(admins);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 },
    );
  }
});

export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const admin = await createAdmin(payload);

    try {
      await createAudit(
        await getAuditActor(),
        'Admin Created',
        getRequestLocation(request),
        {
          target_type: 'Admin',
          target_id: admin.admin_id,
          details: { name: admin.name },
        },
      );
    } catch (auditError) {
      console.error('Failed to create audit for Admin Created', auditError);
    }

    return NextResponse.json(admin, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 },
    );
  }
});
