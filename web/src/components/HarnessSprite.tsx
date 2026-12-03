import { useRef, type CSSProperties } from 'react';
import { HARNESS_MARKS, HARNESS_MARKS_SMALL, type MarkShape } from './harnessMarks';
import { useSpritePlayback } from './useSpritePlayback';
import styles from './HarnessSprite.module.css';

export type SpriteState = 'working' | 'idle' | 'attention' | 'offline';

export interface HarnessSpriteProps {
  harnessId: string;
  state: SpriteState;
  size?: number;
  x?: number;
  y?: number;
  className?: string;
}

function renderShape(shape: MarkShape, i: number) {
  if (shape.kind === 'path') {
    return <path key={i} d={shape.d} fillRule={shape.evenodd ? 'evenodd' : undefined} />;
  }
  if (shape.kind === 'rect') {
    return <rect key={i} x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.rx} />;
  }
  return <circle key={i} cx={shape.cx} cy={shape.cy} r={shape.r} />;
}

// One renderer for all nine harnesses: the mark, two eyes and a HUD pad.
// Motion is CSS-only (stepped keyframes); the shared hook pauses it offscreen or when hidden.
export function HarnessSprite({ harnessId, state, size = 32, x, y, className }: HarnessSpriteProps) {
  const ref = useRef<SVGSVGElement>(null);
  useSpritePlayback(ref);
  // 16 and 20 px use the simplified small-size variant where one exists (same renderer, same glyph box).
  const mark = (size <= 20 && HARNESS_MARKS_SMALL[harnessId]) || HARNESS_MARKS[harnessId];
  if (!mark) return null;
  const fill = { '--sprite-fill': `var(--hv-harness-${harnessId}, var(--hv-text-primary))` } as CSSProperties;
  const [[lx, ly], [rx, ry]] = mark.eyes;
  // One glyph box for every harness: content centred at (24, 19.5), scaled so its longest side is 26 units (72% of the 36-unit orb).
  const { cx, cy, k } = mark.fit;
  const fit = `translate(24 19.5) scale(${k}) translate(${-cx} ${-cy})`;

  return (
    <svg
      ref={ref}
      className={[styles.sprite, className ?? ''].filter(Boolean).join(' ')}
      style={fill}
      data-state={state}
      data-harness-sprite={harnessId}
      viewBox="0 0 48 48"
      width={size}
      height={size}
      x={x}
      y={y}
      aria-hidden="true"
      focusable="false"
    >
      <g className={styles.reactor}>
        <g className={styles.body}>
          <g transform={fit} data-glyph="">
            <g className={styles.mark}>{mark.shapes.map(renderShape)}</g>
            {/* Brand-coloured socket behind each eye, so the eye reads on any mark. */}
            <g className={styles.socket}>
              <circle cx={lx} cy={ly} r={3.4} />
              <circle cx={rx} cy={ry} r={3.4} />
            </g>
            <g className={styles.eyesOpen}>
              <circle cx={lx} cy={ly} r={2.2} />
              <circle cx={rx} cy={ry} r={2.2} />
            </g>
            <g className={styles.eyesClosed}>
              <path d={`M${lx - 2.2} ${ly}h4.4M${rx - 2.2} ${ry}h4.4`} />
            </g>
          </g>
        </g>
      </g>
      <path className={styles.pad} d="M14 33H34L40 38L34 43H14L8 38Z" />
    </svg>
  );
}
