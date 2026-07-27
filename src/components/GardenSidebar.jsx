'use client';
import { ZONES } from '@/lib/constants';
import styles from './GardenSidebar.module.css';

export default function GardenSidebar({ restored }) {
  return (
    <aside className={styles.garden}>
      <h2>🌱 Garden Status</h2>
      <div className={styles.zones}>
        {ZONES.map((z, i) => (
          <div key={z.cls} className={`${styles.zone} ${styles[z.cls]} ${restored[i] ? styles.restored : ''}`}>
            <div className={styles.zoneIcon}>{z.icon}</div>
            <div className={styles.zoneInfo}>
              <div className={styles.zoneName}>{z.name}</div>
              <div className={styles.zoneDesc}>{z.desc}</div>
              <div className={styles.zoneStatus}>{restored[i] ? '✨ Restored' : '️ Blighted'}</div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
