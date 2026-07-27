#!/usr/bin/env node

/**
 * Database cleanup script for Garden Restorer
 * Drops the DynamoDB Local table (useful for testing/reset)
 * 
 * Usage: pnpm db:clear
 */

const path = require('path');

// Set environment to development for local DynamoDB
process.env.NODE_ENV = 'development';

async function clearDatabase() {
  console.log('🗑️  Clearing Garden Restorer Database...\n');

  try {
    const { initDatabase, getTable } = await import('../src/lib/db/client.js');
    
    // Initialize to get the table
    await initDatabase();
    const table = getTable();
    
    // Check if table exists
    const exists = await table.exists();
    
    if (!exists) {
      console.log('ℹ️  Table does not exist. Nothing to clear.\n');
      process.exit(0);
    }
    
    // Delete the table
    console.log('📋 Dropping table...');
    await table.deleteTable();
    
    console.log('✅ Table deleted successfully\n');
    console.log('Run "pnpm db:init" to recreate the table.\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database cleanup failed:', error.message);
    console.error('\nFull error:', error);
    process.exit(1);
  }
}

// Run cleanup
clearDatabase();
