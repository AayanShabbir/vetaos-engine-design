import type { HTMLAttributes, KeyboardEvent } from 'react';
import chamferStyles from './chamfer.module.css';
import styles from './Card.module.css';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'card' | 'tile' | 'task' | 'select' | 'apple';
  chamfer?: 'sm' | 'md' | 'lg' | 'xl' | 'none';
  selected?: boolean;
  bright?: boolean;
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  error?: string | boolean;
  interactive?: boolean;
  testId?: string;
}

const CHAMFER_CLASS: Record<'sm' | 'md' | 'lg' | 'xl', string | undefined> = {
  sm: chamferStyles.chSm,
  md: chamferStyles.chMd,
  lg: chamferStyles.chLg,
  xl: chamferStyles.chXl,
};

export function Card({
  variant = 'card',
  chamfer = variant === 'apple' ? 'none' : variant === 'select' ? 'md' : 'lg',
  selected = false,
  bright = false,
  loading = false,
  empty = false,
  emptyText = 'No items yet.',
  error,
  interactive = false,
  testId,
  className,
  onClick,
  onKeyDown,
  children,
  ...rest
}: CardProps) {
  const classes = [
    styles.base,
    styles[variant],
    chamfer !== 'none' ? `${chamferStyles.chamfer} ${CHAMFER_CLASS[chamfer]}` : '',
    selected ? `${chamferStyles.isSelected} ${styles.isSelected}` : '',
    bright ? chamferStyles.isBright : '',
    interactive ? styles.interactive : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (!e.defaultPrevented && interactive && onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
    }
  };

  let content = children;
  if (loading) {
    content = (
      <div className={styles.skeletonWrap} aria-busy="true">
        <span className={chamferStyles.skeleton} style={{ width: '60%' }} />
        <span className={chamferStyles.skeleton} style={{ width: '40%', marginTop: 'var(--space-1)' }} />
      </div>
    );
  } else if (error) {
    content = (
      <p className={chamferStyles.errorNote}>
        {typeof error === 'string' ? error : 'Failed to load. Retry.'}
      </p>
    );
  } else if (empty) {
    content = <p className={chamferStyles.emptyNote}>{emptyText}</p>;
  }

  return (
    <div
      className={classes}
      tabIndex={interactive ? 0 : rest.tabIndex}
      role={interactive ? rest.role ?? 'button' : rest.role}
      aria-pressed={interactive && selected ? true : rest['aria-pressed']}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      data-testid={testId}
      {...rest}
    >
      {content}
    </div>
  );
}
