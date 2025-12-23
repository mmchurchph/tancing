import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import { deleteOfficiant, updateOfficiant } from '@/services/officiant';
import { OfficiantDocument } from '@/types/officiant';

/**
 * Deletes an officiant by ID.
 * @param _request - Unused request object.
 * @param context - Context with params promise containing officiant ID.
 * @returns NextResponse with deleted officiant or error.
 */
export const DELETE = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const deletedOfficiant = await deleteOfficiant(id);

      return NextResponse.json(deletedOfficiant);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);

/**
 * Updates an officiant by ID.
 * @param request - Request with JSON payload containing update data.
 * @param context - Context with params promise containing officiant ID.
 * @returns NextResponse with updated officiant or error.
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const now = new Date();
      const payload: Partial<OfficiantDocument> = await request.json();

      const newPayload: Partial<OfficiantDocument> = {
        ...payload,
        updatedAt: now,
      };

      const updatedOfficiant = await updateOfficiant(id, newPayload);
      return NextResponse.json(updatedOfficiant);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);
