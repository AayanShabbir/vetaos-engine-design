import { DEMO_FITNESS_WORKOUTS } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import { FitnessHistoryCard } from './FitnessHistoryCard';
import { FitnessWorkoutCard } from './FitnessWorkoutCard';

export function FitnessWorkoutsPane({ hidden }: { hidden: boolean }) {
  return (
    <div
      className={`${styles.fitnessPane} ${styles.fitnessWorkoutsPane} fitness-pane fitness-workouts-pane`}
      data-fitness-pane="workouts"
      hidden={hidden}
    >
      <div className={`${styles.fitnessWorkoutGrid} fitness-workout-grid`}>
        {DEMO_FITNESS_WORKOUTS.map((workout) => (
          <FitnessWorkoutCard key={workout.id} workout={workout} />
        ))}
      </div>
      <FitnessHistoryCard withConnectors />
    </div>
  );
}
