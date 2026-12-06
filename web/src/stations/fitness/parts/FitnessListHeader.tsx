import type { CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import type { FitnessPaneId } from '../../../data/fitness';
import { useStation } from '../../../shell';
import planet from '../FitnessPlanet.module.css';
import { FITNESS_TAB_LABELS, fitnessMetricId, fitnessTabId, fitnessWorkoutId } from '../fitnessAnchor';
import { selectFitness } from '../fitnessSelection';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;
const TABS: readonly FitnessPaneId[] = ['summary', 'workouts', 'trends'];

/** List header: station name, subtitle, and Summary / Workouts / Trends chamfered tabs. */
export function FitnessListHeader({ pane }: { pane: FitnessPaneId }) {
  const { selectSubTab } = useStation();

  return (
    <div className={planet.fitnessHeader}>
      <div className={planet.fitnessHeaderTop}>
        <span className={planet.fitnessWord}>Fitness</span>
        <span className={`${planet.fitnessMeta} fitness-muted`}>Venus</span>
      </div>
      <span className={planet.fitnessMeta}>TRAIN · TRACK · ANALYZE · OPTIMIZE</span>
      <div
        id="fitness-tabs"
        className={`${chamferStyles.chamfer} ${planet.fitnessTabs}`}
        role="tablist"
        aria-label="Fitness sections"
        style={CUT}
      >
        {TABS.map((id) => {
          const selected = pane === id;
          const tabId = fitnessTabId(id);
          return (
            <button
              key={id}
              type="button"
              role="tab"
              className={`${chamferStyles.chamfer} ${planet.fitnessTab}`}
              style={CUT}
              data-testid={tabId}
              data-fitness-id={tabId}
              data-fitness-label={FITNESS_TAB_LABELS[tabId]}
              aria-selected={selected}
              onClick={() => {
                selectSubTab('fitness', id);
                selectFitness(
                  id === 'summary'
                    ? fitnessMetricId('Move')
                    : id === 'workouts'
                      ? fitnessWorkoutId('run')
                      : tabId,
                );
              }}
            >
              <span data-testid={`menubar-word-${id}`} aria-pressed={selected ? 'true' : 'false'}>
                {FITNESS_TAB_LABELS[tabId]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
