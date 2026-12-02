import { Chart } from '../../../components/Chart';
import { DEMO_ACTIVITY } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import { FitnessCard } from './FitnessCard';

const SWATCH_CLASSES = [styles.isMove, styles.isExercise, styles.isStand] as const;

export function FitnessActivityCard() {
  return (
    <FitnessCard title="Activity" className={`${styles.fitnessActivity} fitness-activity`}>
      <div className={`${styles.fitnessRingsBody} fitness-rings-body`}>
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
        <div className={`${styles.fitnessRingValues} fitness-ring-values`}>
          {DEMO_ACTIVITY.map((ring, index) => {
            const unit = ring.unit === 'h' ? 'hr' : ring.unit;
            const swatchClass = SWATCH_CLASSES[index] ?? styles.isStand;
            return (
              <button
                key={ring.label}
                type="button"
                className={`${styles.fitnessRingValue} fitness-ring-value`}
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
