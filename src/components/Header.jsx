'use client';
import { useEffect, useState } from 'react';
import { isMuted, toggleMute } from '@/lib/sfx';
import styles from './Header.module.css';

export default function Header({ playerName, playerLevel, level }) {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(isMuted());
  }, []);

  const handleMuteClick = () => {
    setMuted(toggleMute());
  };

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
        <button
          type="button"
          className={styles.muteBtn}
          onClick={handleMuteClick}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          aria-pressed={muted}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>
    </header>
  );
}
