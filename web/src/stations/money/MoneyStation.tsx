import { useEffect, type CSSProperties } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import { useDomains } from '../../data/domainsStore';
import type { MoneyPaneId } from '../../data/money';
import { PlanetAnchorLayer, planetGlass, planetStripGlass } from '../../shell/PlanetAnchorLayer';
import { useStation } from '../../shell';
import planet from './MoneyPlanet.module.css';
import { MONEY_TAB_LABELS, moneyRowId } from './moneyAnchor';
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

  // Stocks is the default: select the active symbol row on mount or when returning to Stocks tab.
  useEffect(() => {
    if (isExiting || pane !== 'stocks' || selectedId !== STOCKS_TAB_ID) return;
    selectMoney(moneyRowId(moneySymbol));
  }, [isExiting, pane, selectedId, moneySymbol]);

  // The planet yaws to the selection. The exiting copy does not take the pin.
  useEffect(() => {
    if (isExiting) return;
    focusMoneyAnchor(selectedId);
  }, [isExiting, selectedId]);

  useEffect(() => () => clearMoneyAnchor(), []);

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
        <PlanetAnchorLayer prefix="money" selectedId={selectedId} tabLabels={MONEY_TAB_LABELS} />
      </div>
    </>
  );
}
