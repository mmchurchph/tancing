import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import { deleteOfficiant, updateOfficiant } from '@/services/officiant';

export const DELETE = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const deletedOfficiant = await deleteOfficiant(id);

      if (!deletedOfficiant) {
        return NextResponse.json({ error: 'Officiant not found' }, { status: 404 });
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

      return NextResponse.json(updatedOfficiant);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Internal server error' },
        { status: 500 },
      );
    }
  },
);
