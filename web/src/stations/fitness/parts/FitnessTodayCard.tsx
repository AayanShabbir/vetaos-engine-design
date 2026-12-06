import { DEMO_FITNESS_TODAY } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import planet from '../FitnessPlanet.module.css';
import { fitnessMetricId } from '../fitnessAnchor';
import { selectFitness, useFitnessSelection } from '../fitnessSelection';
import { FitnessCard } from './FitnessCard';

const TODAY_ROWS: ReadonlyArray<[string, string]> = [
  ['Steps', DEMO_FITNESS_TODAY.steps.toLocaleString('en-US')],
  ['Distance', `${DEMO_FITNESS_TODAY.distanceKm.toFixed(1)} km`],
  ['Flights', String(DEMO_FITNESS_TODAY.flights)],
  ['Resting HR', `${DEMO_FITNESS_TODAY.restingHr} bpm`],
];

export function FitnessTodayCard() {
  const { selectedId } = useFitnessSelection();

  return (
    <FitnessCard title="Today" className={`${styles.fitnessToday} ${planet.fitnessHudCard} fitness-today`}>
      <div className={`${styles.fitnessStats} fitness-stats`}>
        {TODAY_ROWS.map(([label, value]) => {
          const id = fitnessMetricId(label);
          const selected = selectedId === id;
          return (
            <button
              key={label}
              type="button"
              className={`${styles.fitnessStat} ${planet.fitnessSelectableRow} ${selected ? planet.isSelected : ''} fitness-stat`}
              data-fitness-id={id}
              data-fitness-label={label}
              aria-pressed={selected}
              onClick={() => selectFitness(id)}
            >
              <span className={`${styles.fitnessStatLabel} fitness-stat-label`}>
                <span>{label}</span>
              </span>
              <span className={`${styles.fitnessStatValue} fitness-stat-value`}>
                <span>{value}</span>
              </span>
            </button>
          );
        })}
      </div>
    </FitnessCard>
  );
}
