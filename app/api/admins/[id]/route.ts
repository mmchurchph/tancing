import { NextResponse } from 'next/server';

import { AdminDocument } from '@/interfaces/admin';
import { connectDatabase } from '@/lib/db';
import { generateCode } from '@/lib/utils';
import { adminService } from '@/services/adminService';

type PatchRequest = {
  type: string;
  data?: Record<string, string>;
};

type RequestParams = {
  params: {
    id: string;
  };
};

/**
 * DELETE /api/admins/:id
 * @param _request
 * @param obj.params The request params with the Admin Document ID
 */
export async function DELETE(_request: Request, { params }: RequestParams) {
  const { id } = await params;

  try {
    await connectDatabase();
    const deleted = await adminService.deleteAdmin(id);

    if (!deleted) {
      return NextResponse.json({ error: 'Admin not found.' }, { status: 404 });
    }

    return NextResponse.json(deleted);
  } catch {
    return NextResponse.json(
      { error: 'Failed to delete admin' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admins/:id
 * @param request The request payload with type and new values
 * @param obj.params The request params with the Admin Document ID
 */
export async function PATCH(request: Request, { params }: RequestParams) {
  const { id } = await params;

  try {
    await connectDatabase();

    let payload: Partial<AdminDocument> = {};
    const now = new Date();
    const updates: PatchRequest = await request.json();

    if (updates.type === 'code') {
      payload.code = generateCode(5);
      payload.updatedAt = now;
    } else {
      payload = {
        ...updates.data,
        updatedAt: now,
      };
    }

    const updated = await adminService.updateAdmin(id, payload);

    if (!updated) {
      return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: 'Failed to update admin' },
      { status: 500 }
    );
  }
}
