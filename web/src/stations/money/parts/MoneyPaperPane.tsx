import type { CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { Chart } from '../../../components/Chart';
import { useDomains } from '../../../data/domainsStore';
import {
  DEMO_MONEY_PAPER,
  MONEY_EQUITY_SERIES,
  moneyPct,
  moneyQuote,
  moneyUpClass,
  moneyUsd,
} from '../../../data/money';
import { onPlanetListKey } from '../../../shell/planetListKey';
import { CHART_PALETTE } from '../../../tokens/palette';
import planet from '../MoneyPlanet.module.css';
import styles from '../MoneyStation.module.css';
import { moneyPaperId } from '../moneyAnchor';
import { selectMoney } from '../moneySelection';
import { MoneyCard } from './MoneyCard';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;
const PAPER_HEADERS = ['Symbol', 'Shares', 'Avg', 'Last', 'Mkt val', 'P&L'] as const;

export function MoneyPaperList({ hidden, selectedId }: { hidden: boolean; selectedId: string }) {
  const { setMoneySymbol } = useDomains();
  const pick = (id: string) => {
    setMoneySymbol(id.slice('money-paper-'.length));
    selectMoney(id);
  };

  return (
    <div
      className={planet.moneyPaneList}
      data-money-pane="paper"
      hidden={hidden}
    >
      <div className={`${styles.moneyPaperHead} money-paper-head`}>
        <h2 className={`${styles.moneyCardTitle} money-card-title`}>Paper account</h2>
        <p className={`${styles.moneyPaperEquity} money-paper-equity`}>
          {moneyUsd(DEMO_MONEY_PAPER.equity)}
        </p>
        <p className={`${styles.moneyPaperCash} money-paper-cash`}>
          {`Cash ${moneyUsd(DEMO_MONEY_PAPER.cash)} · Paper account`}
        </p>
      </div>

      <div className={`${styles.moneyPaperTable} money-paper-table`}>
        <div className={`${styles.moneyPaperHeader} money-paper-header`}>
          {PAPER_HEADERS.map((label) => (
            <span key={label} className={`${styles.moneyPaperH} money-paper-h`}>
              <span>{label}</span>
            </span>
          ))}
        </div>
        <div
          className={`${styles.moneyPaperBody} ${planet.moneyListBox} money-paper-body`}
          role="listbox"
          aria-label="Paper holdings"
          onKeyDown={(event) => onPlanetListKey(event, 'data-money-id', pick)}
        >
          {Object.entries(DEMO_MONEY_PAPER.holdings).map(([symbol, holding]) => {
            const quote = moneyQuote(symbol);
            const market = holding.shares * quote.price;
            const pnl = market - holding.shares * holding.avg;
            const pnlUpClass = moneyUpClass(pnl);
            const rowId = moneyPaperId(symbol);
            const isSelected = selectedId === rowId;
            const cells = [
              symbol,
              String(holding.shares),
              moneyUsd(holding.avg),
              quote.price.toFixed(2),
              moneyUsd(market),
              moneyUsd(pnl, true),
            ];

            return (
              <div
                key={symbol}
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                data-money-id={rowId}
                data-money-label={symbol}
                className={planet.moneyOption}
                onClick={() => pick(rowId)}
              >
                <button
                  type="button"
                  className={`${chamferStyles.chamfer} ${styles.moneyPaperRow} money-paper-row`}
                  style={CUT}
                >
                  {cells.map((value, index) => (
                    <span
                      key={PAPER_HEADERS[index]}
                      className={`${styles.moneyPaperCell}${
                        index === 5
                          ? ` ${pnlUpClass === 'is-up' ? styles.isUp : styles.isDown} ${pnlUpClass}`
                          : ''
                      } money-paper-cell`}
                    >
                      <span>{value}</span>
                    </span>
                  ))}
                </button>
              </div>
            );
          })}
          <button type="button" className={`${styles.moneyPair} money-pair`}>
            <span className={`${styles.moneyPairLabel} money-pair-label`}>
              <span>Cash</span>
            </span>
            <span className={`${styles.moneyPairValue} money-pair-value`}>
              <span>{moneyUsd(DEMO_MONEY_PAPER.cash)}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function MoneyPaperInspector({ selectedId }: { selectedId: string }) {
  const entries = Object.entries(DEMO_MONEY_PAPER.holdings);
  const [symbol, holding] =
    entries.find(([sym]) => moneyPaperId(sym) === selectedId) ?? entries[0]!;
  const quote = moneyQuote(symbol);
  const market = holding.shares * quote.price;
  const pnl = market - holding.shares * holding.avg;
  const pnlPct = ((quote.price - holding.avg) / holding.avg) * 100;

  return (
    <div className={planet.moneyInspectorBody}>
      <div className={planet.moneyInspectorHead}>
        <span className={planet.moneyInspectorTitle}>PAPER TRADE INSPECTOR</span>
        <span className={`${chamferStyles.chamfer} ${planet.moneySelectedBadge}`} style={CUT}>
          LONG
        </span>
      </div>

      <div className={`${styles.moneyHead} money-head`}>
        <div className={`${styles.moneyId} money-id`}>
          <span className={`${styles.moneyIdSymbol} money-id-symbol`}>{symbol}</span>
          <span className={`${styles.moneyIdCompany} money-id-company`}>{quote.company}</span>
        </div>
        <p className={`${styles.moneyVenue} money-venue`}>
          {`${holding.shares} shares · Avg ${moneyUsd(holding.avg)} · ${moneyPct(pnlPct)}`}
        </p>
      </div>

      <MoneyCard title="P&L" className={`${styles.moneyPnl} ${planet.moneyChartCard} money-pnl`}>
        <div className={`${styles.moneyChart} money-chart`} data-chart="pnl">
          <Chart
            spec={{
              kind: 'svg-line',
              label: 'Paper equity',
              unit: 'USD',
              labels: MONEY_EQUITY_SERIES.map((point) => point.label),
              values: MONEY_EQUITY_SERIES.map((point) => point.equity),
              accent: CHART_PALETTE.appleGreen,
              fillColor: CHART_PALETTE.moneyEquityFill,
              digits: 0,
              fill: true,
              nice: true,
            }}
            hideSummary
            classNames={{ frame: `${styles.chartFrame} chart-frame` }}
          />
        </div>
      </MoneyCard>

      <div className={planet.moneyActionBar}>
        <button type="button" className={`${chamferStyles.chamfer} ${planet.moneyActionPrimary}`} style={CUT}>
          Buy (Paper)
        </button>
        <button type="button" className={`${chamferStyles.chamfer} ${planet.moneyActionSecondary}`} style={CUT}>
          Sell (Paper)
        </button>
        <button type="button" className={`${chamferStyles.chamfer} ${planet.moneyActionSecondary}`} style={CUT}>
          {moneyUsd(pnl, true)}
        </button>
      </div>
    </div>
  );
}
