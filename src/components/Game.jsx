'use client';
import { useReducer, useRef, useEffect, useCallback } from 'react';
import { LEVELS } from '@/lib/constants';
import { GameEngine } from '@/lib/gameEngine';
import Header from './Header';
import StatsBar from './StatsBar';
import GameBoard from './GameBoard';
import GardenSidebar from './GardenSidebar';
import Modal from './Modal';
import styles from './Game.module.css';

const initialState = {
  level: 0,
  moves: 25,
  collected: {},
  targets: LEVELS[0].targets,
  restored: Array(10).fill(false),
  playerLevel: 1,
  totalXP: 0,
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
    default:
      return state;
  }
}

export default function Game() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const engineRef = useRef(null);
  const boardRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (boardRef.current && wrapRef.current && !engineRef.current) {
      engineRef.current = new GameEngine(boardRef.current, wrapRef.current, dispatch);
    }
    return () => {
      if (engineRef.current) engineRef.current.destroy();
    };
  }, []);

  const handleModalAction = useCallback((action) => {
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
      <Header playerLevel={state.playerLevel} level={state.level} />
      <StatsBar
        moves={state.moves}
        collected={state.collected}
        targets={state.targets}
        totalXP={state.totalXP}
        playerLevel={state.playerLevel}
      />
      <main className={styles.main}>
        <div className={styles.boardWrap} ref={wrapRef}>
          <div className={styles.board} ref={boardRef}></div>
        </div>
        <GardenSidebar restored={state.restored} />
      </main>
      <Modal
        type={state.activeModal}
        visible={!!state.activeModal}
        data={state.modalData}
        onAction={handleModalAction}
      />
    </div>
  );
}
