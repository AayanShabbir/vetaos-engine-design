import chamferStyles from './chamfer.module.css';
import styles from './StatusChip.module.css';

export type StatusChipStatus = 'working' | 'idle' | 'attention' | 'offline';

export interface StatusChipProps {
  status?: StatusChipStatus;
  label?: string;
  chamfer?: 'sm' | 'none';
  className?: string;
  testId?: string;
}

const DEFAULT_LABELS: Record<StatusChipStatus, string> = {
  working: 'Working',
  idle: 'Idle',
  attention: 'Attention',
  offline: 'Offline',
};

const MARK_CLASS: Record<StatusChipStatus, string | undefined> = {
  working: styles.dot,
  idle: styles.ring,
  attention: styles.triangle,
  offline: styles.slash,
};

const STATE_CLASS: Record<StatusChipStatus, string | undefined> = {
  working: styles.isWorking,
  idle: styles.isIdle,
  attention: styles.isAttention,
  offline: styles.isOffline,
};

export function StatusChip({
  status,
  label,
  chamfer = 'sm',
  className,
  testId,
}: StatusChipProps) {
  const classes = [
    styles.chip,
    chamfer === 'sm' ? `${chamferStyles.chamfer} ${chamferStyles.chSm}` : '',
    status ? STATE_CLASS[status] : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} data-testid={testId}>
      {status ? <i className={`${styles.mark} ${MARK_CLASS[status]}`} aria-hidden="true" /> : null}
      {label ?? (status ? DEFAULT_LABELS[status] : '')}
    </span>
  );
}
