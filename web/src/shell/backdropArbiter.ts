import type { AppleStationId, EngineTabId, StationId } from '../data/shell';
import type { EarthBackdropMode } from '../hooks/useOptics';

export type BackdropOwner = 'solar' | 'earth' | 'none';

export type SolarFocusTarget =
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'venus'
  | 'saturn'
  | 'mercury'
  | 'sun'
  | 'overview';

export interface BackdropArbiterInput {
  domain: StationId;
  engineTab: EngineTabId;
  documentHidden: boolean;
  earthBackdrop: EarthBackdropMode;
}

export const STATION_TO_SOLAR_FOCUS: Record<AppleStationId, SolarFocusTarget> = {
  life: 'overview',
  school: 'mars',
  money: 'jupiter',
  fitness: 'venus',
  knowledge: 'saturn',
  settings: 'mercury',
};

export function resolveSolarFocus(domain: StationId): SolarFocusTarget {
  if (domain === 'engine') return 'sun';
  return STATION_TO_SOLAR_FOCUS[domain];
}

export function resolveBackdropOwner(input: BackdropArbiterInput): BackdropOwner {
  if (input.documentHidden) {
    return 'none';
  }
  if (input.domain !== 'engine') {
    return 'solar';
  }
  if (input.engineTab === 'orbital') {
    return 'earth';
  }
  if (input.engineTab === 'overview') {
    return 'solar';
  }
  return input.earthBackdrop === 'on' ? 'earth' : 'none';
}
