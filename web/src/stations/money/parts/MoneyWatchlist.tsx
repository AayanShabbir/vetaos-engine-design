import { useRef, type CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { useDomains } from '../../../data/domainsStore';
import {
  DEMO_MONEY_QUOTES,
  demoMoneySeries,
  moneyPct,
  moneyQuote,
  moneyUpClass,
} from '../../../data/money';
import { onPlanetListKey } from '../../../shell/planetListKey';
import styles from '../MoneyStation.module.css';
import planet from '../MoneyPlanet.module.css';
import { moneyRowId } from '../moneyAnchor';
import { selectMoney } from '../moneySelection';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;
const CUT_XS = { '--cut': '4px' } as CSSProperties;

function sparklinePoints(values: number[]): string {
  const w = 36;
  const h = 20;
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

/** Watchlist rows are listbox options. Arrow keys move the selection. */
export function MoneyWatchlist({ now }: { now: Date }) {
  const { moneySymbol, setMoneySymbol, moneyQuery, setMoneyQuery } = useDomains();
  const searchRef = useRef<HTMLInputElement>(null);
  const query = moneyQuery.trim().toLowerCase();
  const visible = DEMO_MONEY_QUOTES.filter((quote) => {
    if (!query) return true;
    return `${quote.symbol} ${quote.company}`.toLowerCase().includes(query);
  });
  const selected = moneyQuote(moneySymbol);
  const pick = (id: string) => {
    setMoneySymbol(id.slice('money-row-'.length));
    selectMoney(id);
  };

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
          ref={searchRef}
          className={`${chamferStyles.chamfer} ${styles.moneySearch} money-search`}
          style={CUT}
          type="search"
          placeholder="Search ticker, company, or ETF..."
          aria-label="Search watchlist"
          value={moneyQuery}
          onChange={(e) => setMoneyQuery(e.target.value)}
        />
      </div>
      <div className={planet.moneyListSubhead}>
        <span>{`WATCHLIST (${visible.length})`}</span>
        <button
          type="button"
          className={`${chamferStyles.chamfer} ${planet.moneyAddPill}`}
          style={CUT}
          onClick={() => searchRef.current?.focus()}
        >
          + Add
        </button>
      </div>
      <div
        className={`${styles.moneyWatchList} ${planet.moneyListBox} money-watch-list`}
        role="listbox"
        aria-label="Watchlist"
        onKeyDown={(event) => onPlanetListKey(event, 'data-money-id', pick)}
      >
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
            const rowId = moneyRowId(quote.symbol);

            return (
              <div
                key={quote.symbol}
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                data-money-id={rowId}
                data-money-label={quote.symbol}
                className={planet.moneyOption}
              >
                <button
                  type="button"
                  className={`${chamferStyles.chamfer} ${styles.moneyRow} money-row${
                    isSelected ? ` ${styles.isSelected} is-selected` : ''
                  }`}
                  style={CUT}
                  aria-pressed={isSelected ? 'true' : 'false'}
                  aria-label={`${quote.symbol} ${quote.price.toFixed(2)} ${moneyPct(quote.changePct)}`}
                  onClick={() => pick(rowId)}
                >
                  <span className={`${styles.moneyCopy} ${planet.moneyRowCopy} money-copy`}>
                    <span className={`${styles.moneySymbol} money-symbol`}>{quote.symbol}</span>
                    <span
                      className={`${styles.moneyCompany} ${planet.moneyRowCompany} money-company`}
                      title={quote.company}
                    >
                      {quote.company}
                    </span>
                  </span>
                  <svg
                    className={`${styles.moneySpark} money-spark`}
                    viewBox="0 0 36 20"
                    width={36}
                    height={20}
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
                      className={`${chamferStyles.chamfer} ${styles.moneyChangePill} ${
                        upClass === 'is-up' ? styles.isUp : styles.isDown
                      } money-change-pill ${upClass}`}
                      style={CUT_XS}
                    >
                      <span>{moneyPct(quote.changePct)}</span>
                    </span>
                  </span>
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
