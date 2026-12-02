import { useId } from 'react';
import styles from './Switch.module.css';

export interface SwitchProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  subtitle?: string;
  surface?: 'apple' | 'hud';
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  testId?: string;
}

export function Switch({
  id,
  checked,
  onChange,
  label,
  subtitle,
  surface = 'apple',
  disabled = false,
  loading = false,
  error,
  testId,
}: SwitchProps) {
  const autoId = useId();
  const switchId = id ?? autoId;
  const isDisabled = disabled || loading;

  return (
    <div className={styles.wrap} data-surface={surface}>
      <div className={styles.row}>
        <div className={styles.copy}>
          <label htmlFor={switchId} className={styles.label}>
            {label}
          </label>
          {subtitle ? <span className={styles.subtitle}>{subtitle}</span> : null}
        </div>
        <button
          id={switchId}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={label}
          aria-busy={loading || undefined}
          disabled={isDisabled}
          className={[
            styles.track,
            surface === 'hud' ? styles.hud : styles.apple,
            checked ? styles.checked : '',
            loading ? styles.loading : '',
          ]
            .filter(Boolean)
            .join(' ')}
          data-testid={testId}
          onClick={() => {
            if (!isDisabled) onChange(!checked);
          }}
        >
          <span className={styles.knob} aria-hidden="true" />
        </button>
      </div>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
