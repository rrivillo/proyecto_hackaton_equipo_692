import { NextResponse } from 'next/server';
import { Player } from '@/lib/db';

// GET /api/player/[userId] — Get player profile
export async function GET(request, { params }) {
  try {
    const { userId } = params;
    const player = await Player.get({ id: userId });

    if (!player) {
      return NextResponse.json({ success: false, error: 'Player not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, player });
  } catch (error) {
    console.error('Error loading player:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
