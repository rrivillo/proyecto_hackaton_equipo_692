import { getModels, initDatabase } from './client';

/**
 * Ensure database is initialized before operations
 */
async function ensureInit() {
  await initDatabase();
  return getModels();
}

// ============================================================================
// USER OPERATIONS
// ============================================================================

/**
 * Create a new user
 */
export async function createUser(id, name, email = null) {
  const { User } = await ensureInit();
  const now = new Date();

  try {
    const user = await User.create({
      id,
      name,
      email,
      createdAt: now,
      updatedAt: now,
    });
    return user;
  } catch (error) {
    if (error.code === 'ConditionalCheckFailedException') {
      // User already exists, fetch and return
      return await getUser(id);
    }
    throw error;
  }
}

/**
 * Get user by ID
 */
export async function getUser(id) {
  const { User } = await ensureInit();
  try {
    return await User.get({ pk: `user:${id}`, sk: 'meta:' });
  } catch (error) {
    if (error.code === 'ResourceNotFoundException') return null;
    throw error;
  }
}

/**
 * Update user profile
 */
export async function updateUser(id, updates) {
  const { User } = await ensureInit();
  return await User.update(
    { pk: `user:${id}`, sk: 'meta:', ...updates, updatedAt: new Date() }
  );
}

// ============================================================================
// GAME PROGRESS OPERATIONS
// ============================================================================

/**
 * Get player's game progress
 */
export async function getGameProgress(userId) {
  const { GameProgress } = await ensureInit();
  try {
    return await GameProgress.get({ pk: `user:${userId}`, sk: 'progress:' });
  } catch (error) {
    if (error.code === 'ResourceNotFoundException') return null;
    throw error;
  }
}

/**
 * Initialize game progress for a new player
 */
export async function initGameProgress(userId) {
  const { GameProgress } = await ensureInit();
  const now = new Date();

  try {
    return await GameProgress.create({
      userId,
      playerLevel: 1,
      totalXP: 0,
      zonesRestored: [],
      currentLevel: 0,
      lastPlayedAt: now,
      updatedAt: now,
    });
  } catch (error) {
    if (error.code === 'ConditionalCheckFailedException') {
      return await getGameProgress(userId);
    }
    throw error;
  }
}

/**
 * Update player's game progress
 */
export async function updateGameProgress(userId, updates) {
  const { GameProgress } = await ensureInit();
  const now = new Date();

  return await GameProgress.update({
    pk: `user:${userId}`,
    sk: 'progress:',
    ...updates,
    lastPlayedAt: now,
    updatedAt: now,
  });
}

/**
 * Save XP and level progress
 */
export async function savePlayerProgress(userId, { totalXP, playerLevel, zonesRestored, currentLevel }) {
  return await updateGameProgress(userId, {
    totalXP,
    playerLevel,
    zonesRestored: zonesRestored || [],
    currentLevel,
  });
}

// ============================================================================
// GAME SESSION OPERATIONS
// ============================================================================

/**
 * Create a new game session
 */
export async function createGameSession(sessionId, userId) {
  const { GameSession } = await ensureInit();
  const now = new Date();

  return await GameSession.create({
    sessionId,
    userId,
    startedAt: now,
    score: 0,
    zonesCompleted: 0,
    moves: 0,
  });
}

/**
 * Update game session
 */
export async function updateGameSession(sessionId, updates) {
  const { GameSession } = await ensureInit();
  return await GameSession.update({
    pk: `session:${sessionId}`,
    sk: 'meta:',
    ...updates,
  });
}

/**
 * End a game session
 */
export async function endGameSession(sessionId, { score, zonesCompleted, moves }) {
  return await updateGameSession(sessionId, {
    endedAt: new Date(),
    score,
    zonesCompleted,
    moves,
  });
}

/**
 * Get game sessions for a user
 */
export async function getUserSessions(userId, limit = 10) {
  const { GameSession } = await ensureInit();
  const sessions = await GameSession.find(
    { gs1pk: `user:${userId}` },
    { limit, reverse: true }
  );
  return sessions;
}

// ============================================================================
// LEADERBOARD OPERATIONS
// ============================================================================

/**
 * Submit a score to the leaderboard
 */
export async function submitScore(userId, playerName, score, playerLevel, zonesCompleted = 0) {
  const { LeaderboardScore } = await ensureInit();
  const now = new Date();

  return await LeaderboardScore.create({
    userId,
    score,
    playerLevel,
    playerName,
    zonesCompleted,
    achievedAt: now,
  });
}

/**
 * Get top scores from the leaderboard
 */
export async function getLeaderboard(limit = 10) {
  const { LeaderboardScore } = await ensureInit();

  const scores = await LeaderboardScore.find(
    { pk: 'leaderboard' },
    { limit, reverse: true }
  );

  return scores.map(s => ({
    id: s.userId,
    name: s.playerName,
    score: s.score,
    level: s.playerLevel,
    zones: s.zonesCompleted,
    achievedAt: s.achievedAt,
  }));
}

/**
 * Get user's best scores
 */
export async function getUserBestScores(userId, limit = 5) {
  const { LeaderboardScore } = await ensureInit();

  const scores = await LeaderboardScore.find(
    { gs1pk: `user:${userId}` },
    { limit, reverse: true }
  );

  return scores.map(s => ({
    score: s.score,
    playerLevel: s.playerLevel,
    achievedAt: s.achievedAt,
  }));
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generate a unique ID
 */
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Clear all data from the database (useful for testing)
 */
export async function clearDatabase() {
  const tbl = await initDatabase();
  await tbl.deleteTable();
  isInitialized = false;
}
