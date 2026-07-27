import { NextResponse } from 'next/server';
import { createGameSession, updateGameSession, endGameSession, generateId } from '@/lib/db';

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

/**
 * PATCH /api/session/[id] - Update or end session
 * Body: { score?, zonesCompleted?, moves?, end?: boolean }
 */
export async function PATCH(request, { params }) {
  try {
    const sessionId = params.id;
    const body = await request.json();
    const { score, zonesCompleted, moves, end } = body;

    if (end) {
      const session = await endGameSession(sessionId, {
        score: score || 0,
        zonesCompleted: zonesCompleted || 0,
        moves: moves || 0,
      });

      return NextResponse.json({ 
        success: true, 
        session: {
          id: session.sessionId,
          score: session.score,
          zonesCompleted: session.zonesCompleted,
          moves: session.moves,
          endedAt: session.endedAt,
        }
      });
    } else {
      const updates = {};
      if (score !== undefined) updates.score = score;
      if (zonesCompleted !== undefined) updates.zonesCompleted = zonesCompleted;
      if (moves !== undefined) updates.moves = moves;

      const session = await updateGameSession(sessionId, updates);

      return NextResponse.json({ 
        success: true, 
        session: {
          id: session.sessionId,
          score: session.score,
          zonesCompleted: session.zonesCompleted,
          moves: session.moves,
        }
      });
    }
  } catch (error) {
    console.error('Error updating session:', error);
    return NextResponse.json(
      { error: 'Failed to update session' },
      { status: 500 }
    );
  }
}
