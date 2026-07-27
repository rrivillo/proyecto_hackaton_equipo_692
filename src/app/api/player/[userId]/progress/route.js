import { NextResponse } from 'next/server';
import { Player } from '@/lib/db';

// GET /api/player/[userId]/progress — Load player progress
export async function GET(request, { params }) {
  try {
    const { userId } = params;
    const player = await Player.get({ id: userId });

    if (!player) {
      return NextResponse.json({ success: false, error: 'Player not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      progress: {
        playerLevel: player.playerLevel,
        totalXP: player.totalXP,
        currentLevel: player.currentLevel,
        zonesRestored: player.zonesRestored || [],
      },
    });
  } catch (error) {
    console.error('Error loading progress:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/player/[userId]/progress — Save player progress
export async function POST(request, { params }) {
  try {
    const { userId } = params;
    const body = await request.json();

    const updates = { id: userId };
    if (body.playerLevel !== undefined) updates.playerLevel = body.playerLevel;
    if (body.totalXP !== undefined) updates.totalXP = body.totalXP;
    if (body.currentLevel !== undefined) updates.currentLevel = body.currentLevel;
    if (body.zonesRestored !== undefined) updates.zonesRestored = body.zonesRestored;

    const player = await Player.update(updates);

    return NextResponse.json({ success: true, progress: player });
  } catch (error) {
    console.error('Error saving progress:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
