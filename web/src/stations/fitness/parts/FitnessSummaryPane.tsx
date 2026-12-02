import { DEMO_FITNESS_WORKOUTS } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import { FitnessActivityCard } from './FitnessActivityCard';
import { FitnessBodyScanCard } from './FitnessBodyScanCard';
import { FitnessHistoryCard } from './FitnessHistoryCard';
import { FitnessMoveCard } from './FitnessMoveCard';
import { FitnessTodayCard } from './FitnessTodayCard';
import { FitnessWeightCard } from './FitnessWeightCard';
import { FitnessWorkoutCard } from './FitnessWorkoutCard';

export function FitnessSummaryPane({ hidden, now }: { hidden: boolean; now: Date }) {
  return (
    <div
      className={`${styles.fitnessPane} ${styles.fitnessSummary} fitness-pane fitness-summary`}
      data-fitness-pane="summary"
      hidden={hidden}
    >
      <div className={`${styles.fitnessCol} ${styles.fitnessLeft} fitness-col fitness-left`}>
        <FitnessActivityCard />
        <FitnessTodayCard />
      </div>
      <div className={`${styles.fitnessCol} ${styles.fitnessCenter} fitness-col fitness-center`}>
        <FitnessMoveCard now={now} />
        <FitnessWeightCard now={now} />
      </div>
      <div className={`${styles.fitnessCol} ${styles.fitnessScanCol} fitness-col fitness-scan-col`}>
        <FitnessBodyScanCard />
      </div>
      <section className={`${styles.fitnessBottom} fitness-bottom`}>
        <h2 className={`${styles.fitnessBottomTitle} fitness-bottom-title`}>Your Workouts</h2>
        {DEMO_FITNESS_WORKOUTS.map((workout) => (
          <FitnessWorkoutCard key={workout.id} workout={workout} />
        ))}
        <FitnessHistoryCard
          className={`${styles.fitnessSummaryHistory} fitness-summary-history`}
        />
      </section>
    </div>
  );
}
