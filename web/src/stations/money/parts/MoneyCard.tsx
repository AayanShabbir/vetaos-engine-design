import type { CSSProperties, ReactNode } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import styles from '../MoneyStation.module.css';

const CUT_MD = { '--cut': 'var(--hv-chamfer-md)' } as CSSProperties;

export function MoneyCard({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`${chamferStyles.chamfer} ${styles.moneyCard} money-card${className ? ` ${className}` : ''}`} style={CUT_MD}>
      <h2 className={`${styles.moneyCardTitle} money-card-title`}>{title}</h2>
      {children}
    </section>
  );
}
