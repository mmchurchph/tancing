import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { createAdmin, getAdmins } from '@/services/admin';

/**
 * GET /api/admins
 */
export async function GET() {
  try {
    await connectDatabase();
    const admins = await getAdmins();

    return NextResponse.json(admins);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

/**
 * POST /api/admins
 * @param request The name for the new Admin
 */
export async function POST(request: Request) {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const admin = await createAdmin(payload);

    return NextResponse.json(admin, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
