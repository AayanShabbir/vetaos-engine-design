import { describe, expect, it } from 'vitest';
import * as solarConfig from '../solar/solarConfig';

type OverviewConfigExports = {
  OVERVIEW_BOUND_RADIUS?: number;
  overviewCameraDistance?: (width: number, height: number, fovDeg: number) => number;
  overviewCameraOffset?: (length: number) => [number, number, number];
  overviewClearWidth?: (width: number) => number;
  PLANET_SPECS: typeof solarConfig.PLANET_SPECS;
};

const {
  OVERVIEW_BOUND_RADIUS,
  overviewCameraDistance,
  overviewCameraOffset,
  overviewClearWidth,
  PLANET_SPECS,
} = solarConfig as unknown as OverviewConfigExports;

// Math only: this checks the intended framing, not what the browser paints.
describe('overview framing (config math)', () => {
  it('bounds every orbit including body radius', () => {
    for (const p of PLANET_SPECS) {
      expect(OVERVIEW_BOUND_RADIUS).toBeGreaterThanOrEqual(p.orbitRadius + p.radius);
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

  it('uses an oblique, elevated camera direction of the requested length', () => {
    const [x, y, z] = overviewCameraOffset?.(100) ?? [0, 0, 0];
    expect(x).not.toBe(0);
    expect(y).toBeGreaterThan(0);
    expect(z).toBeGreaterThan(0);
    expect(Math.hypot(x, y, z)).toBeCloseTo(100, 6);
  });
});
