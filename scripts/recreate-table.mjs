import { DynamoDBClient, DeleteTableCommand, CreateTableCommand, DescribeTableCommand } from '@aws-sdk/client-dynamodb';
import { readFileSync } from 'fs';

// Load .env manually
const envContent = readFileSync('.env', 'utf8');
for (const line of envContent.split('\n')) {
  const [key, ...val] = line.trim().split('=');
  if (key && !key.startsWith('#')) process.env[key] = val.join('=');
}

const TABLE_NAME = 'game-forest-restorer';

const client = new DynamoDBClient({
  region: process.env.DDBB_ZONE,
  credentials: {
    accessKeyId: process.env.DDBB_ACCESS_KEY_ID,
    secretAccessKey: process.env.DDBB_SECRET_ACCESS_KEY,
  },
});

async function waitForDeletion() {
  console.log('Waiting for table deletion...');
  while (true) {
    try {
      await client.send(new DescribeTableCommand({ TableName: TABLE_NAME }));
      await new Promise(r => setTimeout(r, 2000));
    } catch (err) {
      if (err.name === 'ResourceNotFoundException') return;
      throw err;
    }
  }
}

async function waitForActive() {
  console.log('Waiting for table to become ACTIVE...');
  while (true) {
    const res = await client.send(new DescribeTableCommand({ TableName: TABLE_NAME }));
    if (res.Table.TableStatus === 'ACTIVE') return;
    await new Promise(r => setTimeout(r, 2000));
  }
}

async function main() {
  // Step 1: Delete existing table
  console.log(`Deleting table "${TABLE_NAME}"...`);
  try {
    await client.send(new DeleteTableCommand({ TableName: TABLE_NAME }));
    await waitForDeletion();
    console.log('Table deleted.');
  } catch (err) {
    if (err.name === 'ResourceNotFoundException') {
      console.log('Table does not exist, skipping delete.');
    } else {
      throw err;
    }
  }

  // Step 2: Create table with correct schema
  console.log(`Creating table "${TABLE_NAME}"...`);
  await client.send(new CreateTableCommand({
    TableName: TABLE_NAME,
    KeySchema: [
      { AttributeName: 'pk', KeyType: 'HASH' },
      { AttributeName: 'sk', KeyType: 'RANGE' },
    ],
    AttributeDefinitions: [
      { AttributeName: 'pk', AttributeType: 'S' },
      { AttributeName: 'sk', AttributeType: 'S' },
      { AttributeName: 'gs1pk', AttributeType: 'S' },
      { AttributeName: 'gs1sk', AttributeType: 'S' },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'gs1',
        KeySchema: [
          { AttributeName: 'gs1pk', KeyType: 'HASH' },
          { AttributeName: 'gs1sk', KeyType: 'RANGE' },
        ],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
    BillingMode: 'PAY_PER_REQUEST',
  }));

  await waitForActive();
  console.log('');
  console.log('Table created successfully!');
  console.log('  PK: pk (String)');
  console.log('  SK: sk (String)');
  console.log('  GSI gs1: gs1pk (String) + gs1sk (String)');
  console.log('  Billing: PAY_PER_REQUEST (on-demand)');
}

main().catch(err => {
  console.error('FAILED:', err.message);
  process.exit(1);
});
