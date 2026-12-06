import { describe, expect, it } from 'vitest';
import * as solarConfig from '../solar/solarConfig';

type OverviewConfigExports = {
  OVERVIEW_BOUND_RADIUS?: number;
  OVERVIEW_SUN_RADIUS?: number;
  OVERVIEW_PLANET_OVERRIDES?: Record<string, { orbitRadius: number; radius: number; initialAngle: number }>;
  overviewCameraDistance?: (width: number, height: number, fovDeg: number) => number;
  overviewCameraOffset?: (length: number) => [number, number, number];
  overviewClearWidth?: (width: number) => number;
  PLANET_SPECS: typeof solarConfig.PLANET_SPECS;
  SUN_RADIUS: typeof solarConfig.SUN_RADIUS;
};

const {
  OVERVIEW_BOUND_RADIUS,
  OVERVIEW_SUN_RADIUS,
  OVERVIEW_PLANET_OVERRIDES,
  overviewCameraDistance,
  overviewCameraOffset,
  overviewClearWidth,
  PLANET_SPECS,
  SUN_RADIUS,
} = solarConfig as unknown as OverviewConfigExports;

function projectOverviewSphere(
  camPos: [number, number, number],
  width: number,
  height: number,
  fovDeg: number,
  center: [number, number, number],
  radius: number,
) {
  const len = Math.hypot(camPos[0], camPos[1], camPos[2]);
  const fwd: [number, number, number] = [-camPos[0] / len, -camPos[1] / len, -camPos[2] / len];
  // Right = normalize(cross(fwd, [0, 1, 0]))
  const rx = -fwd[2];
  const rz = fwd[0];
  const rLen = Math.hypot(rx, rz);
  const right: [number, number, number] = [rx / rLen, 0, rz / rLen];
  // Up = cross(right, fwd)
  const up: [number, number, number] = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  const dx = center[0] - camPos[0];
  const dy = center[1] - camPos[1];
  const dz = center[2] - camPos[2];
  const zCam = dx * fwd[0] + dy * fwd[1] + dz * fwd[2];
  const xCam = dx * right[0] + dy * right[1] + dz * right[2];
  const yCam = dx * up[0] + dy * up[1] + dz * up[2];
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360);
  const aspect = width / height;
  const ndcX = xCam / (zCam * tanHalf * aspect);
  const ndcY = yCam / (zCam * tanHalf);
  const px = (ndcX * 0.5 + 0.5) * width;
  const py = (-ndcY * 0.5 + 0.5) * height;
  const radiusPx = ((radius / zCam) / tanHalf) * (height * 0.5);
  return { px, py, radiusPx, zCam };
}

// Math only: this checks the intended framing, not what the browser paints.
describe('overview framing (config math)', () => {
  it('preserves base close-mode SUN_RADIUS and PLANET_SPECS while bounding overview overrides', () => {
    expect(SUN_RADIUS).toBe(3.2);
    expect(PLANET_SPECS.find((p) => p.id === 'mars')?.orbitRadius).toBe(14.8);
    expect(OVERVIEW_SUN_RADIUS).toBeGreaterThanOrEqual(SUN_RADIUS * 1.4);
    for (const p of PLANET_SPECS) {
      const ov = OVERVIEW_PLANET_OVERRIDES?.[p.id] ?? p;
      expect(OVERVIEW_BOUND_RADIUS).toBeGreaterThanOrEqual(ov.orbitRadius + ov.radius);
    }
  });

  it.each([
    [1440, 900, 684],
    [1920, 1080, 1064],
  ])('clear centre width at %ix%i is %i px', (w, _h, clear) => {
    expect(overviewClearWidth?.(w)).toBe(clear);
  });

  it.each([
    [1440, 900],
    [1920, 1080],
    [1024, 600],
  ])('places the bound circle inside the clear centre at %ix%i', (w, h) => {
    const d = overviewCameraDistance?.(w, h, 42) ?? NaN;
    const tanHalf = Math.tan((42 * Math.PI) / 360);
    const allowed = (tanHalf * (overviewClearWidth?.(w) ?? NaN)) / h;
    const bound = OVERVIEW_BOUND_RADIUS ?? NaN;
    expect(bound / Math.sqrt(d * d - bound ** 2)).toBeLessThanOrEqual(allowed + 1e-9);
  });

  it('uses an oblique, inclined orbital plane camera direction of the requested length', () => {
    const [x, y, z] = overviewCameraOffset?.(100) ?? [0, 0, 0];
    expect(x).not.toBe(0);
    expect(y).toBeGreaterThan(30);
    expect(y).toBeLessThan(60);
    expect(z).toBeGreaterThan(0);
    expect(Math.hypot(x, y, z)).toBeCloseTo(100, 6);
  });
});

describe('overview static separation (config + camera math)', () => {
  it.each([
    [1440, 900],
    [1920, 1080],
    [1024, 600],
  ])('separates Sun corona and all 8 planets (including Saturn rings) inside the clear centre above the bottom strip at %ix%i', (w, h) => {
    const d = overviewCameraDistance!(w, h, 42);
    const camPos = overviewCameraOffset!(d);
    const wide = w >= 1920;
    const leftBound = 16 + (wide ? 400 : 340);
    const rightBound = w - (88 + (wide ? 320 : 280) + 16);
    const bottomBound = h - 184;

    const bodies = [
      { id: 'sun-corona', pos: [0, 0, 0] as [number, number, number], radius: (OVERVIEW_SUN_RADIUS ?? SUN_RADIUS) * 1.15 },
      ...PLANET_SPECS.map((p) => {
        const ov = OVERVIEW_PLANET_OVERRIDES?.[p.id] ?? p;
        return {
          id: p.id,
          pos: [Math.cos(ov.initialAngle) * ov.orbitRadius, 0, Math.sin(ov.initialAngle) * ov.orbitRadius] as [number, number, number],
          radius: p.id === 'saturn' ? ov.radius * 2.35 : ov.radius,
        };
      }),
    ].map((b) => ({ id: b.id, ...projectOverviewSphere(camPos, w, h, 42, b.pos, b.radius) }));

    const sun = bodies[0]!;
    const planets = bodies.slice(1);
    expect(planets.some((p) => p.zCam < sun.zCam - 5)).toBe(true);
    expect(planets.some((p) => p.zCam > sun.zCam + 5)).toBe(true);

    for (const b of bodies) {
      expect(b.zCam).toBeGreaterThan(0);
      expect(b.px).toBeGreaterThanOrEqual(leftBound);
      expect(b.px).toBeLessThanOrEqual(rightBound);
      expect(b.py).toBeGreaterThan(64);
      expect(b.py - 48).toBeLessThan(bottomBound);
    }

    for (let i = 0; i < bodies.length; i += 1) {
      for (let j = i + 1; j < bodies.length; j += 1) {
        const a = bodies[i]!;
        const b = bodies[j]!;
        const gap = Math.hypot(a.px - b.px, a.py - b.py) - (a.radiusPx + b.radiusPx);
        expect(gap, `${a.id} vs ${b.id} at ${w}x${h}`).toBeGreaterThan(0);
      }
    }
  });
});
