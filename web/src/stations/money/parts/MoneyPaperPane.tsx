import { Chart } from '../../../components/Chart';
import { useDomains } from '../../../data/domainsStore';
import {
  DEMO_MONEY_PAPER,
  MONEY_EQUITY_SERIES,
  moneyQuote,
  moneyUpClass,
  moneyUsd,
} from '../../../data/money';
import { CHART_PALETTE } from '../../../tokens/palette';
import styles from '../MoneyStation.module.css';
import { MoneyCard } from './MoneyCard';

const PAPER_HEADERS = ['Symbol', 'Shares', 'Avg', 'Last', 'Market value', 'P&L'] as const;

export function MoneyPaperPane({ hidden }: { hidden: boolean }) {
  const { setMoneySymbol } = useDomains();

  return (
    <div
      className={`${styles.moneyPane} ${styles.moneyPaper} money-pane money-paper`}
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
        <div className={`${styles.moneyPaperBody} money-paper-body`}>
          {Object.entries(DEMO_MONEY_PAPER.holdings).map(([symbol, holding]) => {
            const quote = moneyQuote(symbol);
            const market = holding.shares * quote.price;
            const pnl = market - holding.shares * holding.avg;
            const pnlUpClass = moneyUpClass(pnl);
            const cells = [
              symbol,
              String(holding.shares),
              moneyUsd(holding.avg),
              quote.price.toFixed(2),
              moneyUsd(market),
              moneyUsd(pnl, true),
            ];

            return (
              <button
                key={symbol}
                type="button"
                className={`${styles.moneyPaperRow} money-paper-row`}
                onClick={() => setMoneySymbol(symbol)}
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

      <MoneyCard title="P&L" className={`${styles.moneyPnl} money-pnl`}>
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
    </div>
  );
}
