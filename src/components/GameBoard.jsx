'use client';
import { forwardRef } from 'react';
import styles from './GameBoard.module.css';

const GameBoard = forwardRef(function GameBoard(props, ref) {
  return (
    <div className={styles.boardWrap} ref={ref.wrapRef}>
      <div className={styles.board} ref={ref.boardRef}></div>
    </div>
  );
});

export default GameBoard;
