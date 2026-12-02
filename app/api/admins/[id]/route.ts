import { NextResponse } from 'next/server';

import { AuditAction, AuditTargetType } from '@mmchurchph/core';

import { deleteAdmin, resetAdminCode, updateAdmin } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  RouteContext,
  withApiAuth,
} from '@/lib/server';

/** Deletes an admin, ending their Constantina sessions. */
export const DELETE = withApiAuth(
  async (request: Request, context: RouteContext) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const deletedAdmin = await deleteAdmin(id);

      if (!deletedAdmin) {
        return errorResponse('This admin no longer exists.', 404);
      }

      await logAudit(request, {
        action: AuditAction.AdminDeleted,
        target_type: AuditTargetType.Admin,
        target_id: deletedAdmin.admin_id,
        details: { name: deletedAdmin.name },
      });

      return NextResponse.json(deletedAdmin);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);

/**
 * Renames an admin, or with `?type=code` resets their code and responds with
 * the new one. A reset ends their Constantina sessions.
 */
export const PATCH = withApiAuth(
  async (request: Request, context: RouteContext) => {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);

    try {
      await connectDatabase();

      if (searchParams.get('type') === 'code') {
        const result = await resetAdminCode(id);

        if (!result) {
          return errorResponse('This admin no longer exists.', 404);
        }

        await logAudit(request, {
          action: AuditAction.AdminCodeReset,
          target_type: AuditTargetType.Admin,
          target_id: result.admin.admin_id,
          details: { name: result.admin.name },
        });

        return NextResponse.json(result);
      }

      const { payload } = await request.json();
      const updatedAdmin = await updateAdmin(id, { name: payload?.name });

      if (!updatedAdmin) {
        return errorResponse('This admin no longer exists.', 404);
      }

      await logAudit(request, {
        action: AuditAction.AdminUpdated,
        target_type: AuditTargetType.Admin,
        target_id: updatedAdmin.admin_id,
        details: { name: updatedAdmin.name },
      });

      return NextResponse.json(updatedAdmin);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);
