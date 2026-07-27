'use client';
import styles from './TopScores.module.css';

const PLACEHOLDER_SCORES = [
  { rank: 1, name: 'Elara', score: 48200, level: 10 },
  { rank: 2, name: 'Thornwick', score: 41750, level: 9 },
  { rank: 3, name: 'Sylvara', score: 37900, level: 8 },
  { rank: 4, name: 'Mosshaven', score: 31400, level: 7 },
  { rank: 5, name: 'Ferndale', score: 27650, level: 7 },
  { rank: 6, name: 'Brixley', score: 22100, level: 6 },
  { rank: 7, name: 'Oakhurst', score: 18430, level: 5 },
  { rank: 8, name: 'Wrenfield', score: 14200, level: 4 },
  { rank: 9, name: 'Cedara', score: 9870, level: 3 },
  { rank: 10, name: 'Sproutling', score: 5120, level: 2 },
];

const RANK_MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' };

export default function TopScores({ scores = [] }) {
  const entries = scores.length > 0
    ? scores.map((entry, index) => ({ ...entry, rank: index + 1 }))
    : PLACEHOLDER_SCORES;

  return (
    <aside className={styles.panel}>
      <h2>🏆 Top Scores</h2>
      <div className={styles.list}>
        {entries.map((entry) => (
          <div
            key={entry.id || `${entry.rank}-${entry.name}`}
            className={`${styles.entry} ${entry.rank <= 3 ? styles[`top${entry.rank}`] : ''}`}
          >
            <span className={styles.rank}>
              {RANK_MEDALS[entry.rank] ?? `#${entry.rank}`}
            </span>
            <span className={styles.name}>{entry.name}</span>
            <span className={styles.meta}>Lv.{entry.level}</span>
            <span className={styles.score}>{entry.score.toLocaleString('en-US')}
</span>
          </div>
        ))}
      </div>
      <p className={styles.note}>
        {scores.length > 0 ? 'Local completed runs' : 'Complete the garden to set a score'}
      </p>
    </aside>
  );
}
