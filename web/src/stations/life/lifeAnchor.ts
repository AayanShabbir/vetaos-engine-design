export interface LifeLatLon {
  lat: number;
  lon: number;
}

export interface LifeBand {
  lat0: number;
  lat1: number;
}

export const EARTH_REST_YAW = 2.1;
export const LIFE_DISC_DIAMETER = 600;
export const YAW_STIFFNESS = 1444;
export const YAW_DAMPING = 76;

export const LIFE_BANDS = {
  today: { lat0: 18, lat1: 48 },
  week: { lat0: -10, lat1: 16 },
  goals: { lat0: -42, lat1: -14 },
} as const satisfies Record<string, LifeBand>;

// lon differs per tab (60 deg apart): equal lon gives equal yaw, so the tabs would not turn the planet apart (D1).
export const TAB_ANCHORS: Record<string, LifeLatLon> = {
  'life-tab-today': { lat: 33, lon: 0 },
  'life-tab-week': { lat: 3, lon: 60 },
  'life-tab-goals': { lat: -28, lon: 120 },
};

export function lifeAnchor(id: string, band: LifeBand): LifeLatLon {
  let h = 2166136261;
  for (const ch of id) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  h >>>= 0;
  const lat = band.lat0 + ((h & 1023) / 1023) * (band.lat1 - band.lat0);
  const lon = -180 + (((h >>> 10) & 4095) / 4095) * 360;
  return {
    lat: Math.round(lat * 100) / 100,
    lon: Math.round(lon * 100) / 100,
  };
}

export function bandForId(id: string): LifeBand {
  if (id === 'life-tab-week' || id.startsWith('week-')) return LIFE_BANDS.week;
  if (id === 'life-tab-goals' || id.startsWith('goal-') || id.startsWith('summary-')) return LIFE_BANDS.goals;
  return LIFE_BANDS.today;
}

export function anchorForId(id: string): LifeLatLon {
  return TAB_ANCHORS[id] ?? lifeAnchor(id, bandForId(id));
}

export function lonToYaw(lon: number): number {
  return (-lon * Math.PI) / 180;
}

export function rawTargetYaw(lon: number, bearing: number, restYaw = EARTH_REST_YAW): number {
  return restYaw + lonToYaw(lon) - bearing;
}

export function shortestYaw(current: number, target: number): number {
  const tau = Math.PI * 2;
  let delta = (target - current) % tau;
  if (delta > Math.PI) delta -= tau;
  if (delta < -Math.PI) delta += tau;
  return current + delta;
}

export function yawTarget(current: number, lon: number, bearing: number, restYaw = EARTH_REST_YAW): number {
  return shortestYaw(current, rawTargetYaw(lon, bearing, restYaw));
}

export function facingLon(yaw: number, bearing: number, restYaw = EARTH_REST_YAW): number {
  return ((restYaw - bearing - yaw) * 180) / Math.PI;
}

export function pillText(primary: string, tabLabel = '', id = ''): string {
  const text = primary.trim();
  if (text) return text.length > 22 ? `${text.slice(0, 22)}…` : text;
  if (tabLabel) return tabLabel;
  return id;
}

export function lifePlanetFrame(width: number, height: number): { centreX: number; centreY: number; diameter: number } {
  const wide = width >= 1920;
  const roster = wide ? 320 : 280;
  const inspector = wide ? 400 : 340;
  const stripLeft = 88 + roster + 16;
  const stripRight = width - 16 - inspector - 16;
  return {
    centreX: (stripLeft + stripRight) / 2,
    centreY: (height - 96) / 2,
    diameter: LIFE_DISC_DIAMETER,
  };
}

export function projectPin(
  anchor: LifeLatLon,
  facing: number,
  centreX: number,
  centreY: number,
  diameter: number,
): { x: number; y: number } {
  const t = ((anchor.lon - facing) * Math.PI) / 180;
  const x = centreX + Math.sin(t) * (diameter / 2) * Math.cos((anchor.lat * Math.PI) / 180);
  const y = centreY - Math.sin((anchor.lat * Math.PI) / 180) * (diameter / 2);
  return { x, y: y - 28 };
}

export function earthCameraDistance(height: number, radius = 1.05, fovDeg = 42): number {
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360);
  return (radius * height) / (LIFE_DISC_DIAMETER * tanHalf);
}

export function stepYaw(
  current: number,
  target: number,
  vel: number,
  dt: number,
  reduced: boolean,
): { yaw: number; vel: number; settled: boolean } {
  if (reduced) return { yaw: target, vel: 0, settled: true };
  const totalDt = Math.min(Math.max(dt, 0), 0.05);
  const subDt = totalDt / 2;
  let yaw = current;
  let yawVel = vel;
  for (let s = 0; s < 2; s += 1) {
    const ax = -YAW_STIFFNESS * (yaw - target) - YAW_DAMPING * yawVel;
    yawVel += ax * subDt;
    yaw += yawVel * subDt;
  }
  const settled = Math.abs(yaw - target) < 0.002 && Math.abs(yawVel) < 0.01;
  if (settled) return { yaw: target, vel: 0, settled: true };
  return { yaw, vel: yawVel, settled: false };
}

export function motionReduced(): boolean {
  if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-motion') === 'reduced') {
    return true;
  }
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
