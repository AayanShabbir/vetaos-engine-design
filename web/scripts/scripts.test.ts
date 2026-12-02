import { describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';
import {
  detectNestedRadiusViolations,
  detectUnequalGaps,
  effectiveRadius,
  innerRadius,
  parseEyecheckArgs,
  type RulerBox,
} from './eyecheck.ts';
import { comparePngs, parseParityArgs } from './parity.ts';
import { buildClockInitScript, DEFAULT_CLOCK, parseRenderArgs } from './render.ts';

function makeSolidPng(width: number, height: number, rgba: [number, number, number, number]): PNG {
  const png = new PNG({ width, height });
  for (let i = 0; i < width * height; i++) {
    const off = i * 4;
    png.data[off] = rgba[0];
    png.data[off + 1] = rgba[1];
    png.data[off + 2] = rgba[2];
    png.data[off + 3] = rgba[3];
  }
  return png;
}

describe('innerRadius & detectNestedRadiusViolations', () => {
  it('computes 4-zone innerRadius and handles outerRadius <= 0', () => {
    expect(innerRadius(16, 4, 6)).toBe(12); // Zone 1: gap <= R/2
    expect(innerRadius(16, 12, 6)).toBe(8); // Zone 2: R/2 < gap <= R
    expect(innerRadius(16, 24, 20)).toBe(14); // Zone 3: R < gap < 2R
    expect(innerRadius(16, 32, 20)).toBe(20); // Zone 4: gap >= 2R
    expect(innerRadius(0, 4, 6)).toBe(6);
    expect(innerRadius(0, 4)).toBe(0);
  });

  it('passes Zone 2 concentric nested box (R=16, gap=12, child=8)', () => {
    const boxes: RulerBox[] = [
      {
        index: 0,
        parentIndex: null,
        tag: 'div',
        id: 'outer',
        testid: null,
        rect: { x: 0, y: 0, width: 200, height: 120 },
        borderRadius: '16px',
      },
      {
        index: 1,
        parentIndex: 0,
        tag: 'div',
        id: 'inner',
        testid: null,
        rect: { x: 12, y: 12, width: 176, height: 96 },
        borderRadius: '8px',
      },
    ];
    expect(detectNestedRadiusViolations(boxes)).toEqual([]);
  });

  it('flags zero-radius nested child in Zone 1 (R=16, gap=4, child=0 -> expected 12)', () => {
    const boxes: RulerBox[] = [
      {
        index: 0,
        parentIndex: null,
        tag: 'div',
        id: 'outer',
        testid: null,
        rect: { x: 0, y: 0, width: 200, height: 120 },
        borderRadius: '16px',
      },
      {
        index: 1,
        parentIndex: 0,
        tag: 'div',
        id: 'inner-zero',
        testid: null,
        rect: { x: 4, y: 4, width: 192, height: 112 },
        borderRadius: '0px',
      },
    ];
    const violations = detectNestedRadiusViolations(boxes);
    expect(violations).toHaveLength(1);
    expect(violations[0]?.expectedRadius).toBe(12);
    expect(violations[0]?.actualRadius).toBe(0);
    expect(violations[0]?.deltaPx).toBe(12);
  });

  it('evaluates Zone 3 when ownRadius is provided and skips Zone 4', () => {
    const zone3Pass: RulerBox[] = [
      {
        index: 0,
        parentIndex: null,
        tag: 'div',
        id: 'outer',
        testid: null,
        rect: { x: 0, y: 0, width: 200, height: 120 },
        borderRadius: '16px',
      },
      {
        index: 1,
        parentIndex: 0,
        tag: 'div',
        id: 'inner-z3',
        testid: null,
        rect: { x: 24, y: 24, width: 152, height: 72 },
        borderRadius: '14px',
        ownRadius: 20,
      },
    ];
    expect(detectNestedRadiusViolations(zone3Pass)).toEqual([]);

    const zone3Fail: RulerBox[] = [
      zone3Pass[0]!,
      { ...zone3Pass[1]!, borderRadius: '4px' },
    ];
    const violations = detectNestedRadiusViolations(zone3Fail);
    expect(violations).toHaveLength(1);
    expect(violations[0]?.expectedRadius).toBe(14);

    const zone4: RulerBox[] = [
      zone3Pass[0]!,
      {
        index: 1,
        parentIndex: 0,
        tag: 'div',
        id: 'inner-z4',
        testid: null,
        rect: { x: 32, y: 32, width: 136, height: 56 },
        borderRadius: '0px',
        ownRadius: 20,
      },
    ];
    expect(detectNestedRadiusViolations(zone4)).toEqual([]);
  });

  it('flags nested boxes that break concentric innerRadius by > 2px', () => {
    const boxes: RulerBox[] = [
      {
        index: 0,
        parentIndex: null,
        tag: 'div',
        id: 'outer',
        testid: null,
        rect: { x: 0, y: 0, width: 200, height: 120 },
        borderRadius: '16px',
      },
      {
        index: 1,
        parentIndex: 0,
        tag: 'div',
        id: 'inner-bad',
        testid: null,
        rect: { x: 8, y: 8, width: 184, height: 104 },
        borderRadius: '14px',
      },
    ];
    const violations = detectNestedRadiusViolations(boxes);
    expect(violations).toHaveLength(1);
    expect(violations[0]?.expectedRadius).toBe(8);
    expect(violations[0]?.actualRadius).toBe(14);
    expect(violations[0]?.deltaPx).toBe(6);
  });

  it('clamps borderRadius to effectiveRadius and handles pill-in-pill vs pill-in-card', () => {
    expect(effectiveRadius(999, 120, 32)).toBe(16);

    // Pill-in-pill concentric: 40px tall r=999 (eff 20), 32px tall r=999 (eff 16), gap=4
    const pillConcentric: RulerBox[] = [
      {
        index: 0,
        parentIndex: null,
        tag: 'div',
        id: 'track',
        testid: null,
        rect: { x: 0, y: 0, width: 240, height: 40 },
        borderRadius: '999px',
      },
      {
        index: 1,
        parentIndex: 0,
        tag: 'button',
        id: 'tab',
        testid: null,
        rect: { x: 4, y: 4, width: 110, height: 32 },
        borderRadius: '999px',
      },
    ];
    expect(detectNestedRadiusViolations(pillConcentric)).toEqual([]);

    // Pill-in-pill mis-inset: 40px tall r=999 (eff 20), 28px tall r=4, gap=6 -> expected 14
    const pillMisInset: RulerBox[] = [
      pillConcentric[0]!,
      {
        index: 1,
        parentIndex: 0,
        tag: 'button',
        id: 'tab-bad',
        testid: null,
        rect: { x: 6, y: 6, width: 110, height: 28 },
        borderRadius: '4px',
      },
    ];
    const misInsetViolations = detectNestedRadiusViolations(pillMisInset);
    expect(misInsetViolations).toHaveLength(1);
    expect(misInsetViolations[0]?.expectedRadius).toBe(14);
    expect(misInsetViolations[0]?.actualRadius).toBe(4);
    expect(misInsetViolations[0]?.deltaPx).toBe(10);

    // Pill button (r=999, 32px tall) inside large rounded window (r=22) -> 0 false-positive corner violations
    const pillInWindow: RulerBox[] = [
      {
        index: 0,
        parentIndex: null,
        tag: 'div',
        id: 'window',
        testid: null,
        rect: { x: 0, y: 0, width: 400, height: 300 },
        borderRadius: '22px',
      },
      {
        index: 1,
        parentIndex: 0,
        tag: 'button',
        id: 'pill-btn',
        testid: null,
        rect: { x: 12, y: 12, width: 100, height: 32 },
        borderRadius: '999px',
      },
    ];
    expect(detectNestedRadiusViolations(pillInWindow)).toEqual([]);
  });

  it('skips transparent wrapper boxes with hasVisibleSurface: false while catching visible/omitted zero-radius boxes', () => {
    const outer: RulerBox = {
      index: 0,
      parentIndex: null,
      tag: 'div',
      id: 'veta-dock',
      testid: null,
      rect: { x: 0, y: 0, width: 200, height: 72 },
      borderRadius: '24px',
    };
    const transparentWrapper: RulerBox = {
      index: 1,
      parentIndex: 0,
      tag: 'button',
      id: 'domain-btn-life',
      testid: null,
      rect: { x: 9, y: 9, width: 54, height: 54 },
      borderRadius: '0px',
      hasVisibleSurface: false,
    };
    expect(detectNestedRadiusViolations([outer, transparentWrapper])).toEqual([]);

    const visibleButton: RulerBox = { ...transparentWrapper, id: 'visible-btn', hasVisibleSurface: true };
    const visibleViolations = detectNestedRadiusViolations([outer, visibleButton]);
    expect(visibleViolations).toHaveLength(1);
    expect(visibleViolations[0]?.expectedRadius).toBe(15);
    expect(visibleViolations[0]?.actualRadius).toBe(0);

    const omittedSurface: RulerBox = {
      index: 1,
      parentIndex: 0,
      tag: 'button',
      id: 'omitted-btn',
      testid: null,
      rect: { x: 9, y: 9, width: 54, height: 54 },
      borderRadius: '0px',
    };
    expect(detectNestedRadiusViolations([outer, omittedSurface])).toHaveLength(1);
  });
});

describe('detectUnequalGaps', () => {
  it('passes a row with uniform 12px gaps', () => {
    const boxes: RulerBox[] = [
      { index: 1, parentIndex: 0, tag: 'div', id: 'a', testid: null, rect: { x: 0, y: 0, width: 50, height: 40 } },
      { index: 2, parentIndex: 0, tag: 'div', id: 'b', testid: null, rect: { x: 62, y: 0, width: 50, height: 40 } },
      { index: 3, parentIndex: 0, tag: 'div', id: 'c', testid: null, rect: { x: 124, y: 0, width: 50, height: 40 } },
      { index: 4, parentIndex: 0, tag: 'div', id: 'd', testid: null, rect: { x: 186, y: 0, width: 50, height: 40 } },
    ];
    expect(detectUnequalGaps(boxes)).toEqual([]);
  });

  it('flags a row with 12px / 14px / 12px unequal gaps', () => {
    const boxes: RulerBox[] = [
      { index: 1, parentIndex: 0, tag: 'div', id: 'a', testid: null, rect: { x: 0, y: 0, width: 50, height: 40 } },
      { index: 2, parentIndex: 0, tag: 'div', id: 'b', testid: null, rect: { x: 62, y: 0, width: 50, height: 40 } },
      { index: 3, parentIndex: 0, tag: 'div', id: 'c', testid: null, rect: { x: 126, y: 0, width: 50, height: 40 } },
      { index: 4, parentIndex: 0, tag: 'div', id: 'd', testid: null, rect: { x: 188, y: 0, width: 50, height: 40 } },
    ];
    const findings = detectUnequalGaps(boxes);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.axis).toBe('row');
    expect(findings[0]?.gaps).toEqual([12, 14, 12]);
    expect(findings[0]?.deltaPx).toBe(2);
  });
});

describe('CLI arg parsers & fixed clock', () => {
  it('parses all public render.ts flags and validates errors', () => {
    const defaults = parseRenderArgs(['--url', 'http://127.0.0.1:4173/life', '--out', '/tmp/r']);
    expect(defaults.clock).toBe(DEFAULT_CLOCK);
    expect(defaults.viewports).toEqual([{ width: 1440, height: 900 }]);
    expect(defaults.waitMs).toBe(500);
    expect(defaults.routeName).toBe('life');
    expect(defaults.headed).toBe(false);
    expect(defaults.failOnErrors).toBe(false);

    const custom = parseRenderArgs([
      '--url',
      'http://127.0.0.1:4173/life',
      '--out',
      '/tmp/r',
      '--viewport',
      '1440x900,1280x800',
      '--wait-ms',
      '250',
      '--route-name',
      'custom-life',
      '--headed',
      '--fail-on-errors',
      '--clock',
      '2026-12-01T12:00:00Z',
    ]);
    expect(custom.viewports).toEqual([
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
    ]);
    expect(custom.waitMs).toBe(250);
    expect(custom.routeName).toBe('custom-life');
    expect(custom.headed).toBe(true);
    expect(custom.failOnErrors).toBe(true);
    expect(custom.clock).toBe('2026-12-01T12:00:00.000Z');

    const noClock = parseRenderArgs([
      '--url',
      'http://127.0.0.1:4173/life',
      '--out',
      '/tmp/r',
      '--clock',
      'off',
    ]);
    expect(noClock.clock).toBeNull();

    expect(() => parseRenderArgs(['--out', '/tmp/r'])).toThrow(/Missing required --url/);
    expect(() => parseRenderArgs(['--url', 'http://127.0.0.1:4173/life'])).toThrow(/Missing required --out/);
    expect(() =>
      parseRenderArgs(['--url', 'http://127.0.0.1:4173/life', '--out', '/tmp/r', '--viewport', 'bad']),
    ).toThrow(/Invalid viewport/);
    expect(() =>
      parseRenderArgs(['--url', 'http://127.0.0.1:4173/life', '--out', '/tmp/r', '--wait-ms', '-1']),
    ).toThrow(/Invalid --wait-ms/);
    expect(() =>
      parseRenderArgs(['--url', 'http://127.0.0.1:4173/life', '--out', '/tmp/r', '--clock', 'not-a-date']),
    ).toThrow(/Invalid --clock/);
    expect(() =>
      parseRenderArgs(['--url', 'http://127.0.0.1:4173/life', '--out']),
    ).toThrow(/Missing value for --out/);
  });

  it('parses all public eyecheck.ts flags and validates errors', () => {
    const defaults = parseEyecheckArgs([
      '--url',
      'http://127.0.0.1:4173/life',
      '--out',
      '/tmp/e',
    ]);
    expect(defaults.clock).toBe(DEFAULT_CLOCK);
    expect(defaults.viewport).toEqual({ width: 1440, height: 900 });
    expect(defaults.waitMs).toBe(500);
    expect(defaults.name).toBe('capture');
    expect(defaults.ref).toBeUndefined();
    expect(defaults.selfCompare).toBe(false);
    expect(defaults.headed).toBe(false);

    const custom = parseEyecheckArgs([
      '--url',
      'http://127.0.0.1:4173/life',
      '--out',
      '/tmp/e',
      '--viewport',
      '1920x1080',
      '--wait-ms',
      '300',
      '--name',
      'life-check',
      '--ref',
      'http://127.0.0.1:4173/ref',
      '--self-compare',
      '--headed',
      '--clock',
      '2026-12-01T12:00:00Z',
    ]);
    expect(custom.viewport).toEqual({ width: 1920, height: 1080 });
    expect(custom.waitMs).toBe(300);
    expect(custom.name).toBe('life-check');
    expect(custom.ref).toBe('http://127.0.0.1:4173/ref');
    expect(custom.selfCompare).toBe(true);
    expect(custom.headed).toBe(true);
    expect(custom.clock).toBe('2026-12-01T12:00:00.000Z');

    const noClock = parseEyecheckArgs([
      '--url',
      'http://127.0.0.1:4173/life',
      '--out',
      '/tmp/e',
      '--clock',
      'off',
    ]);
    expect(noClock.clock).toBeNull();

    expect(() => parseEyecheckArgs(['--out', '/tmp/e'])).toThrow(/Missing required --url/);
    expect(() => parseEyecheckArgs(['--url', 'http://127.0.0.1:4173/life'])).toThrow(
      /Missing required --out/,
    );
    expect(() =>
      parseEyecheckArgs(['--url', 'http://127.0.0.1:4173/life', '--out', '/tmp/e', '--viewport', '0x900']),
    ).toThrow(/Invalid --viewport/);
    expect(() =>
      parseEyecheckArgs(['--url', 'http://127.0.0.1:4173/life', '--out', '/tmp/e', '--wait-ms', '-5']),
    ).toThrow(/Invalid --wait-ms/);
    expect(() =>
      parseEyecheckArgs(['--url', 'http://127.0.0.1:4173/life', '--out', '/tmp/e', '--clock', 'bad']),
    ).toThrow(/Invalid --clock/);
  });

  it('parses all public parity.ts flags and rejects invalid inputs', () => {
    const defaults = parseParityArgs([
      '--baseline',
      'a.png',
      '--candidate',
      'b.png',
      '--out',
      'out',
    ]);
    expect(defaults.maxDiffPct).toBe(2.0);
    expect(defaults.threshold).toBe(0.094);
    expect(defaults.masks).toEqual([]);

    const singleMask = parseParityArgs([
      '--baseline',
      'a.png',
      '--candidate',
      'b.png',
      '--out',
      'out',
      '--mask',
      '0,0,10,10',
      '--max-diff-pct',
      '1.5',
      '--threshold',
      '0.05',
    ]);
    expect(singleMask.masks).toEqual([{ x: 0, y: 0, w: 10, h: 10 }]);
    expect(singleMask.maxDiffPct).toBe(1.5);
    expect(singleMask.threshold).toBe(0.05);

    const multiMask = parseParityArgs([
      '--baseline',
      'a.png',
      '--candidate',
      'b.png',
      '--out',
      'out',
      '--mask',
      '0,0,10,10; 20,20,5,5',
    ]);
    expect(multiMask.masks).toEqual([
      { x: 0, y: 0, w: 10, h: 10 },
      { x: 20, y: 20, w: 5, h: 5 },
    ]);

    expect(() => parseParityArgs(['--baseline', 'a.png', '--out', 'out'])).toThrow(/Required:/);
    expect(() =>
      parseParityArgs([
        '--baseline',
        'a.png',
        '--candidate',
        'b.png',
        '--out',
        'out',
        '--max-diff-pct',
        'nan',
      ]),
    ).toThrow(/Invalid numeric/);
    expect(() =>
      parseParityArgs([
        '--baseline',
        'a.png',
        '--candidate',
        'b.png',
        '--out',
        'out',
        '--threshold',
        'nan',
      ]),
    ).toThrow(/Invalid numeric/);
    expect(() =>
      parseParityArgs([
        '--baseline',
        'a.png',
        '--candidate',
        'b.png',
        '--out',
        'out',
        '--mask',
        '1,2,bad,4',
      ]),
    ).toThrow(/Invalid --mask rect/);
  });

  it('generates a deterministic clock init script', () => {
    const script = buildClockInitScript(DEFAULT_CLOCK);
    expect(script).toContain(String(Date.parse(DEFAULT_CLOCK)));
    expect(script).toContain('MockDate.now');
  });
});

describe('comparePngs parity logic', () => {
  it('returns diffPct=0, ssim=1, pass=true for identical images', () => {
    const a = makeSolidPng(16, 16, [20, 40, 80, 255]);
    const b = makeSolidPng(16, 16, [20, 40, 80, 255]);
    const { result } = comparePngs({ baseline: a, candidate: b });
    expect(result.diffPct).toBe(0);
    expect(result.ssim).toBe(1);
    expect(result.pass).toBe(true);
  });

  it('detects altered pixels and zeroes them when masked', () => {
    const a = makeSolidPng(16, 16, [20, 40, 80, 255]);
    const b = makeSolidPng(16, 16, [20, 40, 80, 255]);
    // Alter pixel at (2, 2)
    const off = (2 * 16 + 2) * 4;
    b.data[off] = 255;
    b.data[off + 1] = 255;
    b.data[off + 2] = 255;

    const unmasked = comparePngs({ baseline: a, candidate: b, maxDiffPct: 0 });
    expect(Number(unmasked.result.diffPct)).toBeGreaterThan(0);
    expect(unmasked.result.pass).toBe(false);

    const masked = comparePngs({
      baseline: a,
      candidate: b,
      masks: [{ x: 1, y: 1, w: 3, h: 3 }],
      maxDiffPct: 0,
    });
    expect(masked.result.diffPct).toBe(0);
    expect(masked.result.maskedPixels).toBe(9);
    expect(masked.result.pass).toBe(true);
  });

  it('returns pass=false on dimension mismatch', () => {
    const a = makeSolidPng(16, 16, [0, 0, 0, 255]);
    const b = makeSolidPng(16, 12, [0, 0, 0, 255]);
    const { result, diffPng } = comparePngs({ baseline: a, candidate: b });
    expect(result.pass).toBe(false);
    expect(result.error).toBe('dimension_mismatch');
    expect(diffPng).toBeNull();
  });
});
