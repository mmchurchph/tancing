import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import { deleteConfig, updateConfig } from '@/services/config';

export const DELETE = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const deletedConfig = await deleteConfig(id);

      if (!deletedConfig) {
        return NextResponse.json({ error: 'Config not found' }, { status: 404 });
      }

      return NextResponse.json(deletedConfig);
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
      const updatedConfig = await updateConfig(id, payload);

      if (!updatedConfig) {
        return NextResponse.json({ error: 'Config not found' }, { status: 404 });
      }

      return NextResponse.json(updatedConfig);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Internal server error' },
        { status: 500 },
      );
    }
  },
);
