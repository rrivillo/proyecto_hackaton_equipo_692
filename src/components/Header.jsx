'use client';
import styles from './Header.module.css';

export default function Header({ playerName, playerLevel, level }) {
  return (
    <header className={styles.header}>
      <h1>🌿 Garden Restorer</h1>
      <div className={styles.headerRight}>
        {playerName && <span className={styles.playerName}>🌱 {playerName}</span>}
        <div className={styles.playerBadge}>
          <span className={styles.lvlStar}>⭐</span>
          <span>Lv {playerLevel}</span>
        </div>
        <div className={styles.levelTag}>Level {level + 1}</div>
      </div>
    </header>
  );
}
