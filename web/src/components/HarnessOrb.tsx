import type { CSSProperties } from 'react';
import type { HarnessSpec } from '../data/harnesses';
import { HarnessSprite, type SpriteState } from './HarnessSprite';
import styles from './HarnessOrb.module.css';

export interface HarnessOrbProps {
  harness: HarnessSpec;
  status?: 'idle' | 'thinking' | 'error' | 'offline' | 'working' | 'attention';
  size?: 16 | 20 | 32 | 64;
  className?: string;
  testId?: string;
}

// Boundary mapping: thinking/running → working, error/failed → attention.
export function toSpriteState(status?: string): SpriteState {
  const value = String(status || 'idle').toLowerCase();
  if (value === 'running' || value === 'working' || value === 'thinking') return 'working';
  if (value === 'error' || value === 'failed' || value === 'attention') return 'attention';
  if (value === 'offline') return 'offline';
  return 'idle';
}

export function statusToOrbState(status?: string): 'idle' | 'thinking' | 'error' {
  const state = toSpriteState(status);
  if (state === 'working') return 'thinking';
  if (state === 'attention') return 'error';
  return 'idle';
}

export function HarnessOrb({
  harness,
  status = 'idle',
  size = 32,
  className,
  testId,
}: HarnessOrbProps) {
  const state = toSpriteState(status);
  const px = size >= 64 ? 64 : size <= 20 ? size : 32;

  const stateClass =
    state === 'working' ? styles.isThinking : state === 'attention' ? styles.isError : styles.isIdle;
  const sizeClass = px === 64 ? styles.is64 : px <= 20 ? styles.isSmall : styles.is32;

  const styleVars = {
    '--orb-size': `${px}px`,
  } as CSSProperties;

  return (
    <span
      className={[
        styles.orb,
        stateClass,
        sizeClass,
        harness.disc ? styles.hasDisc : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={styleVars}
      data-harness={harness.id}
      data-state={state}
      data-size={String(px)}
      role="img"
      aria-label={`${harness.name}, ${state}`}
      data-testid={testId}
    >
      <svg className={styles.ring} viewBox="0 0 48 48" aria-hidden="true">
        <circle className={styles.track} cx="24" cy="24" r="18" />
        <circle className={styles.arc} cx="24" cy="24" r="18" />
      </svg>
      <span className={styles.disc} aria-hidden="true" />
      <HarnessSprite harnessId={harness.id} state={state} size={px} />
    </span>
  );
}
