import { useEffect, useMemo, type CSSProperties } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import { useDomains } from '../../data/domainsStore';
import {
  DEMO_MONEY_BUDGET,
  DEMO_MONEY_PAPER,
  moneyPct,
  moneyQuote,
  moneyUsd,
  type MoneyPaneId,
} from '../../data/money';
import { PlanetAnchorLayer, planetGlass, planetStripGlass, type PinDetail } from '../../shell/PlanetAnchorLayer';
import { useStation } from '../../shell';
import planet from './MoneyPlanet.module.css';
import {
  MONEY_TAB_LABELS,
  moneyBudgetBadge,
  moneyBudgetId,
  moneyLabelForId,
  moneyPaperId,
  moneyRowId,
} from './moneyAnchor';
import { clearMoneyAnchor, focusMoneyAnchor, selectMoney, useMoneySelection } from './moneySelection';
import { MoneyBudgetInspector, MoneyBudgetList } from './parts/MoneyBudgetPane';
import { MoneyListHeader } from './parts/MoneyListHeader';
import { MoneyPaperInspector, MoneyPaperList } from './parts/MoneyPaperPane';
import { MoneyStockInspector } from './parts/MoneyStocksPane';
import { MoneyStrip } from './parts/MoneyStrip';
import { MoneyWatchlist } from './parts/MoneyWatchlist';

export interface MoneyStationProps {
  /** True only for the 160 ms outgoing copy rendered by StationSwitcher. */
  isExiting?: boolean;
}

const CUT_MD = { '--cut': 'var(--hv-chamfer-md)' } as CSSProperties;
const CUT_SM = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;
const STOCKS_TAB_ID = 'money-tab-stocks';
const PAPER_TAB_ID = 'money-tab-paper';
const DEFAULT_PAPER_SYMBOL = Object.keys(DEMO_MONEY_PAPER.holdings)[0] ?? 'NVDA';

/** Legacy moneyPaneName() (domains.js:2451-2457). Lowercases and maps papertrade -> paper. */
function normalizeMoneyPane(raw: string | undefined): MoneyPaneId {
  const value = (raw ?? '').toLowerCase();
  if (value === 'budget') return 'budget';
  if (value === 'paper' || value === 'papertrade') return 'paper';
  return 'stocks';
}

/** Money on Jupiter in the Engine Map composition: list left, inspector right, headlines+portfolio strip bottom, pin and tether on Jupiter. */
export function MoneyStation({ isExiting = false }: MoneyStationProps) {
  const { activeSubTabs } = useStation();
  const { moneySymbol } = useDomains();
  const { selectedId } = useMoneySelection();
  const pane = normalizeMoneyPane(activeSubTabs.money);
  const now = new Date();

  // Stocks / Paper default: select the active symbol row on mount or when returning to tab.
  useEffect(() => {
    if (isExiting) return;
    if (pane === 'stocks' && selectedId === STOCKS_TAB_ID) {
      selectMoney(moneyRowId(moneySymbol));
    } else if (pane === 'paper' && selectedId === PAPER_TAB_ID) {
      selectMoney(moneyPaperId(DEFAULT_PAPER_SYMBOL));
    }
  }, [isExiting, pane, selectedId, moneySymbol]);

  // The planet yaws to the selection. The exiting copy does not take the pin.
  useEffect(() => {
    if (isExiting) return;
    focusMoneyAnchor(selectedId);
  }, [isExiting, selectedId]);

  useEffect(() => () => clearMoneyAnchor(), []);

  const pinDetail = useMemo<PinDetail>(() => {
    if (pane === 'budget') {
      const cat =
        DEMO_MONEY_BUDGET.categories.find((c) => moneyBudgetId(c.name) === selectedId) ??
        DEMO_MONEY_BUDGET.categories[0]!;
      const pct = cat.budget ? Math.round((cat.spent / cat.budget) * 100) : 0;
      return {
        badge: moneyBudgetBadge(cat.name),
        value: moneyUsd(cat.spent),
        delta: `${pct}%`,
        tone: cat.spent > cat.budget ? 'down' : 'up',
      };
    }
    if (pane === 'paper') {
      const entries = Object.entries(DEMO_MONEY_PAPER.holdings);
      const [sym, holding] =
        entries.find(([s]) => moneyPaperId(s) === selectedId) ?? entries[0]!;
      const q = moneyQuote(sym);
      const pnl = holding.shares * (q.price - holding.avg);
      const pnlPct = ((q.price - holding.avg) / holding.avg) * 100;
      return {
        badge: sym,
        value: moneyUsd(pnl, true),
        delta: moneyPct(pnlPct),
        tone: pnl >= 0 ? 'up' : 'down',
      };
    }
    const sym = selectedId.startsWith('money-row-') ? selectedId.slice('money-row-'.length) : moneySymbol;
    const q = moneyQuote(sym);
    return {
      badge: q.symbol,
      value: `$${q.price.toFixed(2)}`,
      delta: moneyPct(q.changePct),
      tone: q.changePct >= 0 ? 'up' : 'down',
    };
  }, [pane, selectedId, moneySymbol]);

  return (
    <>
      <aside
        id="money-list"
        className={`${chamferStyles.chamfer} ${planetGlass} ${planet.moneyList}`}
        style={CUT_MD}
        aria-label="Money"
      >
        <MoneyListHeader pane={pane} />
        <div className={planet.moneyPaneList} data-money-pane="stocks" hidden={pane !== 'stocks'}>
          <MoneyWatchlist now={now} />
        </div>
        <MoneyBudgetList hidden={pane !== 'budget'} selectedId={selectedId} />
        <MoneyPaperList hidden={pane !== 'paper'} selectedId={selectedId} />
      </aside>

      <aside
        id="money-inspector"
        className={`${chamferStyles.chamfer} ${planetGlass} ${planet.moneyInspector}`}
        style={CUT_MD}
        aria-label="Money inspector"
      >
        {pane === 'stocks' ? (
          <MoneyStockInspector now={now} />
        ) : pane === 'budget' ? (
          <MoneyBudgetInspector selectedId={selectedId} />
        ) : (
          <MoneyPaperInspector selectedId={selectedId} />
        )}
      </aside>

      <div
        id="money-strip"
        className={`${chamferStyles.chamfer} ${planetStripGlass} ${planet.moneyStrip}`}
        style={CUT_MD}
      >
        <MoneyStrip />
      </div>

      <div className={planet.jupiterCaption} aria-hidden="true">
        <span className={`${chamferStyles.chamfer} ${planet.jupiterBadge}`} style={CUT_SM}>
          JUPITER
        </span>
        <span className={planet.jupiterFacts}>
          GAS GIANT · r = 69,911 km · P = 11.86 yr
        </span>
      </div>

      <div className={planet.moneyAnchorScope}>
        <PlanetAnchorLayer
          prefix="money"
          selectedId={selectedId}
          tabLabels={MONEY_TAB_LABELS}
          resolveLabel={moneyLabelForId}
          pinDetail={pinDetail}
          compactGapDiameter
        />
      </div>
    </>
  );
}
