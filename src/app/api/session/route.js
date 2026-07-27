import { NextResponse } from 'next/server';
import { Session } from '@/lib/db';

// POST /api/session — Create a new game session
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'Missing userId' }, { status: 400 });
    }

    const session = await Session.create({
      userId,
      startedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      session: { id: session.id, userId: session.userId },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
