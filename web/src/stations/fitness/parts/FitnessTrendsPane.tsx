import styles from '../FitnessStation.module.css';
import { FitnessMoveCard } from './FitnessMoveCard';
import { FitnessWeightCard } from './FitnessWeightCard';

export function FitnessTrendsPane({ hidden, now }: { hidden: boolean; now: Date }) {
  return (
    <div
      className={`${styles.fitnessPane} ${styles.fitnessTrends} fitness-pane fitness-trends`}
      data-fitness-pane="trends"
      hidden={hidden}
    >
      <FitnessMoveCard now={now} />
      <FitnessWeightCard now={now} />
    </div>
  );
}
