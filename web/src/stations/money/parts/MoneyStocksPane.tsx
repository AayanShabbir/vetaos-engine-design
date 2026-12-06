import type { CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { useDomains } from '../../../data/domainsStore';
import {
  DEMO_MONEY_PAPER,
  DEMO_MONEY_RANGES,
  demoMoneySeries,
  moneyPct,
  moneyQuote,
  moneySessionLabel,
  moneyUpClass,
  moneyUsd,
} from '../../../data/money';
import planet from '../MoneyPlanet.module.css';
import styles from '../MoneyStation.module.css';
import { MoneyCard } from './MoneyCard';
import { MoneyPriceChart } from './MoneyPriceChart';
import { MoneyRangeControl } from './MoneyRangeControl';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

function MoneyPair({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: 'is-up' | 'is-down';
}) {
  return (
    <button type="button" className={`${styles.moneyPair} money-pair`}>
      <span className={`${styles.moneyPairLabel} money-pair-label`}>
        <span>{label}</span>
      </span>
      <span
        className={`${styles.moneyPairValue}${
          valueClass ? ` ${valueClass === 'is-up' ? styles.isUp : styles.isDown} ${valueClass}` : ''
        } money-pair-value`}
      >
        <span>{value}</span>
      </span>
    </button>
  );
}

/** Right-panel Stock Inspector for the Jupiter Money HUD. */
export function MoneyStockInspector({ now }: { now: Date }) {
  const { moneySymbol, moneyRange } = useDomains();
  const selected = moneyQuote(moneySymbol);
  const range = DEMO_MONEY_RANGES.includes(moneyRange) ? moneyRange : '1D';
  const series = demoMoneySeries(selected, range, now);
  const holding = DEMO_MONEY_PAPER.holdings[selected.symbol];
  const changeAbs =
    range === '1D' ? selected.change : selected.price - selected.price / (1 + series.pct / 100);
  const changeUpClass = moneyUpClass(series.pct);
  const intraday = demoMoneySeries(selected, '1D', now).values;

  // Deterministic quote spread derived from existing demo price (data layer has last price only).
  const bid = (selected.price - 0.03).toFixed(2);
  const ask = (selected.price + 0.03).toFixed(2);

  const leftStats: Array<[string, string]> = [
    ['Open', (intraday[0] ?? selected.open).toFixed(2)],
    ['High', Math.max(...intraday).toFixed(2)],
    ['Low', Math.min(...intraday).toFixed(2)],
  ];
  const rightStats: Array<[string, string]> = [
    ['Vol', selected.vol],
    ['P/E', selected.pe],
    [
      'Mkt Cap',
      selected.sharesOutstanding
        ? `${((selected.price * selected.sharesOutstanding) / 1e12).toFixed(2)}T`
        : '—',
    ],
  ];

  let positionRows;
  if (holding) {
    const market = holding.shares * selected.price;
    const pnl = market - holding.shares * holding.avg;
    const pnlPct = ((selected.price - holding.avg) / holding.avg) * 100;
    positionRows = (
      <>
        <MoneyPair label="Shares" value={holding.shares.toLocaleString('en-US')} />
        <MoneyPair label="Avg cost" value={moneyUsd(holding.avg)} />
        <MoneyPair label="Market value" value={moneyUsd(market)} />
        <MoneyPair
          label="P&L"
          value={`${moneyUsd(pnl, true)} (${moneyPct(pnlPct)})`}
          valueClass={moneyUpClass(pnl)}
        />
      </>
    );
  } else {
    positionRows = (
      <>
        <MoneyPair label="Shares" value="—" />
        <MoneyPair label="Avg cost" value="—" />
        <MoneyPair label="Market value" value="—" />
        <MoneyPair label="P&L" value="No paper position" />
      </>
    );
  }

  return (
    <div className={`${planet.moneyInspectorBody} money-main`}>
      <div className={planet.moneyInspectorSticky}>
        <div className={planet.moneyInspectorHead}>
          <span className={planet.moneyInspectorTitle}>STOCK INSPECTOR</span>
          <span className={`${chamferStyles.chamfer} ${planet.moneySelectedBadge}`} style={CUT}>
            SELECTED
          </span>
        </div>

        <div className={`${styles.moneyHead} money-head`}>
          <div className={`${styles.moneyId} money-id`}>
            <span className={`${styles.moneyIdSymbol} money-id-symbol`}>
              <span>{selected.symbol}</span>
            </span>
            <span className={`${styles.moneyIdCompany} money-id-company`}>
              <span>{selected.company}</span>
            </span>
          </div>
          <p className={`${styles.moneyVenue} money-venue`}>
            {`${selected.venue} · USD · ${moneySessionLabel(now)}`}
          </p>
        </div>

        <div className={`${styles.moneyPriceRow} ${planet.moneyQuoteRow} money-price-row`}>
          <span className={`${styles.moneyPrice} money-price`}>
            <span>{selected.price.toFixed(2)}</span>
          </span>
          <span
            className={`${styles.moneyPriceChange} ${
              changeUpClass === 'is-up' ? styles.isUp : styles.isDown
            } money-price-change ${changeUpClass}`}
          >
            <span>{`${moneyUsd(changeAbs, true)} (${moneyPct(series.pct)})`}</span>
          </span>
        </div>
      </div>

      <div className={planet.moneySpreadLine}>
        {`Bid ${bid} · Ask ${ask} · Spread 0.06`}
      </div>

      <MoneyRangeControl />
      <div className={planet.moneyPriceChartWrap}>
        <MoneyPriceChart quote={selected} range={range} series={series} />
      </div>

      <div className={`${planet.moneyStatsGrid} money-stats`}>
        {[leftStats, rightStats].map((group, idx) => (
          <div
            key={idx}
            className={`${chamferStyles.chamfer} ${planet.moneyStatCard}`}
            style={CUT}
          >
            {group.map(([label, value]) => (
              <div key={label} className={`${planet.moneyStatCardRow} money-stat`}>
                <span className={`${styles.moneyStatLabel} money-stat-label`}>{label}</span>
                <span className={`${styles.moneyStatValue} money-stat-value`}>{value}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <MoneyCard title="Paper trade position" className={`${styles.moneyPosition} ${planet.moneyPositionCard} money-position`}>
        <div className={`${styles.moneyPositionRows} ${planet.moneyPositionRowsCompact} money-position-rows`}>{positionRows}</div>
        <div className={planet.moneyActionBar}>
          <button type="button" className={`${chamferStyles.chamfer} ${planet.moneyActionPrimary}`} style={CUT}>
            Buy (Paper)
          </button>
          <button type="button" className={`${chamferStyles.chamfer} ${planet.moneyActionSecondary}`} style={CUT}>
            Sell (Paper)
          </button>
          <button type="button" className={`${chamferStyles.chamfer} ${planet.moneyActionSecondary}`} style={CUT}>
            Close Pos.
          </button>
        </div>
      </MoneyCard>
    </div>
  );
}
