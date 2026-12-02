import type { ButtonHTMLAttributes } from 'react';
import chamferStyles from './chamfer.module.css';
import styles from './Button.module.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  surface?: 'hud' | 'apple';
  chamfer?: 'sm' | 'md' | 'none';
  size?: 'sm' | 'md';
  pill?: boolean;
  bright?: boolean;
  loading?: boolean;
  error?: boolean;
  active?: boolean;
  testId?: string;
}

const CHAMFER_CLASS: Record<'sm' | 'md', string | undefined> = {
  sm: chamferStyles.chSm,
  md: chamferStyles.chMd,
};

export function Button({
  variant = 'secondary',
  surface = 'hud',
  chamfer = surface === 'hud' ? 'md' : 'none',
  size = 'md',
  pill = false,
  bright = false,
  loading = false,
  error = false,
  active = false,
  testId,
  className,
  disabled,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    styles.btn,
    styles[variant],
    surface === 'apple' ? styles.apple : styles.hud,
    size === 'sm' ? styles.sm : '',
    pill ? styles.pill : '',
    chamfer !== 'none' ? `${chamferStyles.chamfer} ${CHAMFER_CLASS[chamfer]}` : '',
    bright ? chamferStyles.isBright : '',
    loading ? styles.isLoading : '',
    error ? styles.isError : '',
    active ? styles.isActive : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-testid={testId}
      {...rest}
    >
      {children}
    </button>
  );
}
