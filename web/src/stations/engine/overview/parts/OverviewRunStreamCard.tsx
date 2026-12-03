import { OVERVIEW_SAMPLE_RUNS } from '../../../../data/engine';
import { resolveHarnessRecord } from '../../../../data/harnesses';
import styles from '../EngineOverviewView.module.css';

function statusClass(key: string): string {
  if (key === 'working') return styles.isWorking ?? '';
  if (key === 'offline') return styles.isOffline ?? '';
  if (key === 'attention') return styles.isAttention ?? '';
  return styles.isIdle ?? '';
}

export function OverviewRunStreamCard() {
  return (
    <section
      id="overview-run-stream"
      className={`v4-bento-card v4-liquid-glass hv-glass-island ${styles.bentoCard} ${styles.runStreamCard}`}
      aria-label="Run stream timeline"
    >
      <header className={styles.cardHead}>
        <h2 className={`panel-title ${styles.panelTitle}`}>Comm stream</h2>
        <span className={`v4-badge is-neutral ${styles.badge} ${styles.badgeNeutral}`}>Log</span>
      </header>
      <ul className={`bento-stream-list ${styles.bentoStreamList}`}>
        {OVERVIEW_SAMPLE_RUNS.map((r) => (
          <li key={`${r.time}-${r.harness}`} className={`dense-row overview-row ${styles.overviewRow} ${styles.streamRow}`}>
            <span className={`dense-mono ${styles.denseMono}`}>{r.time}</span>
            <span>{resolveHarnessRecord(r.harness).label}</span>
            <span className={`queue-title ${styles.queueTitle}`}>{r.action}</span>
            <span className={`dense-meta ${styles.denseMeta}`}>{r.duration}</span>
            <span className={`status-glyph ${styles.statusGlyph} ${statusClass(r.statusKey)}`}>
              {r.glyph}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
