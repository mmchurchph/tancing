import { NextRequest, NextResponse } from 'next/server';

import { auth, currentUser } from '@clerk/nextjs/server';

type DynamicContext = { params: Promise<{ id: string }> };
type DynamicHandler = (req: NextRequest, context: DynamicContext) => Promise<NextResponse>;
type StaticHandler = (req: NextRequest) => Promise<NextResponse>;

export const getAuditActor = async (): Promise<{ id: string; name: string }> => {
  const user = await currentUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  return {
    id: user.id,
    name: user.fullName ?? user.primaryEmailAddress?.emailAddress ?? user.id,
  };
};

export const getRequestLocation = (request: Request): string => {
  const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
  const region = request.headers.get('x-vercel-ip-region') || 'Unknown';
  const city = request.headers.get('x-vercel-ip-city') || 'Unknown';
  return `${city}, ${region}, ${country}`;
};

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
