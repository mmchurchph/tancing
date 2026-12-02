import { NextResponse } from 'next/server';

import {
  AuditAction,
  AuditTargetType,
  formatPersonName,
  pickPersonName,
} from '@mmchurchph/core';

import {
  deleteOfficiant,
  setChurchMinister,
  setOfficiantActive,
  updateOfficiant,
} from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  RouteContext,
  withApiAuth,
} from '@/lib/server';

const NOT_FOUND_MESSAGE = 'This officiant no longer exists.';

/**
 * Deletes an officiant, unless they're the church minister or named on records.
 */
export const DELETE = withApiAuth(
  async (request: Request, context: RouteContext) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const result = await deleteOfficiant(id);

      if (result.status === 'not_found') {
        return errorResponse(NOT_FOUND_MESSAGE, 404);
      }

      if (result.status === 'church_minister') {
        return errorResponse(
          "The church minister can't be deleted. Set a different church minister first.",
          409,
        );
      }

      if (result.status === 'in_use') {
        return errorResponse(
          "This officiant is named on records, so they can't be deleted. Deactivate them instead.",
          409,
        );
      }

      const { officiant } = result;

      await logAudit(request, {
        action: AuditAction.OfficiantDeleted,
        target_type: AuditTargetType.Officiant,
        target_id: officiant.officiant_id,
        details: { name: formatPersonName(officiant) },
      });

      return NextResponse.json(officiant);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);

/**
 * Makes an officiant the church minister, activates or deactivates them, or
 * renames them, depending on the payload.
 */
export const PATCH = withApiAuth(
  async (request: Request, context: RouteContext) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { payload } = await request.json();

      if (payload?.is_church_minister === true) {
        const result = await setChurchMinister(id);

        if (result.status === 'not_found') {
          return errorResponse(NOT_FOUND_MESSAGE, 404);
        }

        if (result.status === 'inactive') {
          return errorResponse(
            'Only an active officiant can be church minister.',
            409,
          );
        }

        await logAudit(request, {
          action: AuditAction.ChurchMinisterChanged,
          target_type: AuditTargetType.Officiant,
          target_id: result.officiant.officiant_id,
          details: { name: formatPersonName(result.officiant) },
        });

        return NextResponse.json(result.officiant);
      }

      const isToggle = typeof payload?.is_active === 'boolean';

      let updatedOfficiant;

      if (isToggle) {
        const result = await setOfficiantActive(id, payload.is_active);

        if (result.status === 'church_minister') {
          return errorResponse(
            "The church minister can't be deactivated. Set a different church minister first.",
            409,
          );
        }

        updatedOfficiant =
          result.status === 'updated' ? result.officiant : null;
      } else {
        updatedOfficiant = await updateOfficiant(id, pickPersonName(payload));
      }

      if (!updatedOfficiant) {
        return errorResponse(NOT_FOUND_MESSAGE, 404);
      }

      const action = isToggle
        ? payload.is_active
          ? AuditAction.OfficiantActivated
          : AuditAction.OfficiantDeactivated
        : AuditAction.OfficiantUpdated;

      await logAudit(request, {
        action,
        target_type: AuditTargetType.Officiant,
        target_id: updatedOfficiant.officiant_id,
        details: {
          name: formatPersonName(updatedOfficiant),
          ...(isToggle && { is_active: updatedOfficiant.is_active }),
        },
      });

      return NextResponse.json(updatedOfficiant);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);
