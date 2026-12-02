import { NextRequest, NextResponse } from 'next/server';

import { auth, currentUser } from '@clerk/nextjs/server';
import mongoose from 'mongoose';

import { TargetAudit } from '@mmchurchph/core';
import { AuditActor, createAudit } from '@mmchurchph/services';

/** The second argument Next.js passes to a dynamic `[id]` route handler. */
export interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * Responds with an expected error (4xx). The message is shown to the user as
 * is, so write it as a full sentence.
 */
export const errorResponse = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status });

/**
 * Responds to an error thrown in a route handler. A write that fails the
 * schema's validation gets a 400. Anything else is logged and gets a generic
 * 500, so error details never reach the client.
 */
export const handleRouteError = (error: unknown) => {
  // Mongoose's messages name schema paths, so they're replaced, not shown
  if (error instanceof mongoose.Error.ValidationError) {
    return errorResponse(
      'Some details are missing or invalid. Check them and try again.',
      400,
    );
  }

  console.error(error);

  return errorResponse('Internal server error', 500);
};

// The signed-in Clerk user, recorded as the actor of an audit
const getAuditActor = async (): Promise<AuditActor> => {
  const user = await currentUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  return {
    id: user.id,
    name: user.fullName ?? user.primaryEmailAddress?.emailAddress ?? user.id,
  };
};

// Where a request came from, as "City, Region, Country", from the headers
// Vercel adds
const getRequestLocation = (request: Request): string => {
  const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
  const region = request.headers.get('x-vercel-ip-region') || 'Unknown';
  const city = request.headers.get('x-vercel-ip-city') || 'Unknown';
  return `${city}, ${region}, ${country}`;
};

/**
 * Records audits for the signed-in Clerk user, in order. A failed audit is
 * logged rather than thrown, so it never fails the request, and the others
 * are still recorded.
 */
export const logAudit = async (
  request: Request,
  ...audits: TargetAudit[]
): Promise<void> => {
  let actor: AuditActor;

  try {
    actor = await getAuditActor();
  } catch (error) {
    console.error('Failed to get the audit actor', error);
    return;
  }

  const location = getRequestLocation(request);

  for (const { action, ...target } of audits) {
    try {
      await createAudit(actor, action, location, target);
    } catch (error) {
      // Identifiers only: details can hold names, which stay out of logs
      console.error(
        'Failed to create audit',
        {
          action,
          target_type: target.target_type,
          target_id: target.target_id,
        },
        error,
      );
    }
  }
};

/**
 * Wraps a route handler so it responds with 401 unless a Clerk user is signed
 * in. Any arguments after the request (e.g. a {@link RouteContext}) are passed
 * through.
 */
export const withApiAuth =
  <A extends unknown[]>(
    handler: (request: NextRequest, ...args: A) => Promise<NextResponse>,
  ) =>
  async (request: NextRequest, ...args: A): Promise<NextResponse> => {
    const { userId } = await auth();

    if (!userId) {
      return errorResponse('You are signed out. Please sign in again.', 401);
    }

    return handler(request, ...args);
  };
