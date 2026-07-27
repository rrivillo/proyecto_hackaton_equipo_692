'use client';
import { useEffect, useState } from 'react';
import { ZONES } from '@/lib/constants';
import styles from './Modal.module.css';

function GardenPreview({ restored }) {
  const bgs = {
    z1: 'linear-gradient(135deg,#6b8e3d,#3e5a1f)', z2: 'linear-gradient(135deg,#a0522d,#5a2d12)',
    z3: 'linear-gradient(135deg,#e88ab3,#a04070)', z4: 'linear-gradient(135deg,#c9a24a,#7a5a1c)',
    z5: 'linear-gradient(135deg,#7ec8e3,#2f6a9c)', z6: 'linear-gradient(135deg,#6b7b4f,#3d4a2e)',
    z7: 'linear-gradient(135deg,#d4a017,#8b6914)', z8: 'linear-gradient(135deg,#6a4c93,#3a2d5c)',
    z9: 'linear-gradient(135deg,#e8833a,#b35a20)', z10: 'linear-gradient(135deg,#c94080,#7a2050)',
  };
  return (
    <div className={styles.gardenPreview}>
      {ZONES.map((z, i) => (
        <div key={z.cls} className={`${styles.previewZone} ${restored[i] ? styles.done : ''}`}
          style={{ background: bgs[z.cls] }}>{z.icon}</div>
      ))}
    </div>
  );
}

export default function Modal({ type, visible, data, initialName, playerName, onAction }) {
  const [username, setUsername] = useState(initialName || '');
  const normalizedUsername = username.trim().replace(/\s+/g, ' ');
  const canStart = normalizedUsername.length >= 2;

  useEffect(() => {
    if (type === 'start') setUsername(initialName || '');
  }, [initialName, type]);

  const handleStart = (event) => {
    event.preventDefault();
    if (canStart) onAction('start', normalizedUsername);
  };

  if (!visible) return null;

  if (type === 'start') return (
    <div className={styles.backdrop}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="start-title">
        <h2 id="start-title">The Blighted Garden</h2>
        <div className={styles.lore}>
          Long ago, a vibrant garden flourished beneath the Ancient Tree. But a creeping blight has drained its color and life. Only a Restorer — wielding the magic of matching essences — can awaken the ten sleeping zones and bring the garden back to bloom.
        </div>
        <p>Swap adjacent items to match three or more in a line. Earn XP from every match to grow stronger as a Restorer. Complete each level&#39;s collection targets before your moves run out to restore a zone of the garden.</p>
        <form className={styles.playerForm} onSubmit={handleStart}>
          <label htmlFor="username">Choose your Restorer name</label>
          <input
            id="username"
            className={styles.usernameInput}
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            minLength="2"
            maxLength="20"
            autoComplete="username"
            autoFocus
            required
            aria-describedby="username-help"
            placeholder="e.g. Mosskeeper"
          />
          <span id="username-help" className={styles.inputHelp}>2–20 characters</span>
          <button className={styles.btn} type="submit" disabled={!canStart}>Begin Restoration</button>
        </form>
      </div>
    </div>
  );

  if (type === 'obstacle') {
    const { cfg, intro } = data;
    return (
      <div className={styles.backdrop}>
        <div className={`${styles.modal} ${styles.obstacleIntro}`}>
          <h2>{intro.title}</h2>
          <p className={styles.lore}>{intro.lore}</p>
          <div className={styles.obstaclePreview}>
            {cfg.vines > 0 && (
              <div className={`${styles.obstacleCard} ${styles.vineCard}`}>
                <div className={styles.obsIcon}>🌿</div>
                <div className={styles.obsName}>Thorny Vines</div>
                <div className={styles.obsCount}>× {cfg.vines}</div>
              </div>
            )}
            {cfg.stones > 0 && (
              <div className={`${styles.obstacleCard} ${styles.stoneCard}`}>
                <div className={styles.obsIcon}>🪨</div>
                <div className={styles.obsName}>Blight Stones</div>
                <div className={styles.obsCount}>× {cfg.stones}{cfg.stoneHP > 1 ? ` (${cfg.stoneHP} hits)` : ''}</div>
              </div>
            )}
          </div>
          <div className={styles.warning}>⚠ {intro.warning}</div>
          <button className={styles.btn} onClick={() => onAction('obstacleContinue')}>Face the Challenge</button>
        </div>
      </div>
    );
  }

  if (type === 'levelComplete') {
    const { zone, restored } = data;
    return (
      <div className={styles.backdrop}>
        <div className={styles.modal}>
          <h2>{zone.name} Restored!</h2>
          <p>{zone.desc}. The garden remembers its color.</p>
          <GardenPreview restored={restored} />
          <button className={styles.btn} onClick={() => onAction('nextLevel')}>Next Level</button>
        </div>
      </div>
    );
  }

  if (type === 'lose') return (
    <div className={styles.backdrop}>
      <div className={`${styles.modal} ${styles.lose}`}>
        <h2>The Blight Prevails</h2>
        <p>You ran out of moves before completing the collection. The garden waits for your return.</p>
        <button className={`${styles.btn} ${styles.secondary}`} onClick={() => onAction('retry')}>Try Again</button>
      </div>
    </div>
  );

  if (type === 'victory') {
    const { restored } = data;
    return (
      <div className={styles.backdrop}>
        <div className={styles.modal}>
          <h2>🌸 The Garden Lives Again 🌸</h2>
          <p>All ten zones have been restored. Blossoms unfurl, crystals gleam, and the Ancient Tree sings once more. {playerName || 'You'} are the true Restorer.</p>
          <GardenPreview restored={restored} />
          <button className={styles.btn} onClick={() => onAction('restart')}>Begin Anew</button>
        </div>
      </div>
    );
  }

  return null;
}
