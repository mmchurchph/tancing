import { connectDatabase } from '@/lib/db';

export async function register() {
  await connectDatabase();
  console.log('TANCING: MongoDB Connected via Mongoose');
}
