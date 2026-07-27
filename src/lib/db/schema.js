// DynamoDB OneTable Schema for Garden Restorer
export const Schema = {
  format: 'onetable:1.1.0',
  version: '0.0.1',
  indexes: {
    primary: { hash: 'pk', sort: 'sk' },
    gs1: { hash: 'gs1pk', sort: 'gs1sk', project: 'all' },
  },
  models: {
    // User profile
    User: {
      pk: { type: String, value: 'user:${id}' },
      sk: { type: String, value: 'meta:' },
      id: { type: String, required: true },
      name: { type: String, required: true },
      email: { type: String },
      createdAt: { type: Date },
      updatedAt: { type: Date },
    },
    // Player game progress
    GameProgress: {
      pk: { type: String, value: 'user:${userId}' },
      sk: { type: String, value: 'progress:' },
      userId: { type: String, required: true },
      playerLevel: { type: Number, default: 1 },
      totalXP: { type: Number, default: 0 },
      zonesRestored: { type: Array, default: [] },
      currentLevel: { type: Number, default: 0 },
      lastPlayedAt: { type: Date },
      updatedAt: { type: Date },
    },
    // Individual game session
    GameSession: {
      pk: { type: String, value: 'session:${sessionId}' },
      sk: { type: String, value: 'meta:' },
      gs1pk: { type: String, value: 'user:${userId}' },
      gs1sk: { type: String, value: 'session:${startedAt}' },
      sessionId: { type: String, required: true },
      userId: { type: String, required: true },
      startedAt: { type: Date, required: true },
      endedAt: { type: Date },
      score: { type: Number, default: 0 },
      zonesCompleted: { type: Number, default: 0 },
      moves: { type: Number, default: 0 },
    },
    // Leaderboard score
    LeaderboardScore: {
      pk: { type: String, value: 'leaderboard' },
      sk: { type: String, value: 'score:${score}:${userId}' },
      gs1pk: { type: String, value: 'user:${userId}' },
      gs1sk: { type: String, value: 'score:${score}' },
      userId: { type: String, required: true },
      score: { type: Number, required: true },
      playerLevel: { type: Number, required: true },
      playerName: { type: String, required: true },
      zonesCompleted: { type: Number, default: 0 },
      achievedAt: { type: Date, required: true },
    },
  },
};

export default Schema;
