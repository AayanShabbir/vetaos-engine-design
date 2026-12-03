import { lifeAnchor, type LifeLatLon } from '../../shell/planetAnchor';

/** Pill text for each School tab, keyed by tab anchor id. */
export const SCHOOL_TAB_LABELS: Record<string, string> = {
  'school-tab-board': 'Board',
  'school-tab-calendar': 'Calendar',
  'school-tab-courses': 'Courses',
};

// SPEC §6 bands: tab 0 lat 18..48, tab 1 lat -10..16, tab 2 lat -42..-14. Board items and course chips share band 0.
const BOARD_BAND = { lat0: 18, lat1: 48 };

// Lon differs per tab (60 deg apart). Equal lon gives equal yaw, so the tabs would not turn the planet apart (Life D1).
const TAB_ANCHORS: Record<string, LifeLatLon> = {
  'school-tab-board': { lat: 33, lon: 0 },
  'school-tab-calendar': { lat: 3, lon: 60 },
  'school-tab-courses': { lat: -28, lon: 120 },
};

export function schoolAnchorForId(id: string): LifeLatLon {
  return TAB_ANCHORS[id] ?? lifeAnchor(id, BOARD_BAND);
}

export function schoolRowId(itemId: string): string {
  return `row-${itemId}`;
}

export function schoolChipId(course: string): string {
  return `chip-${course.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}
