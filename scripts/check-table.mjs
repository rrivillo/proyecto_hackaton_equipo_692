import { DynamoDBClient, DescribeTableCommand } from '@aws-sdk/client-dynamodb';
import { readFileSync } from 'fs';

// Load .env manually
const envContent = readFileSync('.env', 'utf8');
for (const line of envContent.split('\n')) {
  const [key, ...val] = line.trim().split('=');
  if (key && !key.startsWith('#')) process.env[key] = val.join('=');
}

const client = new DynamoDBClient({
  region: process.env.DDBB_ZONE,
  credentials: {
    accessKeyId: process.env.DDBB_ACCESS_KEY_ID,
    secretAccessKey: process.env.DDBB_SECRET_ACCESS_KEY,
  },
});

async function checkTable() {
  try {
    const result = await client.send(new DescribeTableCommand({ TableName: 'game-forest-restorer' }));
    const table = result.Table;
    
    console.log('=== TABLE INFO ===');
    console.log('Name:', table.TableName);
    console.log('Status:', table.TableStatus);
    console.log('');
    
    console.log('=== KEY SCHEMA ===');
    for (const key of table.KeySchema) {
      const attr = table.AttributeDefinitions.find(a => a.AttributeName === key.AttributeName);
      console.log(`  ${key.KeyType}: ${key.AttributeName} (${attr?.AttributeType || '?'})`);
    }
    console.log('');
    
    console.log('=== ATTRIBUTE DEFINITIONS ===');
    for (const attr of table.AttributeDefinitions) {
      console.log(`  ${attr.AttributeName}: ${attr.AttributeType}`);
    }
    console.log('');
    
    if (table.GlobalSecondaryIndexes?.length) {
      console.log('=== GLOBAL SECONDARY INDEXES ===');
      for (const gsi of table.GlobalSecondaryIndexes) {
        console.log(`  GSI: ${gsi.IndexName}`);
        for (const key of gsi.KeySchema) {
          console.log(`    ${key.KeyType}: ${key.AttributeName}`);
        }
      }
    } else {
      console.log('=== NO GLOBAL SECONDARY INDEXES ===');
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

checkTable();
