import { NextResponse } from 'next/server';
import { submitScore, getLeaderboard } from '@/lib/db';

/**
 * POST /api/leaderboard - Submit a new score
 * Body: { userId, playerName, score, playerLevel, zonesCompleted }
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, playerName, score, playerLevel, zonesCompleted } = body;

    if (!userId || !playerName || score === undefined || !playerLevel) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await submitScore(userId, playerName, score, playerLevel, zonesCompleted || 0);

    // Return updated leaderboard
    const leaderboard = await getLeaderboard(10);

    return NextResponse.json({ 
      success: true, 
      leaderboard 
    });
  } catch (error) {
    console.error('Error submitting score:', error);
    return NextResponse.json(
      { error: 'Failed to submit score' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/leaderboard - Get top scores
 * Query: ?limit=10
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

    const leaderboard = await getLeaderboard(limit);

    return NextResponse.json({ 
      success: true, 
      leaderboard 
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}
