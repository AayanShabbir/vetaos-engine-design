import type { ReactNode } from 'react';
import styles from '../MoneyStation.module.css';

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
    <section className={`${styles.moneyCard} money-card${className ? ` ${className}` : ''}`}>
      <h2 className={`${styles.moneyCardTitle} money-card-title`}>{title}</h2>
      {children}
    </section>
  );
}
