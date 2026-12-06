import { Chart } from '../../../components/Chart';
import {
  DEMO_FITNESS_MOVE_GOAL,
  DEMO_FITNESS_WEEK,
  fitnessTodayIndex,
} from '../../../data/fitness';
import { CHART_PALETTE } from '../../../tokens/palette';
import styles from '../FitnessStation.module.css';
import planet from '../FitnessPlanet.module.css';
import { FitnessCard } from './FitnessCard';

export function FitnessMoveCard({ now }: { now: Date }) {
  return (
    <FitnessCard
      title="Weekly Move"
      className={`${styles.fitnessMove} ${planet.fitnessChartCard} fitness-move`}
      headRight={
        <span className={`${styles.fitnessCardMeta} fitness-card-meta`}>
          <span>kcal</span>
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
            accent: CHART_PALETTE.ringColors[0],
            goal: DEMO_FITNESS_MOVE_GOAL,
            ticks: [0, 200, 400, 600, 800],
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
