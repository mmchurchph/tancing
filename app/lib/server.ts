import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

type RouteContext = { params: Promise<{ id: string }> };
type RouteHandler = (req: NextRequest, context?: RouteContext) => Promise<NextResponse>;

export const withApiAuth = (handler: RouteHandler): RouteHandler => {
  return async (req, context) => {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    return handler(req, context);
  };
};
