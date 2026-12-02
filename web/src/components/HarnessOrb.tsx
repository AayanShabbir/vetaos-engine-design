import type { CSSProperties } from 'react';
import type { HarnessSpec } from '../data/harnesses';
import styles from './HarnessOrb.module.css';

export interface HarnessOrbProps {
  harness: HarnessSpec;
  status?: 'idle' | 'thinking' | 'error' | 'offline' | 'working' | 'attention';
  size?: 16 | 20 | 32 | 64;
  className?: string;
  testId?: string;
}

export function statusToOrbState(status?: string): 'idle' | 'thinking' | 'error' {
  const value = String(status || 'idle').toLowerCase();
  if (value === 'running' || value === 'working' || value === 'thinking') return 'thinking';
  if (value === 'error' || value === 'failed' || value === 'attention') return 'error';
  return 'idle';
}

function markPx(size: number): number {
  if (size >= 64) return 40;
  if (size <= 20) return Math.round(size * 0.625);
  return 20;
}

export function HarnessOrb({
  harness,
  status = 'idle',
  size = 32,
  className,
  testId,
}: HarnessOrbProps) {
  const state = statusToOrbState(status);
  const px = size >= 64 ? 64 : size <= 20 ? size : 32;
  const logo = markPx(px);
  const isOffline = String(status).toLowerCase() === 'offline';

  const stateClass =
    state === 'thinking' ? styles.isThinking : state === 'error' ? styles.isError : styles.isIdle;
  const sizeClass = px === 64 ? styles.is64 : px <= 20 ? styles.isSmall : styles.is32;

  const styleVars = {
    '--orb-size': `${px}px`,
    '--orb-mark-size': `${logo}px`,
  } as CSSProperties;

  return (
    <span
      className={[
        styles.orb,
        stateClass,
        sizeClass,
        harness.disc ? styles.hasDisc : '',
        isOffline ? styles.isOffline : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={styleVars}
      data-harness={harness.id}
      data-state={state}
      data-size={String(px)}
      role="img"
      aria-label={`${harness.name}, ${state}${harness.gap ? ', monogram gap' : ''}${harness.disc ? ', light disc' : ''}`}
      data-testid={testId}
    >
      <svg className={styles.ring} viewBox="0 0 48 48" aria-hidden="true">
        <circle className={styles.track} cx="24" cy="24" r="18" />
        <circle className={styles.arc} cx="24" cy="24" r="18" />
      </svg>
      <span className={styles.disc} aria-hidden="true" />
      <img
        className={styles.mark}
        src={harness.src}
        alt=""
        width={logo}
        height={logo}
        decoding="sync"
      />
    </span>
  );
}
