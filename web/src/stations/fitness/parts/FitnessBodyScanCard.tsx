import { INITIAL_FITDAYS_METRICS } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import { FitnessBodyScanSvg } from './FitnessBodyScanSvg';
import { FitnessCard } from './FitnessCard';

export function FitnessBodyScanCard() {
  return (
    <FitnessCard title="Body Scan" className={`${styles.fitnessScan} fitness-scan`}>
      <div className={`${styles.fitnessScanStage} fitness-scan-stage`}>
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
    </FitnessCard>
  );
}
