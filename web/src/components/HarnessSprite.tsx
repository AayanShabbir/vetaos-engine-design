import { useRef, type CSSProperties } from 'react';
import { HARNESS_MARKS, type MarkShape } from './harnessMarks';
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
  const mark = HARNESS_MARKS[harnessId];
  if (!mark) return null;
  const fill = { '--sprite-fill': `var(--hv-harness-${harnessId}, var(--hv-text-primary))` } as CSSProperties;
  const [[lx, ly], [rx, ry]] = mark.eyes;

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
          <g transform="translate(12 3)">
            <g className={styles.mark}>{mark.shapes.map(renderShape)}</g>
            <g className={styles.eyesOpen}>
              <circle cx={lx} cy={ly} r={1.6} />
              <circle cx={rx} cy={ry} r={1.6} />
            </g>
            <g className={styles.eyesClosed}>
              <path d={`M${lx - 1.6} ${ly}h3.2M${rx - 1.6} ${ry}h3.2`} />
            </g>
          </g>
        </g>
      </g>
      <path className={styles.pad} d="M14 33H34L40 38L34 43H14L8 38Z" />
    </svg>
  );
}
