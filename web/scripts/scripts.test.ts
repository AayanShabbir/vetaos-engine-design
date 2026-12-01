import { describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';
import {
  detectNestedRadiusViolations,
  detectUnequalGaps,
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
  it('computes concentric inner radius clamped at 0', () => {
    expect(innerRadius(16, 6)).toBe(10);
    expect(innerRadius(12, 12)).toBe(0);
    expect(innerRadius(8, 12)).toBe(0);
  });

  it('passes concentric nested boxes within 2px tolerance', () => {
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
        rect: { x: 8, y: 8, width: 184, height: 104 },
        borderRadius: '8px',
      },
    ];
    expect(detectNestedRadiusViolations(boxes)).toEqual([]);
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
  it('parses render.ts defaults including fixed clock and validates errors', () => {
    const opts = parseRenderArgs(['--url', 'http://127.0.0.1:4173/life', '--out', '/tmp/r']);
    expect(opts.clock).toBe(DEFAULT_CLOCK);
    expect(opts.viewports).toEqual([{ width: 1440, height: 900 }]);
    expect(opts.routeName).toBe('life');

    const noClock = parseRenderArgs([
      '--url',
      'http://127.0.0.1:4173/life',
      '--out',
      '/tmp/r',
      '--clock',
      'off',
    ]);
    expect(noClock.clock).toBeNull();

    expect(() =>
      parseRenderArgs(['--url', 'http://127.0.0.1:4173/life', '--out', '/tmp/r', '--clock', 'not-a-date']),
    ).toThrow(/Invalid --clock/);
  });

  it('parses eyecheck.ts flags including fixed clock and self-compare', () => {
    const opts = parseEyecheckArgs([
      '--url',
      'http://127.0.0.1:4173/life',
      '--out',
      '/tmp/e',
      '--self-compare',
      '--viewport',
      '1920x1080',
    ]);
    expect(opts.clock).toBe(DEFAULT_CLOCK);
    expect(opts.selfCompare).toBe(true);
    expect(opts.viewport).toEqual({ width: 1920, height: 1080 });

    expect(() => parseEyecheckArgs(['--url', 'http://127.0.0.1:4173/life'])).toThrow(
      /Missing required --out/,
    );
  });

  it('parses parity.ts flags and rejects malformed masks', () => {
    const opts = parseParityArgs([
      '--baseline',
      'a.png',
      '--candidate',
      'b.png',
      '--out',
      'out',
      '--mask',
      '0,0,10,10; 20,20,5,5',
      '--max-diff-pct',
      '1.5',
    ]);
    expect(opts.masks).toEqual([
      { x: 0, y: 0, w: 10, h: 10 },
      { x: 20, y: 20, w: 5, h: 5 },
    ]);
    expect(opts.maxDiffPct).toBe(1.5);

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
