import { NextResponse } from 'next/server';
import { getGameProgress, initGameProgress, savePlayerProgress, generateId } from '@/lib/db';

/**
 * POST /api/player/[id]/progress - Save player progress
 * Body: { totalXP, playerLevel, zonesRestored, currentLevel }
 */
export async function POST(request, { params }) {
  try {
    const userId = params.id;
    const body = await request.json();
    const { totalXP, playerLevel, zonesRestored, currentLevel } = body;

    // Check if progress exists, if not initialize
    let progress = await getGameProgress(userId);
    if (!progress) {
      progress = await initGameProgress(userId);
    }

    // Update progress
    const updated = await savePlayerProgress(userId, {
      totalXP,
      playerLevel,
      zonesRestored,
      currentLevel,
    });

    return NextResponse.json({ 
      success: true, 
      progress: {
        playerLevel: updated.playerLevel,
        totalXP: updated.totalXP,
        zonesRestored: updated.zonesRestored,
        currentLevel: updated.currentLevel,
      }
    });
  } catch (error) {
    console.error('Error saving progress:', error);
    return NextResponse.json(
      { error: 'Failed to save progress' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/player/[id]/progress - Get player progress
 */
export async function GET(request, { params }) {
  try {
    const userId = params.id;

    let progress = await getGameProgress(userId);

    if (!progress) {
      progress = await initGameProgress(userId);
    }

    return NextResponse.json({ 
      success: true, 
      progress: {
        playerLevel: progress.playerLevel || 1,
        totalXP: progress.totalXP || 0,
        zonesRestored: progress.zonesRestored || [],
        currentLevel: progress.currentLevel || 0,
        lastPlayedAt: progress.lastPlayedAt,
      }
    });
  } catch (error) {
    console.error('Error fetching progress:', error);
    return NextResponse.json(
      { error: 'Failed to fetch progress' },
      { status: 500 }
    );
  }
}
