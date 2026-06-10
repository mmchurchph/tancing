import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@clerk/nextjs/server';

type DynamicContext = { params: Promise<{ id: string }> };
type DynamicHandler = (req: NextRequest, context: DynamicContext) => Promise<NextResponse>;
type StaticHandler = (req: NextRequest) => Promise<NextResponse>;

export function withApiAuth(handler: StaticHandler): StaticHandler;
export function withApiAuth(handler: DynamicHandler): DynamicHandler;
export function withApiAuth(
  handler: StaticHandler | DynamicHandler,
): StaticHandler | DynamicHandler {
  return async (req: NextRequest, context?: DynamicContext): Promise<NextResponse> => {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (context !== undefined) {
      return (handler as DynamicHandler)(req, context);
    }

    return (handler as StaticHandler)(req);
  };
}
