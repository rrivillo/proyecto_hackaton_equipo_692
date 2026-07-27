import { NextResponse } from 'next/server';
import { initDatabase, startDynamoLocal, stopDynamoLocal } from '@/lib/db';

/**
 * POST /api/db/init - Initialize database (development only)
 */
export async function POST(request) {
  try {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: 'Not available in production' },
        { status: 403 }
      );
    }

    await initDatabase();

    return NextResponse.json({ 
      success: true, 
      message: 'Database initialized' 
    });
  } catch (error) {
    console.error('Error initializing database:', error);
    return NextResponse.json(
      { error: 'Failed to initialize database' },
      { status: 500 }
    );
  }
}
