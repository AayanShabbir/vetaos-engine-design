import { useRef, type KeyboardEvent } from 'react';
import chamferStyles from './chamfer.module.css';
import styles from './Segmented.module.css';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  testId?: string;
  disabled?: boolean;
}

export interface SegmentedProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  variant?: 'pill' | 'inset' | 'hud';
  roleMode?: 'tablist' | 'radiogroup';
  loading?: boolean;
  emptyText?: string;
  error?: string;
  testId?: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  variant = 'pill',
  roleMode = 'tablist',
  loading = false,
  emptyText = 'No options.',
  error,
  testId,
}: SegmentedProps<T>) {
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  if (loading) {
    return (
      <div className={styles.skeletonWrap} aria-busy="true" data-testid={testId}>
        <span className={chamferStyles.skeleton} style={{ width: '180px', height: '32px' }} />
      </div>
    );
  }

  if (error) {
    return (
      <p className={chamferStyles.errorNote} role="alert" data-testid={testId}>
        {error}
      </p>
    );
  }

  if (options.length === 0) {
    return (
      <p className={chamferStyles.emptyNote} data-testid={testId}>
        {emptyText}
      </p>
    );
  }

  const moveFocus = (nextIdx: number) => {
    const enabled = options
      .map((o, i) => ({ o, i }))
      .filter(({ o }) => !o.disabled);
    if (enabled.length === 0) return;
    let targetIdx = nextIdx;
    const firstEnabled = enabled[0];
    if (options[targetIdx]?.disabled && firstEnabled) {
      targetIdx = firstEnabled.i;
    }
    const opt = options[targetIdx];
    if (opt && !opt.disabled) {
      onChange(opt.value);
      btnRefs.current[targetIdx]?.focus();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveFocus((idx + 1) % options.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveFocus((idx - 1 + options.length) % options.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      moveFocus(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      moveFocus(options.length - 1);
    }
  };

  const count = options.length;

  return (
    <div
      className={[styles.root, styles[variant]].join(' ')}
      role={roleMode}
      aria-label={ariaLabel}
      data-testid={testId}
    >
      <span
        className={styles.indicator}
        aria-hidden="true"
        style={{
          width: `calc((100% - 8px) / ${count})`,
          transform: `translateX(${selectedIndex * 100}%)`,
        }}
      />
      {options.map((opt, idx) => {
        const isSelected = opt.value === value;
        const roleProps =
          roleMode === 'tablist'
            ? { role: 'tab' as const, 'aria-selected': isSelected }
            : { role: 'radio' as const, 'aria-checked': isSelected };
        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            disabled={opt.disabled}
            tabIndex={isSelected ? 0 : -1}
            className={[styles.option, isSelected ? styles.active : ''].filter(Boolean).join(' ')}
            data-testid={opt.testId}
            onClick={() => {
              if (!opt.disabled) onChange(opt.value);
            }}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            {...roleProps}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
