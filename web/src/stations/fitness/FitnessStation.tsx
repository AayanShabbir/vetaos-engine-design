import { useEffect, useMemo, type CSSProperties } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import {
  DEMO_ACTIVITY,
  DEMO_FITNESS_HISTORY,
  DEMO_FITNESS_TODAY,
  DEMO_FITNESS_WORKOUTS,
  type FitnessPaneId,
} from '../../data/fitness';
import { PlanetAnchorLayer, planetGlass, planetStripGlass, type PinDetail } from '../../shell/PlanetAnchorLayer';
import { onPlanetListKey } from '../../shell/planetListKey';
import { useStation } from '../../shell';
import planet from './FitnessPlanet.module.css';
import {
  FITNESS_TAB_LABELS,
  fitnessLabelForId,
  fitnessMetricId,
  fitnessWorkoutId,
} from './fitnessAnchor';
import { clearFitnessAnchor, focusFitnessAnchor, selectFitness, useFitnessSelection } from './fitnessSelection';
import { FitnessActivityCard } from './parts/FitnessActivityCard';
import { FitnessBodyScanCard } from './parts/FitnessBodyScanCard';
import { FitnessHistoryCard } from './parts/FitnessHistoryCard';
import { FitnessListHeader } from './parts/FitnessListHeader';
import { FitnessMoveCard } from './parts/FitnessMoveCard';
import { FitnessStrip } from './parts/FitnessStrip';
import { FitnessTodayCard } from './parts/FitnessTodayCard';
import { FitnessWeightCard } from './parts/FitnessWeightCard';
import { FitnessWorkoutCard } from './parts/FitnessWorkoutCard';

export interface FitnessStationProps {
  /** True only for the 160 ms outgoing copy rendered by StationSwitcher. */
  isExiting?: boolean;
}

const CUT_MD = { '--cut': 'var(--hv-chamfer-md)' } as CSSProperties;
const CUT_SM = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

/** Legacy fitnessPaneName() (domains.js:1996-2000). Lowercases and defaults to summary. */
function normalizeFitnessPane(raw: string | undefined): FitnessPaneId {
  const value = (raw ?? '').toLowerCase();
  return value === 'workouts' || value === 'trends' ? value : 'summary';
}

/** Fitness on Venus in the Engine Map composition. */
export function FitnessStation({ isExiting = false }: FitnessStationProps) {
  const { activeSubTabs } = useStation();
  const { selectedId } = useFitnessSelection();
  const pane = normalizeFitnessPane(activeSubTabs.fitness);
  const now = new Date();

  useEffect(() => {
    if (isExiting) return;
    focusFitnessAnchor(selectedId);
  }, [isExiting, selectedId]);

  useEffect(() => () => clearFitnessAnchor(), []);

  const pinDetail = useMemo<PinDetail>(() => {
    const workout = DEMO_FITNESS_WORKOUTS.find((w) => fitnessWorkoutId(w.id) === selectedId);
    if (workout) {
      return {
        badge: workout.id.toUpperCase(),
        value: `${workout.minutes} min`,
        delta: `${workout.kcal} kcal`,
        tone: 'up',
      };
    }
    const ring = DEMO_ACTIVITY.find((r) => fitnessMetricId(r.label) === selectedId);
    if (ring) {
      const unit = ring.unit === 'h' ? 'hr' : ring.unit;
      const pct = ring.goal > 0 ? Math.round((ring.value / ring.goal) * 100) : 0;
      return {
        badge: ring.label.slice(0, 3).toUpperCase(),
        value: `${ring.value}/${ring.goal} ${unit}`,
        delta: `${pct}%`,
        tone: 'up',
      };
    }
    const todayMap: Record<string, { badge: string; value: string }> = {
      [fitnessMetricId('Steps')]: { badge: 'STP', value: DEMO_FITNESS_TODAY.steps.toLocaleString('en-US') },
      [fitnessMetricId('Distance')]: { badge: 'DST', value: `${DEMO_FITNESS_TODAY.distanceKm.toFixed(1)} km` },
      [fitnessMetricId('Flights')]: { badge: 'FLT', value: String(DEMO_FITNESS_TODAY.flights) },
      [fitnessMetricId('Resting HR')]: { badge: 'RHR', value: `${DEMO_FITNESS_TODAY.restingHr} bpm` },
    };
    const todayHit = todayMap[selectedId];
    if (todayHit) {
      return { badge: todayHit.badge, value: todayHit.value, tone: 'neutral' };
    }
    const histIdx = selectedId.startsWith('fitness-history-')
      ? Number(selectedId.slice('fitness-history-'.length))
      : -1;
    const hist = Number.isInteger(histIdx) ? DEMO_FITNESS_HISTORY[histIdx] : undefined;
    if (hist) {
      return {
        badge: 'LOG',
        value: hist.meta.split('·')[1]?.trim() ?? hist.meta,
        tone: 'neutral',
      };
    }
    const defaultRing = DEMO_ACTIVITY[0]!;
    return {
      badge: 'FIT',
      value: `${defaultRing.value}/${defaultRing.goal} ${defaultRing.unit}`,
      delta: `${Math.round((defaultRing.value / defaultRing.goal) * 100)}%`,
      tone: 'up',
    };
  }, [selectedId]);

  return (
    <>
      <aside
        id="fitness-list"
        className={`${chamferStyles.chamfer} ${planetGlass} ${planet.fitnessList}`}
        style={CUT_MD}
        aria-label="Fitness"
      >
        <FitnessListHeader pane={pane} />

        <div
          className={planet.fitnessPaneList}
          data-fitness-pane="summary"
          hidden={pane !== 'summary'}
        >
          <FitnessActivityCard />
          <FitnessMoveCard now={now} />
          <FitnessWeightCard now={now} />
          <FitnessTodayCard />
        </div>

        <div
          className={planet.fitnessPaneList}
          data-fitness-pane="workouts"
          hidden={pane !== 'workouts'}
        >
          <div
            className={`${planet.fitnessWorkoutGrid} fitness-workout-grid`}
            role="listbox"
            aria-label="Workouts"
            onKeyDown={(event) => onPlanetListKey(event, 'data-fitness-id', selectFitness)}
          >
            {DEMO_FITNESS_WORKOUTS.map((workout) => (
              <FitnessWorkoutCard key={workout.id} workout={workout} />
            ))}
          </div>
          <FitnessHistoryCard withConnectors />
        </div>

        <div
          className={planet.fitnessPaneList}
          data-fitness-pane="trends"
          hidden={pane !== 'trends'}
        >
          <FitnessMoveCard now={now} />
          <FitnessWeightCard now={now} />
        </div>
      </aside>

      <aside
        id="fitness-inspector"
        className={`${chamferStyles.chamfer} ${planetGlass} ${planet.fitnessInspector}`}
        style={CUT_MD}
        aria-label="Fitness inspector"
      >
        <div className={planet.fitnessInspectorSticky}>
          <div className={planet.fitnessInspectorHead}>
            <span className={planet.fitnessInspectorTitle}>BODY SCAN (E.D.I.T.H.)</span>
            <span className={`${chamferStyles.chamfer} ${planet.fitnessLiveBadge}`} style={CUT_SM}>
              LIVE SCAN
            </span>
          </div>
          <div className={planet.fitnessSelectedLine}>
            <span className={planet.fitnessSelectedLabel}>{fitnessLabelForId(selectedId)}</span>
            <span className={planet.fitnessSelectedVal}>{pinDetail.value}</span>
          </div>
        </div>
        <FitnessBodyScanCard />
      </aside>

      <div
        id="fitness-strip"
        className={`${chamferStyles.chamfer} ${planetStripGlass} ${planet.fitnessStrip}`}
        style={CUT_MD}
      >
        <FitnessStrip />
      </div>

      <div id="fitness-venus-caption" className={planet.venusCaption} aria-hidden="true">
        <span className={`${chamferStyles.chamfer} ${planet.venusBadge}`} style={CUT_SM}>
          VENUS
        </span>
        <span className={planet.venusFacts}>
          SOLAR ORBIT 0.723 AU · RADIUS 6,051.8 km · GRAVITY 0.904 g · ATMOSPHERE 96.5% CO₂ · TEMP(AVG) 462 °C
        </span>
      </div>

      <div className={planet.fitnessAnchorScope}>
        <PlanetAnchorLayer
          prefix="fitness"
          selectedId={selectedId}
          tabLabels={FITNESS_TAB_LABELS}
          resolveLabel={fitnessLabelForId}
          pinDetail={pinDetail}
          compactGapDiameter
        />
      </div>
    </>
  );
}
