import {
  DEMO_ACTIVITY,
  DEMO_FITNESS_HISTORY,
  DEMO_FITNESS_TODAY,
  DEMO_FITNESS_WORKOUTS,
} from '../../data/fitness';
import { lifeAnchor, type LifeBand, type LifeLatLon } from '../../shell/planetAnchor';

/** Pill text for each Fitness tab, keyed by tab anchor id. */
export const FITNESS_TAB_LABELS: Record<string, string> = {
  'fitness-tab-summary': 'Summary',
  'fitness-tab-workouts': 'Workouts',
  'fitness-tab-trends': 'Trends',
};

const SUMMARY_BAND: LifeBand = { lat0: 18, lat1: 48 };
const WORKOUTS_BAND: LifeBand = { lat0: -10, lat1: 16 };
const TRENDS_BAND: LifeBand = { lat0: -42, lat1: -14 };

const TAB_ANCHORS: Record<string, LifeLatLon> = {
  'fitness-tab-summary': { lat: 33, lon: 0 },
  'fitness-tab-workouts': { lat: 3, lon: 60 },
  'fitness-tab-trends': { lat: -28, lon: 120 },
};

export function fitnessTabId(pane: 'summary' | 'workouts' | 'trends'): string {
  return `fitness-tab-${pane}`;
}

export function fitnessMetricId(label: string): string {
  return `fitness-metric-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export function fitnessWorkoutId(id: string): string {
  return `fitness-workout-${id}`;
}

export function fitnessHistoryId(index: number): string {
  return `fitness-history-${index}`;
}

export function fitnessPaneOfId(id: string): 'summary' | 'workouts' | 'trends' {
  if (id.startsWith('fitness-workout-') || id.startsWith('fitness-history-') || id === 'fitness-tab-workouts') {
    return 'workouts';
  }
  if (id === 'fitness-tab-trends') return 'trends';
  return 'summary';
}

export function fitnessAnchorForId(id: string): LifeLatLon {
  const tab = TAB_ANCHORS[id];
  if (tab) return tab;
  if (id.startsWith('fitness-workout-') || id.startsWith('fitness-history-')) {
    return lifeAnchor(id, WORKOUTS_BAND);
  }
  if (id === 'fitness-tab-trends') return lifeAnchor(id, TRENDS_BAND);
  return lifeAnchor(id, SUMMARY_BAND);
}

/** Human-readable label for any Fitness anchor id. Never returns a raw id. */
export function fitnessLabelForId(id: string): string {
  const tab = FITNESS_TAB_LABELS[id];
  if (tab) return tab;
  if (id.startsWith('fitness-workout-')) {
    const wid = id.slice('fitness-workout-'.length);
    const match = DEMO_FITNESS_WORKOUTS.find((w) => w.id === wid);
    if (match) return match.title;
  }
  if (id.startsWith('fitness-metric-')) {
    const slug = id.slice('fitness-metric-'.length);
    const ring = DEMO_ACTIVITY.find((r) => fitnessMetricId(r.label) === id);
    if (ring) return ring.label;
    const todayKeys: ReadonlyArray<string> = ['Steps', 'Distance', 'Flights', 'Resting HR'];
    const todayMatch = todayKeys.find((k) => fitnessMetricId(k) === id);
    if (todayMatch) return todayMatch;
    if (slug) return slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ');
    void DEMO_FITNESS_TODAY;
  }
  if (id.startsWith('fitness-history-')) {
    const idx = Number(id.slice('fitness-history-'.length));
    const item = Number.isInteger(idx) ? DEMO_FITNESS_HISTORY[idx] : undefined;
    if (item) return item.title;
  }
  const clean = id.replace(/^fitness-/, '').replace(/-/g, ' ').trim();
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Fitness';
}
