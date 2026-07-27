import { NextResponse } from 'next/server';
import { Player } from '@/lib/db';

// POST /api/player — Create a new player
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const name = (body.name || 'Restorer').trim().slice(0, 20);

    const player = await Player.create({ name });

    return NextResponse.json({
      success: true,
      user: { id: player.id, name: player.name },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating player:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
