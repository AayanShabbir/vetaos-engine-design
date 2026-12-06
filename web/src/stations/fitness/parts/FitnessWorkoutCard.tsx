import type { FitnessWorkout } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import planet from '../FitnessPlanet.module.css';
import { fitnessWorkoutId } from '../fitnessAnchor';
import { selectFitness, useFitnessSelection } from '../fitnessSelection';
import { FitnessPlayIcon } from './FitnessPlayIcon';

export function FitnessWorkoutCard({ workout }: { workout: FitnessWorkout }) {
  const { selectedId } = useFitnessSelection();
  const id = fitnessWorkoutId(workout.id);
  const selected = selectedId === id;

  return (
    <article
      role="option"
      aria-selected={selected}
      tabIndex={0}
      className={`${styles.fitnessWorkout} ${planet.fitnessWorkoutCard} ${planet.fitnessOption} ${selected ? planet.isSelected : ''} fitness-workout`}
      data-fitness-id={id}
      data-fitness-label={workout.title}
      onClick={() => selectFitness(id)}
    >
      <img
        className={`${styles.fitnessWorkoutImg} fitness-workout-img`}
        src={workout.image}
        alt={workout.title}
      />
      <div className={`${styles.fitnessWorkoutFoot} ${planet.fitnessWorkoutFoot} fitness-workout-foot`}>
        <div className={`${styles.fitnessWorkoutCopy} fitness-workout-copy`}>
          <span className={`${styles.fitnessWorkoutTitle} fitness-workout-title`} title={workout.title}>
            <span>{workout.title}</span>
          </span>
          <span className={`${styles.fitnessWorkoutMeta} fitness-workout-meta`}>
            <span>{`${workout.minutes} min · ${workout.kcal} kcal`}</span>
          </span>
        </div>
        <button
          type="button"
          className={`${styles.fitnessPlay} ${planet.fitnessPlayBtn} fitness-play`}
          aria-label={`Play ${workout.title}`}
          onClick={(e) => {
            e.stopPropagation();
            selectFitness(id);
          }}
        >
          <FitnessPlayIcon />
        </button>
      </div>
    </article>
  );
}
