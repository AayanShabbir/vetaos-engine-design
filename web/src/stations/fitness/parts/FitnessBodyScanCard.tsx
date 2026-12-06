import type { CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import {
  DEMO_ACTIVITY,
  INITIAL_FITDAYS_METRICS,
  INITIAL_PRIMAL_CHECKLIST,
} from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import planet from '../FitnessPlanet.module.css';
import { FitnessBodyScanSvg } from './FitnessBodyScanSvg';
import { FitnessCard } from './FitnessCard';

const CUT_SM = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

const READINESS_PCT = 91;

export function FitnessBodyScanCard() {
  const doneCount = INITIAL_PRIMAL_CHECKLIST.filter((i) => i.done).length;

  return (
    <div className={planet.fitnessInspectorCards}>
      <FitnessCard title="Body Scan" className={`${styles.fitnessScan} ${planet.fitnessScanCard} fitness-scan`}>
        <div className={`${styles.fitnessScanStage} ${planet.fitnessScanStage} fitness-scan-stage`}>
          <FitnessBodyScanSvg fitdays={INITIAL_FITDAYS_METRICS} />
          <div
            className={`${styles.fitnessCalloutText} ${styles.fitnessCalloutLeft} fitness-callout-text fitness-callout-left`}
          >
            <span>Body fat</span>
            <strong>{`${INITIAL_FITDAYS_METRICS.bodyFatPct}%`}</strong>
          </div>
          <div
            className={`${styles.fitnessCalloutText} ${styles.fitnessCalloutRight} fitness-callout-text fitness-callout-right`}
          >
            <span>Muscle mass</span>
            <strong>{`${INITIAL_FITDAYS_METRICS.smmLbs} lb`}</strong>
          </div>
        </div>
        <div className={planet.fitnessBodyCompGrid}>
          <div className={`${chamferStyles.chamfer} ${planet.fitnessBodyCompCell}`} style={CUT_SM}>
            <span className={planet.fitnessBodyCompLabel}>WEIGHT</span>
            <span className={planet.fitnessBodyCompVal}>{`${INITIAL_FITDAYS_METRICS.weightLbs} lb`}</span>
          </div>
          <div className={`${chamferStyles.chamfer} ${planet.fitnessBodyCompCell}`} style={CUT_SM}>
            <span className={planet.fitnessBodyCompLabel}>BODY FAT</span>
            <span className={planet.fitnessBodyCompVal}>{`${INITIAL_FITDAYS_METRICS.bodyFatPct}%`}</span>
          </div>
          <div className={`${chamferStyles.chamfer} ${planet.fitnessBodyCompCell}`} style={CUT_SM}>
            <span className={planet.fitnessBodyCompLabel}>SMM</span>
            <span className={planet.fitnessBodyCompVal}>{`${INITIAL_FITDAYS_METRICS.smmLbs} lb`}</span>
          </div>
          <div className={`${chamferStyles.chamfer} ${planet.fitnessBodyCompCell}`} style={CUT_SM}>
            <span className={planet.fitnessBodyCompLabel}>VISCERAL</span>
            <span className={planet.fitnessBodyCompVal}>{String(INITIAL_FITDAYS_METRICS.visceralFat)}</span>
          </div>
        </div>
      </FitnessCard>

      <div className={`${chamferStyles.chamfer} ${planet.fitnessReadinessCard}`} style={CUT_SM}>
        <div className={planet.fitnessReadinessHead}>
          <span className={planet.fitnessInspectorTitle}>WORKOUT READINESS</span>
          <span className={`${chamferStyles.chamfer} ${planet.fitnessReadyBadge}`} style={CUT_SM}>
            {`${READINESS_PCT}% READY`}
          </span>
        </div>
        <div className={planet.fitnessReadinessBars}>
          {DEMO_ACTIVITY.map((ring) => {
            const pct = ring.goal > 0 ? Math.min(100, Math.round((ring.value / ring.goal) * 100)) : 0;
            return (
              <div key={ring.label} className={planet.fitnessReadinessRow}>
                <span className={planet.fitnessReadinessLabel}>{ring.label}</span>
                <div className={planet.fitnessReadinessTrack}>
                  <div className={planet.fitnessReadinessFill} style={{ width: `${pct}%` }} />
                </div>
                <span className={planet.fitnessReadinessPct}>{`${pct}%`}</span>
              </div>
            );
          })}
          <div className={planet.fitnessReadinessRow}>
            <span className={planet.fitnessReadinessLabel}>Protocol</span>
            <div className={planet.fitnessReadinessTrack}>
              <div
                className={planet.fitnessReadinessFill}
                style={{ width: `${Math.round((doneCount / INITIAL_PRIMAL_CHECKLIST.length) * 100)}%` }}
              />
            </div>
            <span className={planet.fitnessReadinessPct}>{`${doneCount}/${INITIAL_PRIMAL_CHECKLIST.length}`}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
