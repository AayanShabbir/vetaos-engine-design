import styles from './NotchMeter.module.css';

export interface NotchMeterProps {
  pctInput: number | string;
  holoStatus?: string;
  roleClass?: string;
  harnessId?: string | null;
  variant?: 'default' | 'compact' | 'matrix';
}

export function NotchMeter({
  pctInput,
  holoStatus = 'idle',
  roleClass = 'root',
  harnessId = null,
  variant = 'default',
}: NotchMeterProps) {
  const pct = Math.max(0, Math.min(100, Number.parseInt(String(pctInput || '0'), 10) || 0));
  let litCount = Math.round((pct / 100) * 12);
  if (pct > 0 && litCount === 0) litCount = 1;

  const variantClass =
    variant === 'compact' ? styles.compact : variant === 'matrix' ? styles.matrix : '';

  return (
    <span
      className={`hv-notch-meter ${styles.meter} ${variantClass}`.trim()}
      role="img"
      data-role={roleClass || 'root'}
      data-harness={harnessId || undefined}
      data-holo-status={holoStatus || 'idle'}
      aria-label={`${litCount} of 12 context notches (${pct}%)`}
    >
      {Array.from({ length: 12 }, (_, idx) => {
        const lit = idx + 1 <= litCount;
        const cls = [
          'hv-notch',
          styles.notch,
          lit ? `is-lit ${styles.isLit}` : '',
          lit ? (holoStatus === 'attention' ? `is-warn ${styles.isWarn}` : `is-role ${styles.isRole}`) : '',
        ]
          .filter(Boolean)
          .join(' ');
        return <span key={idx} className={cls} />;
      })}
    </span>
  );
}
