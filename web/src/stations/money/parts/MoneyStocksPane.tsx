import { useDomains } from '../../../data/domainsStore';
import {
  DEMO_MONEY_NEWS,
  DEMO_MONEY_PAPER,
  DEMO_MONEY_RANGES,
  demoMoneySeries,
  moneyPct,
  moneyQuote,
  moneySessionLabel,
  moneyUpClass,
  moneyUsd,
} from '../../../data/money';
import styles from '../MoneyStation.module.css';
import { MoneyCard } from './MoneyCard';
import { MoneyPriceChart } from './MoneyPriceChart';
import { MoneyRangeControl } from './MoneyRangeControl';
import { MoneyWatchlist } from './MoneyWatchlist';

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

export function MoneyStocksPane({ hidden, now }: { hidden: boolean; now: Date }) {
  const { moneySymbol, moneyRange } = useDomains();
  const selected = moneyQuote(moneySymbol);
  const range = DEMO_MONEY_RANGES.includes(moneyRange) ? moneyRange : '1D';
  const series = demoMoneySeries(selected, range, now);
  const holding = DEMO_MONEY_PAPER.holdings[selected.symbol];
  const changeAbs =
    range === '1D' ? selected.change : selected.price - selected.price / (1 + series.pct / 100);
  const changeUpClass = moneyUpClass(series.pct);
  const intraday = demoMoneySeries(selected, '1D', now).values;

  const stats: Array<[string, string]> = [
    ['Open', (intraday[0] ?? selected.open).toFixed(2)],
    ['High', Math.max(...intraday).toFixed(2)],
    ['Low', Math.min(...intraday).toFixed(2)],
    ['Vol', selected.vol],
    ['P/E', selected.pe],
    [
      'Mkt Cap',
      selected.sharesOutstanding
        ? `${((selected.price * selected.sharesOutstanding) / 1e12).toFixed(2)}T`
        : '—',
    ],
    ['52W H', selected.hi52],
    ['52W L', selected.lo52],
    ['Avg Vol', selected.avg],
    ['Yield', selected.yld],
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
    <div
      className={`${styles.moneyPane} ${styles.moneyStocks} money-pane money-stocks`}
      data-money-pane="stocks"
      hidden={hidden}
    >
      <MoneyWatchlist now={now} />

      <div className={`${styles.moneyMain} money-main`}>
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

        <div className={`${styles.moneyPriceRow} money-price-row`}>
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

        <MoneyRangeControl />
        <MoneyPriceChart quote={selected} range={range} series={series} />

        <div className={`${styles.moneyStats} money-stats`}>
          {stats.map(([label, value]) => (
            <div key={label} className={`${styles.moneyStat} money-stat`}>
              <span className={`${styles.moneyStatLabel} money-stat-label`}>{label}</span>
              <span className={`${styles.moneyStatValue} money-stat-value`}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={`${styles.moneyRail} money-rail`}>
        <MoneyCard title="Paper position" className={`${styles.moneyPosition} money-position`}>
          <div className={`${styles.moneyPositionRows} money-position-rows`}>{positionRows}</div>
        </MoneyCard>

        <MoneyCard title="News" className={`${styles.moneyNews} money-news`}>
          <div className={`${styles.moneyNewsList} money-news-list`}>
            {DEMO_MONEY_NEWS.map((item) => (
              <button
                key={item.headline}
                type="button"
                className={`${styles.moneyNewsItem} money-news-item`}
                aria-label={`${item.source}, ${item.headline}`}
              >
                <img
                  className={`${styles.moneyNewsImg} money-news-img`}
                  src={item.image}
                  alt=""
                  width={64}
                  height={64}
                />
                <span className={`${styles.moneyNewsCopy} money-news-copy`}>
                  <span className={`${styles.moneySource} money-source`}>
                    {`${item.source} · ${item.time}`}
                  </span>
                  <span className={`${styles.moneyHeadline} money-headline`}>{item.headline}</span>
                </span>
              </button>
            ))}
          </div>
        </MoneyCard>
      </div>
    </div>
  );
}
