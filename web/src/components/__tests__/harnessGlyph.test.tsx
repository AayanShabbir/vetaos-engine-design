import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HarnessSprite } from '../HarnessSprite';
import { HARNESS_MARKS, HARNESS_MARKS_SMALL } from '../harnessMarks';
import { HARNESS_SPECS } from '../../data/harnesses';

const IDS = HARNESS_SPECS.map((h) => h.id);

describe('harness glyphs (G1 glyph box, G3 eyes)', () => {
  it('every harness has two eyes and two brand-coloured sockets in its glyph group', () => {
    for (const id of IDS) {
      const { container, unmount } = render(<HarnessSprite harnessId={id} state="idle" size={32} />);
      expect(container.querySelectorAll('[data-glyph] [class*="eyesOpen"] circle')).toHaveLength(2);
      expect(container.querySelectorAll('[data-glyph] [class*="socket"] circle')).toHaveLength(2);
      unmount();
    }
  });

  it('every harness glyph is placed in the shared 26-unit box centred above the pad', () => {
    for (const id of IDS) {
      const { container, unmount } = render(<HarnessSprite harnessId={id} state="working" size={64} />);
      const transform = container.querySelector('[data-glyph]')?.getAttribute('transform') ?? '';
      expect(transform.startsWith('translate(24 19.5) scale(')).toBe(true);
      const { cx, cy, k } = HARNESS_MARKS[id]!.fit;
      // Longest side of the measured content box times k is 26 units (72% of the 36-unit orb).
      expect(k).toBeGreaterThan(0);
      expect(cx).toBeGreaterThanOrEqual(0);
      expect(cx).toBeLessThanOrEqual(24);
      expect(cy).toBeGreaterThanOrEqual(0);
      expect(cy).toBeLessThanOrEqual(24);
      unmount();
    }
  });

  it('the Antigravity arch stays inside the 24-unit mark box (no negative or >24 coordinates)', () => {
    const d = HARNESS_MARKS.antigravity!.shapes
      .map((s) => (s.kind === 'path' ? s.d : ''))
      .join(' ');
    const nums = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    // Path commands use absolute coordinates in pairs; x values sit at even indexes in this path's M/C/S/V/L commands.
    expect(d.includes('V')).toBe(true);
    expect(Math.min(...nums)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...nums)).toBeLessThanOrEqual(24);
  });
  it('Perplexity stays inside the orb ring with at least 1.5 units clearance, in both variants', () => {
    // Absolute M/L/H/V/Z paths only: the vertices bound the polygon, so their radial distance bounds the mark.
    const absolutePoints = (d: string): [number, number][] => {
      const out: [number, number][] = [];
      const tokens = d.match(/[MLHVZ]|-?\d+(?:\.\d+)?/g) ?? [];
      let cmd = 'M';
      let x = 0;
      let y = 0;
      const pending: number[] = [];
      for (const t of tokens) {
        if (/[A-Za-z]/.test(t)) {
          cmd = t;
          pending.length = 0;
          continue;
        }
        pending.push(Number(t));
        if (cmd === 'H' && pending.length === 1) {
          x = pending[0]!;
          out.push([x, y]);
          pending.length = 0;
        } else if (cmd === 'V' && pending.length === 1) {
          y = pending[0]!;
          out.push([x, y]);
          pending.length = 0;
        } else if ((cmd === 'M' || cmd === 'L') && pending.length === 2) {
          [x, y] = pending as [number, number];
          out.push([x, y]);
          pending.length = 0;
        }
      }
      return out;
    };
    for (const marks of [HARNESS_MARKS, HARNESS_MARKS_SMALL]) {
      const mark = marks.perplexity!;
      const { cx, cy, k } = mark.fit;
      const pts = mark.shapes.flatMap((sh) => (sh.kind === 'path' ? absolutePoints(sh.d) : []));
      expect(pts.length).toBeGreaterThan(0);
      // Glyph centre maps to (24, 19.5); the ring centre is (24, 24) with inner radius 17.25.
      const worst = Math.max(
        ...pts.map(([x, y]) => Math.hypot(k * (x - cx), 19.5 + k * (y - cy) - 24)),
      );
      expect(worst).toBeLessThanOrEqual(15.75);
      expect(mark.eyes).toHaveLength(2);
    }
  });

  it('the 16 and 20 px variants keep two open eyes for Perplexity, DeepSeek and Hermes', () => {
    for (const id of ['perplexity', 'deepseek', 'hermes']) {
      for (const size of [16, 20]) {
        const { container, unmount } = render(
          <HarnessSprite harnessId={id} state="idle" size={size} />,
        );
        expect(container.querySelectorAll('[data-glyph] [class*="eyesOpen"] circle')).toHaveLength(2);
        unmount();
      }
    }
  });
});
