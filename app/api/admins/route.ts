import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { adminService } from '@/services/adminService';

/**
 * GET /api/admins
 */
export async function GET() {
  try {
    await connectDatabase();
    const admins = await adminService.getAdmins();

    return NextResponse.json(admins);
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch admins' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admins
 * @param request The name for the new Admin
 */
export async function POST(request: Request) {
  try {
    await connectDatabase();

    const { name } = await request.json();
    const admin = await adminService.createAdmin(name);

    return NextResponse.json(admin, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to create admin' },
      { status: 500 }
    );
  }
}
