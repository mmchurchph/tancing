import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getAuditActor, getRequestLocation, withApiAuth } from '@/lib/server';
import { formatOfficiantName } from '@/lib/utils';
import { createAudit } from '@/services/audit';
import { createOfficiant, getOfficiants } from '@/services/officiant';

export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const officiants = await getOfficiants();

    return NextResponse.json(officiants);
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
    const officiant = await createOfficiant(payload);

    try {
      await createAudit(
        await getAuditActor(),
        'Officiant Created',
        getRequestLocation(request),
        {
          target_type: 'Officiant',
          target_id: officiant.officiant_id,
          details: { name: formatOfficiantName(officiant) },
        },
      );
    } catch (auditError) {
      console.error('Failed to create audit for Officiant Created', auditError);
    }

    return NextResponse.json(officiant, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 },
    );
  }
});
