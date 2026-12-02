import { OVERVIEW_SAMPLE_SCHEDULE } from '../../../../data/engine';
import { canonicalHarnessName } from '../../../../data/harnesses';
import styles from '../EngineOverviewView.module.css';

function schedulePillClass(cls: string): string {
  if (cls === 'is-green') return styles.pillGreen ?? '';
  if (cls === 'is-blue') return styles.pillBlue ?? '';
  if (cls === 'is-amber') return styles.pillAmber ?? '';
  if (cls === 'is-red') return styles.pillRed ?? '';
  return styles.pillNeutral ?? '';
}

function formatScheduleTitle(raw: string): string {
  const parts = raw.split(' · ');
  if (parts.length > 1) {
    parts[parts.length - 1] = canonicalHarnessName(parts[parts.length - 1]!);
  }
  return parts.join(' · ');
}

export function OverviewScheduleCard() {
  return (
    <section
      id="overview-schedule"
      className={`v4-bento-card v4-liquid-glass hv-glass-island ${styles.bentoCard} ${styles.scheduleCard}`}
      aria-label="Upcoming schedule and queue summary"
    >
      <header className={styles.cardHead}>
        <h2 className={`panel-title ${styles.panelTitle}`}>Upcoming schedule</h2>
        <span className={`v4-badge is-blue ${styles.badge} ${styles.badgeBlue}`}>Phase roadmap</span>
      </header>
      <ul className={`bento-schedule-list ${styles.bentoScheduleList}`}>
        {OVERVIEW_SAMPLE_SCHEDULE.map((s) => (
          <li key={s.title} className={`dense-row overview-row ${styles.overviewRow} ${styles.scheduleRow}`}>
            <span className={`status-pill ${styles.statusPill} ${schedulePillClass(s.pillClass)}`}>
              {s.pillText}
            </span>
            <span className={`queue-title ${styles.queueTitle}`}>{formatScheduleTitle(s.title)}</span>
            <span className={`dense-mono ${styles.denseMono}`}>{s.phase}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
