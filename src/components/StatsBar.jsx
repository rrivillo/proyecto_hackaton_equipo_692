'use client';
import { LEVEL_THRESHOLDS } from '@/lib/constants';
import { xpForNextLevel } from '@/lib/gameUtils';
import styles from './StatsBar.module.css';

export default function StatsBar({ moves, collected, targets, totalXP, playerLevel }) {
  const currentThreshold = LEVEL_THRESHOLDS[playerLevel - 1] || 0;
  const nextThreshold = xpForNextLevel(playerLevel);
  let pct;
  if (nextThreshold === Infinity) pct = 100;
  else {
    const gained = totalXP - currentThreshold;
    const needed = nextThreshold - currentThreshold;
    pct = Math.min(100, Math.max(0, (gained / needed) * 100));
  }
  const xpText = nextThreshold === Infinity ? `${totalXP} XP ★` : `${totalXP} / ${nextThreshold}`;

  return (
    <div className={styles.stats}>
      <div className={`${styles.stat} ${styles.moves}`}>Moves: <span>{moves}</span></div>
      {targets && Object.entries(targets).map(([item, need]) => {
        const got = collected[item] || 0;
        const done = got >= need;
        return (
          <div key={item} className={styles.stat}>
            <span className={styles.targetItem}>
              {item} <strong style={{ color: done ? '#a8e063' : '#ffd966' }}>{got}/{need}</strong>
            </span>
          </div>
        );
      })}
      <div className={styles.xpWrap}>
        <div className={styles.xpLabel}>XP</div>
        <div className={styles.xpBar}>
          <div className={styles.xpFill} style={{ width: pct + '%' }} />
        </div>
        <div className={styles.xpText}>{xpText}</div>
      </div>
    </div>
  );
}
