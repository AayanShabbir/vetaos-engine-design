import { DEMO_FITNESS_HISTORY } from '../../../data/fitness';
import { onPlanetListKey } from '../../../shell/planetListKey';
import styles from '../FitnessStation.module.css';
import planet from '../FitnessPlanet.module.css';
import { fitnessHistoryId } from '../fitnessAnchor';
import { selectFitness, useFitnessSelection } from '../fitnessSelection';
import { FitnessCard } from './FitnessCard';

export function FitnessHistoryCard({
  withConnectors = false,
  className,
}: {
  withConnectors?: boolean;
  className?: string;
}) {
  const { selectedId } = useFitnessSelection();

  return (
    <FitnessCard
      id={withConnectors ? 'fitness-connectors' : undefined}
      title="History"
      className={`fitness-history ${planet.fitnessHudCard}${className ? ` ${className}` : ''}`}
      ariaLabel={withConnectors ? 'Fitness telemetry connectors' : 'Workout history'}
    >
      <div
        className={`${styles.fitnessHistoryList} fitness-history-list`}
        role="listbox"
        aria-label="Workout history"
        onKeyDown={(event) => onPlanetListKey(event, 'data-fitness-id', selectFitness)}
      >
        {DEMO_FITNESS_HISTORY.map((item, idx) => {
          const id = fitnessHistoryId(idx);
          const selected = selectedId === id;
          return (
            <button
              key={`${item.title}-${item.meta}`}
              type="button"
              role="option"
              aria-selected={selected}
              className={`${styles.fitnessHistoryRow} ${planet.fitnessSelectableRow} ${planet.fitnessHistoryRow} ${selected ? planet.isSelected : ''} fitness-history-row`}
              data-fitness-id={id}
              data-fitness-label={item.title}
              onClick={() => selectFitness(id)}
            >
              <span className={`${styles.fitnessHistoryTitle} fitness-history-title`} title={item.title}>
                <span>{item.title}</span>
              </span>
              <span className={`${styles.fitnessHistoryMeta} fitness-history-meta`}>
                <span>{item.meta}</span>
              </span>
            </button>
          );
        })}
      </div>
    </FitnessCard>
  );
}
