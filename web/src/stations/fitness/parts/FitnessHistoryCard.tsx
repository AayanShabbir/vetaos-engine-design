import { DEMO_FITNESS_HISTORY } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import { FitnessCard } from './FitnessCard';

export function FitnessHistoryCard({
  withConnectors = false,
  className,
}: {
  withConnectors?: boolean;
  className?: string;
}) {
  return (
    <FitnessCard
      id={withConnectors ? 'fitness-connectors' : undefined}
      title="History"
      className={`fitness-history${className ? ` ${className}` : ''}`}
      ariaLabel={withConnectors ? 'Fitness telemetry connectors' : 'Workout history'}
    >
      <div className={`${styles.fitnessHistoryList} fitness-history-list`}>
        {DEMO_FITNESS_HISTORY.map((item) => (
          <button
            key={`${item.title}-${item.meta}`}
            type="button"
            className={`${styles.fitnessHistoryRow} fitness-history-row`}
          >
            <span className={`${styles.fitnessHistoryTitle} fitness-history-title`}>
              <span>{item.title}</span>
            </span>
            <span className={`${styles.fitnessHistoryMeta} fitness-history-meta`}>
              <span>{item.meta}</span>
            </span>
          </button>
        ))}
      </div>
    </FitnessCard>
  );
}
