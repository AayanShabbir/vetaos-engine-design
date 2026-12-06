import { useEffect, useState } from 'react';
import { Chart } from '../../../components/Chart';
import {
  DEMO_FITNESS_MOVE_GOAL,
  DEMO_FITNESS_WEEK,
  fitnessTodayIndex,
} from '../../../data/fitness';
import styles from '../FitnessStation.module.css';
import planet from '../FitnessPlanet.module.css';
import { FitnessCard } from './FitnessCard';

const COMPACT_TICKS = [0, 400, 800];
const FULL_TICKS = [0, 200, 400, 600, 800];
const TOTAL_WEEK_KCAL = DEMO_FITNESS_WEEK.reduce((sum, day) => sum + day.kcal, 0);

function isCompactHeight(): boolean {
  return typeof window !== 'undefined' && window.innerHeight <= 700;
}

export function FitnessMoveCard({ now }: { now: Date }) {
  const [compact, setCompact] = useState(isCompactHeight);

  useEffect(() => {
    const onResize = () => setCompact(isCompactHeight());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <FitnessCard
      title="Weekly Move"
      className={`${styles.fitnessMove} ${planet.fitnessChartCard} fitness-move`}
      headRight={
        <span className={`${styles.fitnessCardMeta} fitness-card-meta`}>
          <span>{`TOTAL ${TOTAL_WEEK_KCAL.toLocaleString('en-US')} kcal`}</span>
        </span>
      }
    >
      <div className={`${styles.fitnessChart} fitness-chart`} data-chart="move">
        <Chart
          spec={{
            kind: 'bar',
            label: 'Weekly Move',
            unit: 'kcal',
            labels: DEMO_FITNESS_WEEK.map((day) => day.label),
            values: DEMO_FITNESS_WEEK.map((day) => day.kcal),
            accent: 'var(--hv-accent)',
            hud: true,
            goal: DEMO_FITNESS_MOVE_GOAL,
            ticks: compact ? COMPACT_TICKS : FULL_TICKS,
            highlightIndex: fitnessTodayIndex(now),
            nice: true,
            fill: true,
          }}
          hideSummary
          classNames={{ frame: `${styles.chartFrame} chart-frame` }}
        />
      </div>
    </FitnessCard>
  );
}
