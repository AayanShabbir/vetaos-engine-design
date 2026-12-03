import type { SolarFocusTarget } from '../backdropArbiter';

export interface PlanetSpec {
  id: Exclude<SolarFocusTarget, 'sun'> | 'uranus' | 'neptune';
  name: string;
  orbitRadius: number;
  radius: number;
  orbitSpeed: number;
  axialSpeed: number;
  tilt: number;
  initialAngle: number;
  textureUrl: string;
  ringTextureUrl?: string;
  focusOffset: readonly [number, number, number];
  lookOffset: readonly [number, number, number];
}

export const SUN_TEXTURE_URL = '/assets/planets/2k_sun.jpg';
export const SUN_RADIUS = 3.2;

export const PLANET_SPECS: readonly PlanetSpec[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    orbitRadius: 6.2,
    radius: 0.58,
    orbitSpeed: 0.036,
    axialSpeed: 0.06,
    tilt: 0.03,
    initialAngle: 0.85,
    textureUrl: '/assets/planets/2k_mercury.jpg',
    focusOffset: [2.3, 0.9, 3.1],
    lookOffset: [-0.55, 0.05, 0],
  },
  {
    id: 'venus',
    name: 'Venus',
    orbitRadius: 8.8,
    radius: 0.92,
    orbitSpeed: 0.026,
    axialSpeed: -0.03,
    tilt: 3.1,
    initialAngle: 2.1,
    textureUrl: '/assets/planets/2k_venus_atmosphere.jpg',
    focusOffset: [3.3, 1.25, 4.3],
    lookOffset: [-0.8, 0.08, 0],
  },
  {
    id: 'earth',
    name: 'Earth',
    orbitRadius: 11.8,
    radius: 1.05,
    orbitSpeed: 0.02,
    axialSpeed: 0.08,
    tilt: 0.41,
    initialAngle: -0.55,
    textureUrl: '/assets/earth/earth_atmos_2048.jpg',
    focusOffset: [6.0, 1.2, 8.0],
    lookOffset: [-2.75, -2.8, 0],
  },
  {
    id: 'mars',
    name: 'Mars',
    orbitRadius: 14.8,
    radius: 0.74,
    orbitSpeed: 0.015,
    axialSpeed: 0.075,
    tilt: 0.44,
    initialAngle: 1.35,
    textureUrl: '/assets/planets/2k_mars.jpg',
    focusOffset: [2.7, 1.05, 3.6],
    lookOffset: [-0.65, 0.06, 0],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    orbitRadius: 19.6,
    radius: 2.15,
    orbitSpeed: 0.009,
    axialSpeed: 0.14,
    tilt: 0.05,
    initialAngle: -2.15,
    textureUrl: '/assets/planets/2k_jupiter.jpg',
    focusOffset: [7.2, 2.7, 9.4],
    lookOffset: [-1.8, 0.15, 0],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    orbitRadius: 25.4,
    radius: 1.8,
    orbitSpeed: 0.0065,
    axialSpeed: 0.12,
    tilt: 0.47,
    initialAngle: 0.55,
    textureUrl: '/assets/planets/2k_saturn.jpg',
    ringTextureUrl: '/assets/planets/2k_saturn_ring_alpha.png',
    focusOffset: [7.4, 3.1, 9.8],
    lookOffset: [-1.85, 0.15, 0],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    orbitRadius: 30.4,
    radius: 1.28,
    orbitSpeed: 0.0045,
    axialSpeed: 0.09,
    tilt: 1.7,
    initialAngle: 2.7,
    textureUrl: '/assets/planets/2k_uranus.jpg',
    focusOffset: [4.5, 1.7, 5.8],
    lookOffset: [-1.0, 0.1, 0],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    orbitRadius: 34.8,
    radius: 1.24,
    orbitSpeed: 0.0035,
    axialSpeed: 0.095,
    tilt: 0.49,
    initialAngle: -1.35,
    textureUrl: '/assets/planets/2k_neptune.jpg',
    focusOffset: [4.4, 1.65, 5.6],
    lookOffset: [-1.0, 0.1, 0],
  },
] as const;

export const FALLBACK_STILLS: Record<SolarFocusTarget, string> = {
  earth: '/assets/planets/fallback-earth.webp',
  mars: '/assets/planets/fallback-mars.webp',
  jupiter: '/assets/planets/fallback-jupiter.webp',
  venus: '/assets/planets/fallback-venus.webp',
  saturn: '/assets/planets/fallback-saturn.webp',
  mercury: '/assets/planets/fallback-mercury.webp',
  sun: '/assets/planets/fallback-sun.webp',
};

export interface SolarThemeColors {
  bg: string;
  starfield: string;
  sunColor: string;
  sunGlow: string;
  ambientLight: string;
  sunLight: string;
  orbitRing: string;
  orbitRingActive: string;
  earthAtmosphere: string;
}

function readCssToken(name: string): string {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') {
    return '';
  }
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function readSolarThemeColors(): SolarThemeColors {
  return {
    bg: readCssToken('--solar-bg'),
    starfield: readCssToken('--solar-starfield'),
    sunColor: readCssToken('--solar-sun-color'),
    sunGlow: readCssToken('--solar-sun-glow'),
    ambientLight: readCssToken('--solar-ambient-light'),
    sunLight: readCssToken('--solar-sun-light'),
    orbitRing: readCssToken('--solar-orbit-ring'),
    orbitRingActive: readCssToken('--solar-orbit-ring-active'),
    earthAtmosphere: readCssToken('--solar-earth-atmosphere'),
  };
}
