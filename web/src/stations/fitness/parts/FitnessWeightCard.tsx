import { Chart } from '../../../components/Chart';
import { useDomains } from '../../../data/domainsStore';
import { INITIAL_FITDAYS_METRICS, fitnessWeightPoints } from '../../../data/fitness';
import { CHART_PALETTE } from '../../../tokens/palette';
import styles from '../FitnessStation.module.css';
import planet from '../FitnessPlanet.module.css';
import { FitnessCard } from './FitnessCard';
import { FitnessRangeControl } from './FitnessRangeControl';

export function FitnessWeightCard({ now }: { now: Date }) {
  const { fitnessWeightRange } = useDomains();
  const points = fitnessWeightPoints(fitnessWeightRange, now, INITIAL_FITDAYS_METRICS.weightLbs);

  return (
    <FitnessCard
      title="Weight"
      className={`${styles.fitnessWeight} ${planet.fitnessChartCard} fitness-weight`}
      headRight={<FitnessRangeControl />}
    >
      <div className={`${styles.fitnessChart} fitness-chart`} data-chart="weight">
        <Chart
          spec={{
            kind: 'svg-line',
            label: 'Weight',
            unit: 'lb',
            labels: points.map((point) => point.label),
            values: points.map((point) => point.lb),
            accent: CHART_PALETTE.appleTeal,
            digits: 1,
            fill: true,
            nice: true,
          }}
          hideSummary
          classNames={{ frame: `${styles.chartFrame} chart-frame` }}
        />
      </div>
    </FitnessCard>
  );
}
