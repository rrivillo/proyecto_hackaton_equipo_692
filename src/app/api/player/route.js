import { NextResponse } from 'next/server';
import { createUser, getUser, generateId } from '@/lib/db';

/**
 * POST /api/player - Create or get player
 * Body: { name: string, email?: string }
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email } = body;

    if (!name || name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Name must be at least 2 characters' },
        { status: 400 }
      );
    }

    // Generate ID from name + timestamp
    const id = generateId();
    
    const user = await createUser(id, name.trim(), email);

    return NextResponse.json({ 
      success: true, 
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      }
    });
  } catch (error) {
    console.error('Error creating player:', error);
    return NextResponse.json(
      { error: 'Failed to create player' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/player?[id=xxx] - Get player by ID
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Player ID required' },
        { status: 400 }
      );
    }

    const user = await getUser(id);

    if (!user) {
      return NextResponse.json(
        { error: 'Player not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      }
    });
  } catch (error) {
    console.error('Error fetching player:', error);
    return NextResponse.json(
      { error: 'Failed to fetch player' },
      { status: 500 }
    );
  }
}
