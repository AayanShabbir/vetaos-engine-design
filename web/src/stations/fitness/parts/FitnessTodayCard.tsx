import { DEMO_FITNESS_TODAY } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import { FitnessCard } from './FitnessCard';

const TODAY_ROWS: ReadonlyArray<[string, string]> = [
  ['Steps', DEMO_FITNESS_TODAY.steps.toLocaleString('en-US')],
  ['Distance', `${DEMO_FITNESS_TODAY.distanceKm.toFixed(1)} km`],
  ['Flights', String(DEMO_FITNESS_TODAY.flights)],
  ['Resting HR', `${DEMO_FITNESS_TODAY.restingHr} bpm`],
];

export function FitnessTodayCard() {
  return (
    <FitnessCard title="Today" className={`${styles.fitnessToday} fitness-today`}>
      <div className={`${styles.fitnessStats} fitness-stats`}>
        {TODAY_ROWS.map(([label, value]) => (
          <button key={label} type="button" className={`${styles.fitnessStat} fitness-stat`}>
            <span className={`${styles.fitnessStatLabel} fitness-stat-label`}>
              <span>{label}</span>
            </span>
            <span className={`${styles.fitnessStatValue} fitness-stat-value`}>
              <span>{value}</span>
            </span>
          </button>
        ))}
      </div>
    </FitnessCard>
  );
}
