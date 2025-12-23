import { NextResponse } from 'next/server';

import { AdminDocument } from '@/types/admin';
import { connectDatabase } from '@/lib/database';
import { generateCode } from '@/lib/utils';
import { updateAdmin } from '@/services/admin';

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
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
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

    const now = new Date();

    let payload: Partial<AdminDocument> = {
      updatedAt: now,
    };

    const updates: PatchRequest = await request.json();

    if (updates.type === 'code') {
      payload = { ...payload, code: generateCode(5) };
    } else {
      payload = { ...payload, ...updates.data };
    }

    const updated = await updateAdmin(id, payload);

    if (!updated) {
      return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
