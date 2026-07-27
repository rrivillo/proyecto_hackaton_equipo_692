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
  scores: [],
  activeModal: 'start',
  modalData: {},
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
    case 'SET_SCORES':
      return { ...state, scores: action.scores };
    default:
      return state;
  }
}

export default function Game() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const engineRef = useRef(null);
  const boardRef = useRef(null);
  const wrapRef = useRef(null);
  const scoreSavedRef = useRef(false);

  useEffect(() => {
    try {
      const savedName = normalizeUsername(localStorage.getItem(PLAYER_NAME_KEY) || '');
      const savedScores = normalizeScores(JSON.parse(localStorage.getItem(TOP_SCORES_KEY) || '[]'));
      if (savedName) dispatch({ type: 'SET_PLAYER_NAME', playerName: savedName });
      dispatch({ type: 'SET_SCORES', scores: savedScores });
    } catch {
      dispatch({ type: 'SET_SCORES', scores: [] });
    }
  }, []);

  useEffect(() => {
    if (boardRef.current && wrapRef.current && !engineRef.current) {
      engineRef.current = new GameEngine(boardRef.current, wrapRef.current, dispatch);
    }
    return () => {
      if (engineRef.current) engineRef.current.destroy();
    };
  }, []);

  useEffect(() => {
    if (state.activeModal !== 'victory') {
      scoreSavedRef.current = false;
      return;
    }
    if (scoreSavedRef.current || !state.playerName) return;

    scoreSavedRef.current = true;
    const score = {
      id: `${Date.now()}-${state.playerName}`,
      name: state.playerName,
      score: state.totalXP,
      level: state.playerLevel,
    };
    const nextScores = normalizeScores([...state.scores, score]);
    localStorage.setItem(TOP_SCORES_KEY, JSON.stringify(nextScores));
    dispatch({ type: 'SET_SCORES', scores: nextScores });
  }, [state.activeModal, state.playerLevel, state.playerName, state.scores, state.totalXP]);

  const handleModalAction = useCallback((action, value) => {
    if (action === 'start') {
      const playerName = normalizeUsername(value || '');
      if (playerName.length < 2) return;
      localStorage.setItem(PLAYER_NAME_KEY, playerName);
      dispatch({ type: 'SET_PLAYER_NAME', playerName });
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
  }, []);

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
