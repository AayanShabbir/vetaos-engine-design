import type { ReactNode } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import styles from '../FitnessStation.module.css';

export interface FitnessCardProps {
  id?: string;
  title: string;
  className?: string;
  ariaLabel?: string;
  headRight?: ReactNode;
  children: ReactNode;
}

export function FitnessCard({
  id,
  title,
  className,
  ariaLabel,
  headRight,
  children,
}: FitnessCardProps) {
  return (
    <section
      id={id}
      className={`${chamferStyles.chamfer} ${chamferStyles.chLg} ${styles.fitnessCard} fitness-card${className ? ` ${className}` : ''}`}
      aria-label={ariaLabel}
    >
      <div className={`${styles.fitnessCardHead} fitness-card-head`}>
        <h2 className={`${styles.fitnessCardTitle} fitness-card-title`}>{title}</h2>
        {headRight}
      </div>
      {children}
    </section>
  );
}
