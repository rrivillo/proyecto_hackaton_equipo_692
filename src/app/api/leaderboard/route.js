import { NextResponse } from 'next/server';
import { Leaderboard } from '@/lib/db';

// GET /api/leaderboard — Get top scores
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);

    const entries = await Leaderboard.find(
      { pk: 'LEADERBOARD' },
      { limit, reverse: true }
    );

    const leaderboard = entries.map(e => ({
      id: e.id,
      name: e.playerName,
      score: e.score,
      level: e.playerLevel,
      zonesCompleted: e.zonesCompleted,
    }));

    return NextResponse.json({ success: true, leaderboard });
  } catch (error) {
    console.error('Error loading leaderboard:', error);
    return NextResponse.json({ success: true, leaderboard: [] });
  }
}

// POST /api/leaderboard — Submit a score
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, playerName, score, playerLevel, zonesCompleted } = body;

    if (!userId || !playerName || score === undefined) {
      return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 });
    }

    const entry = await Leaderboard.create({
      userId,
      playerName: playerName.slice(0, 20),
      score: Math.max(0, Math.floor(score)),
      playerLevel: playerLevel || 1,
      zonesCompleted: zonesCompleted || 0,
    });

    return NextResponse.json({ success: true, entry }, { status: 201 });
  } catch (error) {
    console.error('Error submitting score:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
