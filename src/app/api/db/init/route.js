import { NextResponse } from 'next/server';
import { table } from '@/lib/db';

// POST /api/db/init — Create table if not exists (dev only)
export async function POST() {
  try {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ success: false, error: 'Not allowed in production' }, { status: 403 });
    }
    // Table already exists on AWS, this is a no-op ping
    return NextResponse.json({ success: true, message: 'DB ready' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
