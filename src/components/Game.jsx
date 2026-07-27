'use client';
import { useReducer, useRef, useEffect, useCallback } from 'react';
import { LEVELS } from '@/lib/constants';
import { GameEngine } from '@/lib/gameEngine';
import Header from './Header';
import StatsBar from './StatsBar';
import GameBoard from './GameBoard';
import GardenSidebar from './GardenSidebar';
import TopScores from './TopScores';
import Modal from './Modal';
import styles from './Game.module.css';

const PLAYER_NAME_KEY = 'garden-restorer-player-name';
const PLAYER_ID_KEY = 'garden-restorer-player-id';
const TOP_SCORES_KEY = 'garden-restorer-top-scores';

const normalizeUsername = (value) => value.trim().replace(/\s+/g, ' ').slice(0, 20);

const normalizeScores = (value) => {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry) => entry && typeof entry.name === 'string' && Number.isFinite(entry.score))
    .map((entry) => ({
      id: entry.id || `${entry.name}-${entry.score}`,
      name: normalizeUsername(entry.name),
      score: Math.max(0, Math.floor(entry.score)),
      level: Math.max(1, Math.floor(entry.level) || 1),
    }))
    .filter((entry) => entry.name.length >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
};

const initialState = {
  level: 0,
  moves: 25,
  collected: {},
  targets: LEVELS[0].targets,
  restored: Array(10).fill(false),
  playerLevel: 1,
  totalXP: 0,
  playerName: '',
  playerId: null,
  sessionId: null,
  scores: [],
  activeModal: 'start',
  modalData: {},
  isOffline: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SYNC':
      return { ...state, level: action.level, moves: action.moves,
        collected: action.collected, targets: action.targets,
        totalXP: action.totalXP, playerLevel: action.playerLevel,
        restored: action.restored };
    case 'UPDATE_ZONES':
      return { ...state, restored: action.restored };
    case 'SHOW_MODAL':
      return { ...state, activeModal: action.modal, modalData: action.data || {} };
    case 'HIDE_MODAL':
      return { ...state, activeModal: null, modalData: {} };
    case 'LEVEL_UP':
      return { ...state, playerLevel: action.playerLevel };
    case 'SET_PLAYER_NAME':
      return { ...state, playerName: action.playerName };
    case 'SET_PLAYER_ID':
      return { ...state, playerId: action.playerId };
    case 'SET_SESSION_ID':
      return { ...state, sessionId: action.sessionId };
    case 'SET_SCORES':
      return { ...state, scores: action.scores };
    case 'SET_OFFLINE':
      return { ...state, isOffline: action.isOffline };
    case 'LOAD_PROGRESS':
      return { 
        ...state, 
        playerLevel: action.playerLevel,
        totalXP: action.totalXP,
        restored: action.restored,
        level: action.currentLevel,
      };
    default:
      return state;
  }
}

// API helpers
async function apiCall(endpoint, options = {}) {
  try {
    const res = await fetch(endpoint, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error(`API call failed: ${endpoint}`, error);
    return null;
  }
}

export default function Game() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const engineRef = useRef(null);
  const boardRef = useRef(null);
  const wrapRef = useRef(null);
  const scoreSavedRef = useRef(false);
  const progressSyncRef = useRef(false);

  // Initialize database on mount
  useEffect(() => {
    async function initDB() {
      if (process.env.NODE_ENV === 'production') return;
      await apiCall('/api/db/init', { method: 'POST' });
    }
    initDB();
  }, []);

  // Load data from localStorage and backend on mount
  useEffect(() => {
    async function loadInitialData() {
      // Load from localStorage first for quick startup
      try {
        const savedName = normalizeUsername(localStorage.getItem(PLAYER_NAME_KEY) || '');
        const savedId = localStorage.getItem(PLAYER_ID_KEY);
        const savedScores = normalizeScores(JSON.parse(localStorage.getItem(TOP_SCORES_KEY) || '[]'));
        
        if (savedName) dispatch({ type: 'SET_PLAYER_NAME', playerName: savedName });
        if (savedId) dispatch({ type: 'SET_PLAYER_ID', playerId: savedId });
        dispatch({ type: 'SET_SCORES', scores: savedScores });

        // Load player progress from backend if ID exists
        if (savedId) {
          const progressData = await apiCall(`/api/player/${savedId}/progress`);
          if (progressData?.success) {
            const { playerLevel, totalXP, zonesRestored, currentLevel } = progressData.progress;
            dispatch({ 
              type: 'LOAD_PROGRESS', 
              playerLevel, 
              totalXP, 
              restored: zonesRestored,
              currentLevel,
            });
          }
        }

        // Load leaderboard from backend
        const leaderboardData = await apiCall('/api/leaderboard?limit=10');
        if (leaderboardData?.success) {
          dispatch({ type: 'SET_SCORES', scores: leaderboardData.leaderboard });
        }
      } catch {
        dispatch({ type: 'SET_SCORES', scores: [] });
        dispatch({ type: 'SET_OFFLINE', isOffline: true });
      }
    }
    loadInitialData();
  }, []);

  useEffect(() => {
    if (boardRef.current && wrapRef.current && !engineRef.current) {
      engineRef.current = new GameEngine(boardRef.current, wrapRef.current, dispatch);
    }
    return () => {
      if (engineRef.current) engineRef.current.destroy();
    };
  }, []);

  // Sync progress to backend periodically
  useEffect(() => {
    if (!state.playerId || state.isOffline) return;

    const syncInterval = setInterval(async () => {
      if (!progressSyncRef.current && state.totalXP > 0) {
        progressSyncRef.current = true;
        try {
          await apiCall(`/api/player/${state.playerId}/progress`, {
            method: 'POST',
            body: JSON.stringify({
              totalXP: state.totalXP,
              playerLevel: state.playerLevel,
              zonesRestored: state.restored.map((r, i) => r ? i : -1).filter(i => i >= 0),
              currentLevel: state.level,
            }),
          });
        } finally {
          progressSyncRef.current = false;
        }
      }
    }, 10000); // Sync every 10 seconds

    return () => clearInterval(syncInterval);
  }, [state.playerId, state.totalXP, state.playerLevel, state.restored, state.level, state.isOffline]);

  // Handle victory - submit score to backend
  useEffect(() => {
    async function handleVictory() {
      if (state.activeModal !== 'victory') {
        scoreSavedRef.current = false;
        return;
      }
      if (scoreSavedRef.current || !state.playerName) return;

      scoreSavedRef.current = true;

      // Save to localStorage as backup
      const score = {
        id: `${Date.now()}-${state.playerName}`,
        name: state.playerName,
        score: state.totalXP,
        level: state.playerLevel,
      };
      const nextScores = normalizeScores([...state.scores, score]);
      localStorage.setItem(TOP_SCORES_KEY, JSON.stringify(nextScores));

      // Submit to backend if online
      if (state.playerId && !state.isOffline) {
        const zonesCompleted = state.restored.filter(Boolean).length;
        await apiCall('/api/leaderboard', {
          method: 'POST',
          body: JSON.stringify({
            userId: state.playerId,
            playerName: state.playerName,
            score: state.totalXP,
            playerLevel: state.playerLevel,
            zonesCompleted,
          }),
        });

        // End game session
        if (state.sessionId) {
          await apiCall(`/api/session/${state.sessionId}`, {
            method: 'PATCH',
            body: JSON.stringify({
              end: true,
              score: state.totalXP,
              zonesCompleted,
              moves: state.moves,
            }),
          });
        }

        // Reload leaderboard
        const leaderboardData = await apiCall('/api/leaderboard?limit=10');
        if (leaderboardData?.success) {
          dispatch({ type: 'SET_SCORES', scores: leaderboardData.leaderboard });
        }
      } else {
        dispatch({ type: 'SET_SCORES', scores: nextScores });
      }
    }
    handleVictory();
  }, [state.activeModal, state.playerLevel, state.playerName, state.scores, state.totalXP, state.playerId, state.sessionId, state.isOffline, state.restored, state.moves]);

  const handleModalAction = useCallback(async (action, value) => {
    if (action === 'start') {
      const playerName = normalizeUsername(value || '');
      if (playerName.length < 2) return;

      // Save to localStorage
      localStorage.setItem(PLAYER_NAME_KEY, playerName);
      dispatch({ type: 'SET_PLAYER_NAME', playerName });

      // Create player in backend if not exists
      let playerId = state.playerId || localStorage.getItem(PLAYER_ID_KEY);
      
      if (!playerId && !state.isOffline) {
        const playerData = await apiCall('/api/player', {
          method: 'POST',
          body: JSON.stringify({ name: playerName }),
        });
        
        if (playerData?.success) {
          playerId = playerData.user.id;
          localStorage.setItem(PLAYER_ID_KEY, playerId);
          dispatch({ type: 'SET_PLAYER_ID', playerId });

          // Create game session
          const sessionData = await apiCall('/api/session', {
            method: 'POST',
            body: JSON.stringify({ userId: playerId }),
          });
          
          if (sessionData?.success) {
            dispatch({ type: 'SET_SESSION_ID', sessionId: sessionData.session.id });
          }
        }
      } else if (playerId && !state.sessionId && !state.isOffline) {
        // Create new session for returning player
        const sessionData = await apiCall('/api/session', {
          method: 'POST',
          body: JSON.stringify({ userId: playerId }),
        });
        
        if (sessionData?.success) {
          dispatch({ type: 'SET_SESSION_ID', sessionId: sessionData.session.id });
        }
      }
    }

    dispatch({ type: 'HIDE_MODAL' });
    const engine = engineRef.current;
    if (!engine) return;
    switch (action) {
      case 'start': engine.startLevel(0); break;
      case 'obstacleContinue': engine.beginCurrentLevel(); break;
      case 'nextLevel': engine.nextLevel(); break;
      case 'retry': engine.retry(); break;
      case 'restart': engine.restart(); break;
    }
  }, [state.playerId, state.sessionId, state.isOffline]);

  return (
    <div className={styles.app}>
      <Header playerName={state.playerName} playerLevel={state.playerLevel} level={state.level} />
      <StatsBar
        moves={state.moves}
        collected={state.collected}
        targets={state.targets}
        totalXP={state.totalXP}
        playerLevel={state.playerLevel}
      />
      <main className={styles.main}>
        <GardenSidebar restored={state.restored} />
        <div className={styles.boardWrap} ref={wrapRef}>
          <div className={styles.board} ref={boardRef}></div>
        </div>
        <TopScores scores={state.scores} />
      </main>
      <Modal
        type={state.activeModal}
        visible={!!state.activeModal}
        data={state.modalData}
        initialName={state.playerName}
        playerName={state.playerName}
        onAction={handleModalAction}
      />
    </div>
  );
}
