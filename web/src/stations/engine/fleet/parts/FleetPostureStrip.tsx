import { type HarnessProvenance } from '../../../../data/engineProvenance';
import styles from '../EngineFleetView.module.css';

export interface FleetPostureStripProps {
  allHarnesses: HarnessProvenance[];
}

export function FleetPostureStrip({ allHarnesses }: FleetPostureStripProps) {
  const working = allHarnesses.filter((h) => h.holoStatus === 'working').length;
  const verified = allHarnesses.filter(
    (h) => String(h.gateState || '').toUpperCase() === 'VERIFIED',
  ).length;
  const awaiting = allHarnesses.filter(
    (h) => String(h.gateState || '').toUpperCase() === 'AWAITING APPROVAL',
  ).length;
  const blocked = allHarnesses.filter(
    (h) => String(h.gateState || '').toUpperCase() === 'BLOCKED',
  ).length;

  return (
    <div id="fleet-posture-strip" className={styles.postureStrip} aria-label="Fleet posture summary">
      <div className={styles.postureCell}>
        <span className={`v4-kpi-label ${styles.kpiLabel}`}>Working</span>
        <span className={`fleet-posture-val ${styles.postureVal} ${styles.isWorking}`} id="fleet-posture-working">
          {working}
        </span>
        <svg className={styles.spark} width="56" height="16" viewBox="0 0 56 16" aria-hidden="true">
          <polyline points="0,14 8,11 16,12 24,7 32,9 40,4 48,6 56,2" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
      <div className={styles.postureCell}>
        <span className={`v4-kpi-label ${styles.kpiLabel}`}>Verified</span>
        <span className={`fleet-posture-val ${styles.postureVal} ${styles.isVerified}`} id="fleet-posture-verified">
          {verified}
        </span>
        <svg className={styles.spark} width="56" height="16" viewBox="0 0 56 16" aria-hidden="true">
          <polyline points="0,14 8,13 16,10 24,11 32,7 40,8 48,4 56,3" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
      <div className={styles.postureCell}>
        <span className={`v4-kpi-label ${styles.kpiLabel}`}>Awaiting</span>
        <span className={`fleet-posture-val ${styles.postureVal} ${styles.isAwaiting}`} id="fleet-posture-awaiting">
          {awaiting}
        </span>
        <svg className={styles.spark} width="56" height="16" viewBox="0 0 56 16" aria-hidden="true">
          <polyline points="0,5 8,8 16,6 24,10 32,9 40,12 48,10 56,12" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
      <div className={styles.postureCell}>
        <span className={`v4-kpi-label ${styles.kpiLabel}`}>Blocked</span>
        <span className={`fleet-posture-val ${styles.postureVal} ${styles.isBlocked}`} id="fleet-posture-blocked">
          {blocked}
        </span>
        <svg className={styles.spark} width="56" height="16" viewBox="0 0 56 16" aria-hidden="true">
          <polyline points="0,12 8,10 16,13 24,8 32,11 40,7 48,9 56,8" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}
