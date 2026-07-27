#!/usr/bin/env node

/**
 * Database initialization script for Garden Restorer
 * Creates DynamoDB Local table and optionally seeds initial data
 * 
 * Usage: pnpm db:init
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Set environment to development for local DynamoDB
process.env.NODE_ENV = 'development';

async function initDatabase() {
  console.log('🌱 Initializing Garden Restorer Database...\n');

  // Dynamic imports with full paths
  const clientPath = join(__dirname, '../src/lib/db/client.js');
  const schemaPath = join(__dirname, '../src/lib/db/schema.js');

  // Import database modules
  const { initDatabase, startDynamoLocal, getTable } = await import(clientPath);
  const { default: Schema } = await import(schemaPath);

  try {
    console.log('📦 Starting DynamoDB Local...');
    await startDynamoLocal();
    
    console.log('📋 Checking/Creating table...');
    await initDatabase();
    
    const table = getTable();
    
    // Verify table exists
    const exists = await table.exists();
    if (exists) {
      console.log('✅ Table created/verified successfully\n');
    } else {
      throw new Error('Table creation failed');
    }

    // Display schema info
    console.log('📊 Schema Models:');
    Object.keys(Schema.models).forEach(model => {
      console.log(`   - ${model}`);
    });
    
    console.log('\n✨ Database initialization complete!');
    console.log('\nNext steps:');
    console.log('  1. Run "pnpm dev" to start the development server');
    console.log('  2. Open http://localhost:3000 in your browser');
    console.log('  3. The game will automatically initialize the database on first load\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database initialization failed:', error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  }
}

// Run initialization
initDatabase();
