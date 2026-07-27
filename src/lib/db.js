import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { Table } from 'dynamodb-onetable';

const client = new DynamoDBClient({
  region: process.env.DDBB_ZONE,
  credentials: {
    accessKeyId: process.env.DDBB_ACCESS_KEY_ID,
    secretAccessKey: process.env.DDBB_SECRET_ACCESS_KEY,
  },
});

const { Dynamo } = require('dynamodb-onetable/Dynamo');
const dynamoClient = new Dynamo({ client });

const schema = {
  format: 'onetable:1.1.0',
  version: '0.0.1',
  indexes: {
    primary: { hash: 'pk', sort: 'sk' },
    gs1: { hash: 'gs1pk', sort: 'gs1sk', project: 'all' },
  },
  models: {
    Player: {
      pk: { type: String, value: 'PLAYER#${id}' },
      sk: { type: String, value: 'PROFILE' },
      id: { type: String, generate: 'ulid' },
      name: { type: String, required: true },
      playerLevel: { type: Number, default: 1 },
      totalXP: { type: Number, default: 0 },
      currentLevel: { type: Number, default: 0 },
      zonesRestored: { type: Object },
      gs1pk: { type: String, value: 'PLAYERS' },
      gs1sk: { type: String, value: 'PLAYER#${id}' },
    },
    Session: {
      pk: { type: String, value: 'PLAYER#${userId}' },
      sk: { type: String, value: 'SESSION#${id}' },
      id: { type: String, generate: 'ulid' },
      userId: { type: String, required: true },
      startedAt: { type: String },
      endedAt: { type: String },
      score: { type: Number, default: 0 },
      zonesCompleted: { type: Number, default: 0 },
      moves: { type: Number, default: 0 },
    },
    Leaderboard: {
      pk: { type: String, value: 'LEADERBOARD' },
      sk: { type: String, value: 'SCORE#${score}#${id}' },
      id: { type: String, generate: 'ulid' },
      userId: { type: String, required: true },
      playerName: { type: String, required: true },
      score: { type: Number, required: true },
      playerLevel: { type: Number, default: 1 },
      zonesCompleted: { type: Number, default: 0 },
      gs1pk: { type: String, value: 'LEADERBOARD' },
      gs1sk: { type: String, value: '${score}' },
    },
  },
};

const table = new Table({
  client: dynamoClient,
  name: 'game-forest-restorer',
  schema,
  timestamps: true,
  partial: true,
});

export const Player = table.getModel('Player');
export const Session = table.getModel('Session');
export const Leaderboard = table.getModel('Leaderboard');
export { table };
