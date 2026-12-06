import { Chart } from '../../../components/Chart';
import { DEMO_ACTIVITY } from '../../../data/fitness';
import { onPlanetListKey } from '../../../shell/planetListKey';
import styles from '../FitnessStation.module.css';
import planet from '../FitnessPlanet.module.css';
import { fitnessMetricId } from '../fitnessAnchor';
import { selectFitness, useFitnessSelection } from '../fitnessSelection';
import { FitnessCard } from './FitnessCard';

const SWATCH_CLASSES = [styles.isMove, styles.isExercise, styles.isStand] as const;

export function FitnessActivityCard() {
  const { selectedId } = useFitnessSelection();

  return (
    <FitnessCard title="Activity" className={`${styles.fitnessActivity} ${planet.fitnessHudCard} fitness-activity`}>
      <div className={`${styles.fitnessRingsBody} ${planet.fitnessRingsBody} fitness-rings-body`}>
        <div
          className={`${styles.fitnessChart} fitness-chart fitness-rings-host`}
          data-chart="rings"
        >
          <Chart
            spec={{ kind: 'rings', rings: [...DEMO_ACTIVITY] }}
            hideSummary
            classNames={{
              rings: `${styles.chartRings} chart-rings`,
              ringValues: `${styles.chartRingValues} chart-ring-values`,
            }}
          />
        </div>
        <div
          className={`${styles.fitnessRingValues} fitness-ring-values`}
          role="listbox"
          aria-label="Activity rings"
          onKeyDown={(event) => onPlanetListKey(event, 'data-fitness-id', selectFitness)}
        >
          {DEMO_ACTIVITY.map((ring, index) => {
            const unit = ring.unit === 'h' ? 'hr' : ring.unit;
            const swatchClass = SWATCH_CLASSES[index] ?? styles.isStand;
            const id = fitnessMetricId(ring.label);
            const selected = selectedId === id;
            return (
              <button
                key={ring.label}
                type="button"
                role="option"
                aria-selected={selected}
                className={`${styles.fitnessRingValue} ${planet.fitnessSelectableRow} ${selected ? planet.isSelected : ''} fitness-ring-value`}
                data-fitness-id={id}
                data-fitness-label={ring.label}
                onClick={() => selectFitness(id)}
              >
                <span className={`${styles.fitnessRingSwatch} ${swatchClass} fitness-ring-swatch`} />
                <span className={`${styles.fitnessRingLabel} fitness-ring-label`}>
                  <span>{`${ring.label} `}</span>
                </span>
                <span className={`${styles.fitnessRingFigure} fitness-ring-figure`}>
                  <span>{`${ring.value}/${ring.goal} ${unit}`}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </FitnessCard>
  );
}
