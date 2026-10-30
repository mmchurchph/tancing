import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getAuditActor, getRequestLocation, withApiAuth } from '@/lib/server';
import { formatOfficiantName } from '@/lib/utils';
import { createAudit } from '@/services/audit';
import { deleteOfficiant, updateOfficiant } from '@/services/officiant';

export const DELETE = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const deletedOfficiant = await deleteOfficiant(id);

      if (!deletedOfficiant) {
        return NextResponse.json({ error: 'Officiant not found' }, { status: 404 });
      }

      try {
        await createAudit(
          await getAuditActor(),
          'Officiant Deleted',
          getRequestLocation(request),
          {
            target_type: 'Officiant',
            target_id: deletedOfficiant.officiant_id,
            details: { name: formatOfficiantName(deletedOfficiant) },
          },
        );
      } catch (auditError) {
        console.error('Failed to create audit for Officiant Deleted', auditError);
      }

      return NextResponse.json(deletedOfficiant);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Internal server error' },
        { status: 500 },
      );
    }
  },
);

export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { payload } = await request.json();
      const updatedOfficiant = await updateOfficiant(id, payload);

      if (!updatedOfficiant) {
        return NextResponse.json({ error: 'Officiant not found' }, { status: 404 });
      }

      const isToggle = typeof payload.is_active === 'boolean';
      const action = isToggle
        ? payload.is_active
          ? 'Officiant Activated'
          : 'Officiant Deactivated'
        : 'Officiant Updated';

      try {
        await createAudit(
          await getAuditActor(),
          action,
          getRequestLocation(request),
          {
            target_type: 'Officiant',
            target_id: updatedOfficiant.officiant_id,
            details: {
              name: formatOfficiantName(updatedOfficiant),
              ...(isToggle && { is_active: updatedOfficiant.is_active }),
            },
          },
        );
      } catch (auditError) {
        console.error(`Failed to create audit for ${action}`, auditError);
      }

      return NextResponse.json(updatedOfficiant);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Internal server error' },
        { status: 500 },
      );
    }
  },
);
