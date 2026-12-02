import { useStation } from '../../shell';
import { FitnessSummaryPane } from './parts/FitnessSummaryPane';
import { FitnessTrendsPane } from './parts/FitnessTrendsPane';
import { FitnessWorkoutsPane } from './parts/FitnessWorkoutsPane';

type FitnessPaneId = 'summary' | 'workouts' | 'trends';

/** Legacy fitnessPaneName() (domains.js:1996-2000). Lowercases and defaults to summary. */
function normalizeFitnessPane(raw: string | undefined): FitnessPaneId {
  const value = (raw ?? '').toLowerCase();
  return value === 'workouts' || value === 'trends' ? value : 'summary';
}

export function FitnessStation() {
  const { activeSubTabs } = useStation();
  const pane = normalizeFitnessPane(activeSubTabs.fitness);
  const now = new Date();

  return (
    <>
      <FitnessSummaryPane hidden={pane !== 'summary'} now={now} />
      <FitnessWorkoutsPane hidden={pane !== 'workouts'} />
      <FitnessTrendsPane hidden={pane !== 'trends'} now={now} />
    </>
  );
}
