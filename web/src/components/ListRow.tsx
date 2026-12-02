import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import chamferStyles from './chamfer.module.css';
import styles from './ListRow.module.css';

export interface ListRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  meta?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  surface?: 'hud' | 'apple';
  chamfer?: 'sm' | 'md' | 'none';
  selected?: boolean;
  bright?: boolean;
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  error?: string;
  interactive?: boolean;
  onSelect?: () => void;
  testId?: string;
}

const CHAMFER_CLASS: Record<'sm' | 'md', string | undefined> = {
  sm: chamferStyles.chSm,
  md: chamferStyles.chMd,
};

export function ListRow({
  title,
  meta,
  leading,
  trailing,
  surface = 'hud',
  chamfer = surface === 'hud' ? 'md' : 'none',
  selected = false,
  bright = false,
  loading = false,
  empty = false,
  emptyText = 'No rows match.',
  error,
  interactive,
  onSelect,
  testId,
  className,
  onClick,
  onKeyDown,
  children,
  ...rest
}: ListRowProps) {
  const isInteractive = interactive ?? Boolean(onSelect);
  const classes = [
    styles.row,
    surface === 'apple' ? styles.apple : styles.hud,
    chamfer !== 'none' ? `${chamferStyles.chamfer} ${CHAMFER_CLASS[chamfer]}` : '',
    selected ? `${chamferStyles.isSelected} ${styles.isSelected}` : '',
    bright ? chamferStyles.isBright : '',
    isInteractive ? styles.interactive : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(e);
    if (!e.defaultPrevented) {
      onSelect?.();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (!e.defaultPrevented && isInteractive && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onSelect?.();
    }
  };

  let body: ReactNode = children;
  if (loading) {
    body = (
      <>
        <span className={chamferStyles.skeleton} style={{ width: '45%' }} />
        <span className={styles.meta}>Loading</span>
      </>
    );
  } else if (error) {
    body = <span className={chamferStyles.errorNote}>{error}</span>;
  } else if (empty) {
    body = <span className={chamferStyles.emptyNote}>{emptyText}</span>;
  } else if (title !== undefined || meta !== undefined || leading !== undefined || trailing !== undefined) {
    body = (
      <>
        {leading}
        {title !== undefined ? <span className={styles.title}>{title}</span> : null}
        {meta !== undefined ? <span className={`${styles.meta} num`}>{meta}</span> : null}
        {trailing}
      </>
    );
  }

  return (
    <div
      className={classes}
      role={isInteractive ? rest.role ?? 'button' : rest.role}
      tabIndex={isInteractive ? 0 : rest.tabIndex}
      aria-selected={selected || undefined}
      onClick={isInteractive || onClick ? handleClick : undefined}
      onKeyDown={isInteractive || onKeyDown ? handleKeyDown : undefined}
      data-testid={testId}
      {...rest}
    >
      {body}
    </div>
  );
}
