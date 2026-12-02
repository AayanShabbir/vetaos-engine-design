import { Chart } from '../../../components/Chart';
import {
  moneyTickLabel,
  type MoneyQuote,
  type MoneyRange,
  type MoneySeriesResult,
} from '../../../data/money';
import { CHART_PALETTE } from '../../../tokens/palette';
import styles from '../MoneyStation.module.css';

export function MoneyPriceChart({
  quote,
  range,
  series,
}: {
  quote: MoneyQuote;
  range: MoneyRange;
  series: MoneySeriesResult;
}) {
  return (
    <div className={`${styles.moneyChartSlot} money-chart-slot`}>
      <div
        className={`${styles.moneyChart} money-chart`}
        data-chart="price"
        data-symbol={quote.symbol}
        data-range={range}
      >
        <Chart
          spec={{
            kind: 'price',
            label: `${quote.symbol} price`,
            times: series.times,
            values: series.values,
            prevClose: series.prevClose,
            ticks: series.ticks,
            accent: series.pct < 0 ? CHART_PALETTE.appleRed : CHART_PALETTE.appleGreen,
            digits: 2,
            tickLabel: (ts) => moneyTickLabel(ts, range),
          }}
          hideSummary
          classNames={{
            frame: `${styles.chartFrame} chart-frame`,
            plot: `${styles.chartPlot} chart-plot`,
          }}
        />
      </div>
    </div>
  );
}
