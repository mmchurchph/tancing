import { NextResponse } from 'next/server';

import { AdminDocument } from '@mmchurchph/models';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { generateCode } from '@/lib/utils';

import { deleteAdmin, updateAdmin } from '@/services/admin';

export const DELETE = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const deletedAdmin = await deleteAdmin(id);

      if (!deletedAdmin) {
        return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
      }

      return NextResponse.json(deletedAdmin);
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
    const { searchParams } = new URL(request.url);

    const type = searchParams.get('type');

    try {
      await connectDatabase();

      let updatePayload: Partial<AdminDocument> = {};

      if (type === 'password') {
        updatePayload = { password: generateCode(5) };
      } else {
        const { payload } = await request.json();
        updatePayload = { ...payload };
      }

      const updatedAdmin = await updateAdmin(id, updatePayload);

      if (!updatedAdmin) {
        return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
      }

      return NextResponse.json(updatedAdmin);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Internal server error' },
        { status: 500 },
      );
    }
  },
);
