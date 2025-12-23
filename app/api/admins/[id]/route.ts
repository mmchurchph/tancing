import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { generateCode } from '@/lib/utils';

import { deleteAdmin, updateAdmin } from '@/services/admin';
import { AdminDocument } from '@/types/admin';

/**
 * DELETE /api/admins/:id
 * @param _request
 * @param obj.params The request params with the Admin Document ID
 */
export const DELETE = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();
      const deleted = await deleteAdmin(id);

      if (!deleted) {
        return NextResponse.json(
          { error: 'Admin not found.' },
          { status: 404 }
        );
      }

      return NextResponse.json(deleted);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);

/**
 * PATCH /api/admins/:id
 * @param request The request payload with type and new values
 * @param obj.params The request params with the Admin Document ID
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);

    const now = new Date();
    const type = searchParams.get('type');

    try {
      await connectDatabase();

      let payload: Partial<AdminDocument> = {
        updatedAt: now,
      };

      if (type === 'code') {
        payload = { ...payload, code: generateCode(5) };
      } else {
        const { data } = await request.json();
        payload = { ...payload, ...data };
      }

      const updatedAdmin = await updateAdmin(id, payload);
      return NextResponse.json(updatedAdmin);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);
