import { useDomains } from '../../../data/domainsStore';
import {
  DEMO_MONEY_QUOTES,
  demoMoneySeries,
  moneyPct,
  moneyQuote,
  moneyUpClass,
} from '../../../data/money';
import styles from '../MoneyStation.module.css';

function sparklinePoints(values: number[]): string {
  const w = 56;
  const h = 24;
  const pad = 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return values
    .map((value, index) => {
      const x = pad + (index / Math.max(1, values.length - 1)) * (w - pad * 2);
      const y = h - pad - ((value - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function MoneyWatchlist({ now }: { now: Date }) {
  const { moneySymbol, setMoneySymbol, moneyQuery, setMoneyQuery } = useDomains();
  const query = moneyQuery.trim().toLowerCase();
  const visible = DEMO_MONEY_QUOTES.filter((quote) => {
    if (!query) return true;
    return `${quote.symbol} ${quote.company}`.toLowerCase().includes(query);
  });
  const selected = moneyQuote(moneySymbol);

  return (
    <div className={`${styles.moneyWatch} money-watch`}>
      <div className={styles.moneySearchWrap}>
        <svg
          className={styles.moneySearchIcon}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="7" cy="7" r="4.25" />
          <path d="M10.2 10.2L13 13" strokeLinecap="round" />
        </svg>
        <input
          className={`${styles.moneySearch} money-search`}
          type="search"
          placeholder="Search"
          aria-label="Search watchlist"
          value={moneyQuery}
          onChange={(e) => setMoneyQuery(e.target.value)}
        />
      </div>
      <div className={`${styles.moneyWatchList} money-watch-list`}>
        {!visible.length ? (
          <button
            type="button"
            className={`${styles.moneyRow} ${styles.moneyEmpty} money-row money-empty`}
          >
            <span className={`${styles.moneyCompany} money-company`}>
              <span>No matches</span>
            </span>
          </button>
        ) : (
          visible.map((quote) => {
            const isSelected = quote.symbol === selected.symbol;
            const series = demoMoneySeries(quote, '1D', now);
            const up = quote.changePct >= 0;
            const upClass = moneyUpClass(quote.changePct);

            return (
              <button
                key={quote.symbol}
                type="button"
                className={`${styles.moneyRow} money-row${
                  isSelected ? ` ${styles.isSelected} is-selected` : ''
                }`}
                aria-pressed={isSelected ? 'true' : 'false'}
                aria-label={`${quote.symbol} ${quote.price.toFixed(2)} ${moneyPct(quote.changePct)}`}
                onClick={() => setMoneySymbol(quote.symbol)}
              >
                <span className={`${styles.moneyCopy} money-copy`}>
                  <span className={`${styles.moneySymbol} money-symbol`}>{quote.symbol}</span>
                  <span className={`${styles.moneyCompany} money-company`}>{quote.company}</span>
                </span>
                <svg
                  className={`${styles.moneySpark} money-spark`}
                  viewBox="0 0 56 24"
                  width={56}
                  height={24}
                  aria-hidden="true"
                >
                  <polyline
                    points={sparklinePoints(series.values)}
                    fill="none"
                    className={`${styles.moneySparkPath} ${up ? styles.isUpStroke : styles.isDownStroke}`}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className={`${styles.moneyQuote} money-quote`}>
                  <span className={`${styles.moneyLast} money-last`}>
                    <span>{quote.price.toFixed(2)}</span>
                  </span>
                  <span
                    className={`${styles.moneyChangePill} ${
                      upClass === 'is-up' ? styles.isUp : styles.isDown
                    } money-change-pill ${upClass}`}
                  >
                    <span>{moneyPct(quote.changePct)}</span>
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
