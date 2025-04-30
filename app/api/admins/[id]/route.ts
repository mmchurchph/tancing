import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/db';
import { adminService } from '@/services/adminService';

type RequestParams = {
  params: {
    id: string;
  };
};

/**
 * DELETE /api/admins/:id
 * @param _request
 * @param obj.params The request params for deleting an Admin document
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
 * @param request The request payload with new values
 * @param obj.params The request params for updating an Admin document
 */
export async function PATCH(request: Request, { params }: RequestParams) {
  try {
    await connectDatabase();

    const updates = await request.json();
    const updated = await adminService.updateAdmin(params.id, updates);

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
