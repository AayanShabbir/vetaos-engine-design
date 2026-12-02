import type { FitnessWorkout } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import { FitnessPlayIcon } from './FitnessPlayIcon';

export function FitnessWorkoutCard({ workout }: { workout: FitnessWorkout }) {
  return (
    <article className={`${styles.fitnessWorkout} fitness-workout`}>
      <img
        className={`${styles.fitnessWorkoutImg} fitness-workout-img`}
        src={workout.image}
        alt={workout.title}
      />
      <div className={`${styles.fitnessWorkoutFoot} fitness-workout-foot`}>
        <div className={`${styles.fitnessWorkoutCopy} fitness-workout-copy`}>
          <span className={`${styles.fitnessWorkoutTitle} fitness-workout-title`}>
            <span>{workout.title}</span>
          </span>
          <span className={`${styles.fitnessWorkoutMeta} fitness-workout-meta`}>
            <span>{`${workout.minutes} min · ${workout.kcal} kcal`}</span>
          </span>
        </div>
        <button
          type="button"
          className={`${styles.fitnessPlay} fitness-play`}
          aria-label={`Play ${workout.title}`}
        >
          <FitnessPlayIcon />
        </button>
      </div>
    </article>
  );
}
