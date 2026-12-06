import { Chart } from '../../../components/Chart';
import {
  moneyTickLabel,
  type MoneyQuote,
  type MoneyRange,
  type MoneySeriesResult,
} from '../../../data/money';
import { CHART_PALETTE } from '../../../tokens/palette';
import styles from '../MoneyStation.module.css';

function resolveToken(name: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

export function MoneyPriceChart({
  quote,
  range,
  series,
}: {
  quote: MoneyQuote;
  range: MoneyRange;
  series: MoneySeriesResult;
}) {
  const accent = series.pct < 0
    ? resolveToken('--hv-status-offline', CHART_PALETTE.appleRed)
    : resolveToken('--apple-amber-label', CHART_PALETTE.appleTeal);
  const fill = series.pct < 0
    ? resolveToken('--hud-status-down-bg', CHART_PALETTE.priceDownFill)
    : resolveToken('--apple-amber-soft', CHART_PALETTE.priceUpFill);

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
            accent,
            fill,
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
