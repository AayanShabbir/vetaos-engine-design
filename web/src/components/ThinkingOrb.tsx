import styles from './ThinkingOrb.module.css';

export interface ThinkingOrbProps {
  state: 'idle' | 'thinking' | 'alert';
  size?: 24 | 40;
  ariaLabel?: string;
  decorative?: boolean;
  className?: string;
  testId?: string;
}

const STATE_CLASS = {
  idle: styles.isIdle,
  thinking: styles.isThinking,
  alert: styles.isAlert,
} as const;

export function ThinkingOrb({
  state,
  size = 40,
  ariaLabel,
  decorative = false,
  className,
  testId,
}: ThinkingOrbProps) {
  const outerStroke = state === 'alert' ? 'var(--hv-status-attention)' : 'var(--hv-accent)';

  return (
    <span
      className={[styles.orb, size === 24 ? styles.sm : '', STATE_CLASS[state], className ?? '']
        .filter(Boolean)
        .join(' ')}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : ariaLabel ?? state}
      aria-hidden={decorative || undefined}
      data-testid={testId}
    >
      <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
        <circle
          className={`${styles.spriteRing} ${styles.spriteRingOuter}`}
          cx="16"
          cy="16"
          r="13"
          fill="none"
          stroke={outerStroke}
          strokeWidth="1.5"
        />
        <circle
          className={styles.spriteRing}
          cx="16"
          cy="16"
          r="8"
          fill="none"
          stroke="var(--hv-fringe-magenta)"
          strokeWidth="1"
        />
        <circle className={styles.spriteCore} cx="16" cy="16" r="2.4" fill="var(--hv-text-primary)" />
      </svg>
    </span>
  );
}
