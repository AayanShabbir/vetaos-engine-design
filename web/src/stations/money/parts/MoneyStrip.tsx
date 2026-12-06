import {
  DEMO_MONEY_NEWS,
  DEMO_MONEY_PAPER,
  moneyPct,
  moneyQuote,
  moneyUsd,
} from '../../../data/money';
import planet from '../MoneyPlanet.module.css';

/** Bottom HUD strip: Market Headlines (left) and Paper Portfolio Simulated summary (right). */
export function MoneyStrip() {
  const holdings = Object.entries(DEMO_MONEY_PAPER.holdings);
  const costBasis = holdings.reduce((sum, [, h]) => sum + h.shares * h.avg, 0);
  const marketVal = holdings.reduce((sum, [sym, h]) => sum + h.shares * moneyQuote(sym).price, 0);
  const totalPnl = marketVal - costBasis;
  const totalPnlPct = costBasis > 0 ? (totalPnl / costBasis) * 100 : 0;
  const dayPnl = holdings.reduce((sum, [sym, h]) => sum + h.shares * moneyQuote(sym).change, 0);
  const dayPnlPct = marketVal > 0 ? (dayPnl / marketVal) * 100 : 0;

  return (
    <>
      <div className={planet.moneyStripNews}>
        <div className={planet.moneyStripHead}>
          <span>MARKET HEADLINES</span>
        </div>
        <div className={`${planet.moneyStripNewsList} money-news-list`}>
          {DEMO_MONEY_NEWS.map((item) => (
            <button
              key={item.headline}
              type="button"
              className={`${planet.moneyStripNewsBtn} money-news-item`}
              aria-label={`${item.source}, ${item.headline}`}
            >
              <span className={planet.moneyStripNewsDot} aria-hidden="true" />
              <span className={planet.moneyStripNewsSrc}>{item.time}</span>
              <span className={planet.moneyStripNewsText}>{item.headline}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={planet.moneyStripPortfolio}>
        <div className={planet.moneyStripHead}>
          <span>PAPER PORTFOLIO (SIMULATED)</span>
        </div>
        <div className={planet.moneyStripMetrics}>
          <div className={planet.moneyStripMetric}>
            <span className={planet.moneyStripMetricLabel}>Total Value</span>
            <span className={planet.moneyStripMetricValue}>{moneyUsd(DEMO_MONEY_PAPER.equity)}</span>
          </div>
          <div className={planet.moneyStripMetric}>
            <span className={planet.moneyStripMetricLabel}>Total P/L</span>
            <span className={`${planet.moneyStripMetricValue} ${totalPnl >= 0 ? planet.moneyUp : planet.moneyDown}`}>
              {moneyUsd(totalPnl, true)}
            </span>
            <span className={`${planet.moneyStripMetricSub} ${totalPnl >= 0 ? planet.moneyUp : planet.moneyDown}`}>
              {`(${moneyPct(totalPnlPct)})`}
            </span>
          </div>
          <div className={planet.moneyStripMetric}>
            <span className={planet.moneyStripMetricLabel}>Day P/L</span>
            <span className={`${planet.moneyStripMetricValue} ${dayPnl >= 0 ? planet.moneyUp : planet.moneyDown}`}>
              {moneyUsd(dayPnl, true)}
            </span>
            <span className={`${planet.moneyStripMetricSub} ${dayPnl >= 0 ? planet.moneyUp : planet.moneyDown}`}>
              {`(${moneyPct(dayPnlPct)})`}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
