import { NextResponse } from 'next/server';
import { createGameSession, generateId } from '@/lib/db';

/**
 * POST /api/session - Create a new game session
 * Body: { userId }
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID required' },
        { status: 400 }
      );
    }

    const sessionId = generateId();
    const session = await createGameSession(sessionId, userId);

    return NextResponse.json({ 
      success: true, 
      session: {
        id: session.sessionId,
        userId: session.userId,
        startedAt: session.startedAt,
      }
    });
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
