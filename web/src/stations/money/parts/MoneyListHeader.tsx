import type { CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { useDomains } from '../../../data/domainsStore';
import type { MoneyPaneId } from '../../../data/money';
import { useStation } from '../../../shell';
import planet from '../MoneyPlanet.module.css';
import { MONEY_TAB_LABELS, moneyRowId, moneyTabId } from '../moneyAnchor';
import { selectMoney } from '../moneySelection';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;
const TABS: readonly MoneyPaneId[] = ['stocks', 'budget', 'paper'];

/** List header: station name, subtitle, and Stocks / Budget / Paper trade tabs (testids kept from the top tablist). */
export function MoneyListHeader({ pane }: { pane: MoneyPaneId }) {
  const { selectSubTab } = useStation();
  const { moneySymbol } = useDomains();

  return (
    <div className={planet.moneyHeader}>
      <div className={planet.moneyHeaderTop}>
        <span className={planet.moneyWord}>Money</span>
        <span className={`${planet.moneyMeta} money-muted`}>Jupiter</span>
      </div>
      <span className={planet.moneyMeta}>MARKETS · BUDGET · PAPER TRADE</span>
      <div
        id="money-tabs"
        className={`${chamferStyles.chamfer} ${planet.moneyTabs}`}
        role="tablist"
        aria-label="Money sections"
        style={CUT}
      >
        {TABS.map((id) => {
          const selected = pane === id;
          const tabId = moneyTabId(id);
          return (
            <button
              key={id}
              type="button"
              role="tab"
              className={`${chamferStyles.chamfer} ${planet.moneyTab}`}
              style={CUT}
              data-testid={tabId}
              data-money-id={tabId}
              data-money-label={MONEY_TAB_LABELS[tabId]}
              aria-selected={selected}
              onClick={() => {
                selectSubTab('money', id);
                selectMoney(id === 'stocks' ? moneyRowId(moneySymbol) : tabId);
              }}
            >
              <span data-testid={`menubar-word-${id}`} aria-pressed={selected ? 'true' : 'false'}>
                {MONEY_TAB_LABELS[tabId]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
