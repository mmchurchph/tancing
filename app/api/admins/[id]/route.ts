import { NextResponse } from 'next/server';

import { AdminDocument } from '@mmchurchph/models';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { generateCode } from '@/lib/utils';

import { deleteAdmin, updateAdmin } from '@/services/admin';

/**
 * Deletes an admin by ID.
 * @param _request - Unused request object.
 * @param context - Context with params promise containing admin ID.
 * @returns NextResponse with deleted admin or error.
 */
export const DELETE = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const deletedAdmin = await deleteAdmin(id);

      return NextResponse.json(deletedAdmin);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);

/**
 * Updates an admin by ID. Generates new code if type='code', else uses JSON body.
 * @param request - Request with URL and optional JSON body.
 * @param context - Context with params promise containing admin ID.
 * @returns NextResponse with updated admin or error.
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);

    const type = searchParams.get('type');

    try {
      await connectDatabase();

      let payload: Partial<AdminDocument> = {};

      if (type === 'password') {
        payload = { ...payload, password: generateCode(5) };
      } else {
        const { data } = await request.json();
        payload = { ...payload, ...data };
      }

      const updatedAdmin = await updateAdmin(id, payload);
      return NextResponse.json(updatedAdmin);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);
