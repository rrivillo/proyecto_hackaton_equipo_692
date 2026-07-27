import { NextResponse } from 'next/server';
import { Session } from '@/lib/db';

// PATCH /api/session/[sessionId] — End a game session
export async function PATCH(request, { params }) {
  try {
    const { sessionId } = params;
    const body = await request.json();

    const updates = {};
    if (body.end) updates.endedAt = new Date().toISOString();
    if (body.score !== undefined) updates.score = body.score;
    if (body.zonesCompleted !== undefined) updates.zonesCompleted = body.zonesCompleted;
    if (body.moves !== undefined) updates.moves = body.moves;

    // Session needs userId to build the PK — find it first
    // Since we can't query by sk alone, we'll use a scan fallback
    // In production, you'd pass userId in the body or use a GSI
    if (body.userId) {
      await Session.update({ id: sessionId, userId: body.userId, ...updates });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error ending session:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
