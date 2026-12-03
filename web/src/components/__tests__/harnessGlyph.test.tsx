import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HarnessSprite } from '../HarnessSprite';
import { HARNESS_MARKS } from '../harnessMarks';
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
});
