import {
  DEMO_ACTIVITY,
  DEMO_FITNESS_WORKOUTS,
  INITIAL_PRIMAL_CHECKLIST,
} from '../../../data/fitness';
import { useStation } from '../../../shell';
import { onPlanetListKey } from '../../../shell/planetListKey';
import planet from '../FitnessPlanet.module.css';
import { fitnessWorkoutId } from '../fitnessAnchor';
import { selectFitness, useFitnessSelection } from '../fitnessSelection';

const READINESS_META =
  INITIAL_PRIMAL_CHECKLIST.find((i) => i.id === 'diet-4')?.meta.split('·')[1]?.trim() ?? 'Readiness 91%';

/** Bottom HUD strip: Recent Workouts (left) and Daily Telemetry + Readiness (right). */
export function FitnessStrip() {
  const { selectedId } = useFitnessSelection();
  const { selectSubTab } = useStation();

  return (
    <>
      <div className={planet.fitnessStripWorkouts}>
        <div className={planet.fitnessStripHead}>
          <span>RECENT WORKOUTS</span>
        </div>
        <div
          className={planet.fitnessStripWorkoutList}
          role="listbox"
          aria-label="Recent workouts"
          onKeyDown={(event) => onPlanetListKey(event, 'data-fitness-id', selectFitness)}
        >
          {DEMO_FITNESS_WORKOUTS.map((w) => {
            const wid = fitnessWorkoutId(w.id);
            const active = selectedId === wid;
            return (
              <button
                key={w.id}
                type="button"
                role="option"
                aria-selected={active}
                className={`${planet.fitnessStripWorkoutBtn} ${active ? planet.isSelected : ''}`}
                data-fitness-id={wid}
                data-fitness-label={w.title}
                onClick={() => selectFitness(wid)}
                onDoubleClick={() => {
                  selectSubTab('fitness', 'workouts');
                  selectFitness(wid);
                }}
              >
                <span className={planet.fitnessStripDot} aria-hidden="true" />
                <span className={planet.fitnessStripWorkoutTitle} title={w.title}>
                  {w.title}
                </span>
                <span className={planet.fitnessStripWorkoutMeta}>{`${w.minutes}m · ${w.kcal} kcal`}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={planet.fitnessStripTelemetry}>
        <div className={planet.fitnessStripHead}>
          <span>DAILY TELEMETRY</span>
        </div>
        <div className={planet.fitnessStripMetrics}>
          {DEMO_ACTIVITY.map((ring) => {
            const unit = ring.unit === 'h' ? 'hr' : ring.unit;
            const pct = ring.goal > 0 ? Math.round((ring.value / ring.goal) * 100) : 0;
            return (
              <div key={ring.label} className={planet.fitnessStripMetric}>
                <span className={planet.fitnessStripMetricLabel}>{ring.label}</span>
                <span className={planet.fitnessStripMetricValue}>{`${ring.value}/${ring.goal} ${unit}`}</span>
                <span className={planet.fitnessStripMetricSub}>{`${pct}%`}</span>
              </div>
            );
          })}
          <div className={planet.fitnessStripMetric}>
            <span className={planet.fitnessStripMetricLabel}>Readiness</span>
            <span className={`${planet.fitnessStripMetricValue} ${planet.fitnessReady}`}>{READINESS_META.replace('Readiness ', '')}</span>
            <span className={planet.fitnessStripMetricSub}>CNS</span>
          </div>
        </div>
      </div>
    </>
  );
}
