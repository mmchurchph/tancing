import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { createConfig, getConfigs } from '@/services/config';

/**
 * Retrieves all configs.
 * @returns NextResponse with array of configs or error.
 */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const configs = await getConfigs();

    return NextResponse.json(configs);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

/**
 * Creates a new config.
 * @param request - Request with JSON payload containing config data.
 * @returns NextResponse with created config or error.
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const config = await createConfig(payload);

    return NextResponse.json(config, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
