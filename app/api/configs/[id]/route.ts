import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import { deleteConfig, updateConfig } from '@/services/config';
import { ConfigDocument } from '@/types/config';

/**
 * Deletes a config by key.
 * @param _request - Unused request object.
 * @param context - Context with params promise containing config key.
 * @returns NextResponse with deleted config or error.
 */
export const DELETE = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const deletedConfig = await deleteConfig(id);

      return NextResponse.json(deletedConfig);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);

/**
 * Updates a config by key.
 * @param request - Request with JSON payload containing update data.
 * @param context - Context with params promise containing config key.
 * @returns NextResponse with updated config or error.
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const now = new Date();
      const payload: Partial<ConfigDocument> = await request.json();

      const newPayload: Partial<ConfigDocument> = {
        ...payload,
        updatedAt: now,
      };

      const updatedConfig = await updateConfig(id, newPayload);
      return NextResponse.json(updatedConfig);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);
