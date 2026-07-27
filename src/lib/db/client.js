import DynamoDB from 'dynamodb-local';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { Table } from 'dynamodb-onetable';
import Schema from './schema.js';

const DYNAMO_PORT = parseInt(process.env.DYNAMODB_PORT || '8000');
const DYNAMO_TABLE = process.env.DYNAMODB_TABLE || 'garden-restorer';

let dynamoProcess = null;
let table = null;
let isInitialized = false;

/**
 * Wait for DynamoDB Local to be ready
 */
async function waitForDynamo(port, maxAttempts = 30) {
  if (process.env.NODE_ENV === 'production') return true;

  const { default: fetch } = await import('node-fetch');
  const url = `http://localhost:${port}`;
  
  for (let i = 0; i < maxAttempts; i++) {
    try {
      await fetch(url);
      return true;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  throw new Error(`DynamoDB Local not ready after ${maxAttempts} attempts`);
}

/**
 * Start DynamoDB Local for development
 */
export async function startDynamoLocal() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('DynamoDB Local cannot be used in production');
  }

  if (dynamoProcess) return dynamoProcess;

  try {
    dynamoProcess = await DynamoDB.launch(DYNAMO_PORT, null, [], true, false);
    console.log(`DynamoDB Local started on port ${DYNAMO_PORT}`);
    
    // Wait for DynamoDB to be ready
    await waitForDynamo(DYNAMO_PORT);
    console.log('DynamoDB Local is ready');
    
    return dynamoProcess;
  } catch (error) {
    console.error('Failed to start DynamoDB Local:', error);
    throw error;
  }
}

/**
 * Stop DynamoDB Local
 */
export async function stopDynamoLocal() {
  if (dynamoProcess) {
    await DynamoDB.stop(DYNAMO_PORT);
    dynamoProcess = null;
    console.log('DynamoDB Local stopped');
  }
}

/**
 * Get or create the OneTable instance
 */
export function getTable() {
  if (table) return table;

  const isLocal = process.env.NODE_ENV !== 'production';
  const endpoint = isLocal && process.env.DYNAMODB_PORT ? `http://localhost:${process.env.DYNAMODB_PORT}` : undefined;

  const client = new DynamoDBClient({
    region: process.env.AWS_REGION || 'us-east-1',
    endpoint,
    credentials: isLocal && process.env.DYNAMODB_PORT
      ? { accessKeyId: 'local', secretAccessKey: 'local' }
      : {
          accessKeyId: process.env.DDBB_ACCESS_KEY_ID,
          secretAccessKey: process.env.DDBB_SECRET_ACCESS_KEY,
        },
  });

  const docClient = DynamoDBDocumentClient.from(client);

  table = new Table({
    client: docClient,
    name: DYNAMO_TABLE,
    schema: Schema,
    logger: isLocal ? (level, message, data) => console.log(`[${level}] ${message}`, data || '') : false,
  });

  return table;
}

/**
 * Initialize the database - create tables if needed
 */
export async function initDatabase() {
  if (isInitialized) return;

  const isLocal = process.env.NODE_ENV !== 'production';
  const tbl = getTable();

  try {
    if (isLocal) {
      await startDynamoLocal();
    }

    // Check if table exists
    const exists = await tbl.exists();
    if (!exists) {
      console.log(`Creating table: ${DYNAMO_TABLE}`);
      await tbl.createTable({
        provisionedThroughput: {
          ReadCapacityUnits: 5,
          WriteCapacityUnits: 5,
        },
      });
      console.log(`Table ${DYNAMO_TABLE} created successfully`);
    } else {
      console.log(`Table ${DYNAMO_TABLE} already exists`);
    }

    isInitialized = true;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Get model instances from the table
 */
export function getModels() {
  const tbl = getTable();
  return {
    User: tbl.getModel('User'),
    GameProgress: tbl.getModel('GameProgress'),
    GameSession: tbl.getModel('GameSession'),
    LeaderboardScore: tbl.getModel('LeaderboardScore'),
  };
}

export default getTable;
