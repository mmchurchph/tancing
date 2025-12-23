import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import { officiantService } from '@/services/officiantService';
import { OfficiantDocument } from '@/types/officiant';

type PatchRequest = {
  data: Record<string, string>;
};

/**
 * DELETE /api/officiants/:id
 * @param _request
 * @param obj.params The request params with the Officiant Document ID
 */
export const DELETE = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();
      const deleted = await officiantService.deleteOfficiant(id);

      if (!deleted) {
        return NextResponse.json(
          { error: 'Officiant not found.' },
          { status: 404 }
        );
      }

      return NextResponse.json(deleted);
    } catch {
      return NextResponse.json(
        { error: 'Failed to delete officiant' },
        { status: 500 }
      );
    }
  }
);

/**
 * PATCH /api/officiants/:id
 * @param request The request payload with type and new values
 * @param obj.params The request params with the Officiant Document ID
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const now = new Date();
      const updates: PatchRequest = await request.json();

      const payload: Partial<OfficiantDocument> = {
        ...updates.data,
        updatedAt: now,
      };

      const updated = await officiantService.updateOfficiant(id, payload);

      if (!updated) {
        return NextResponse.json(
          { error: 'Officiant not found' },
          { status: 404 }
        );
      }

      return NextResponse.json(updated);
    } catch {
      return NextResponse.json(
        { error: 'Failed to update officiant' },
        { status: 500 }
      );
    }
  }
);
