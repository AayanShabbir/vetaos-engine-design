import type { CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { type MoneyPaneId } from '../../../data/money';
import { useStation } from '../../../shell';
import planet from '../MoneyPlanet.module.css';
import { MONEY_TAB_LABELS, moneyTabId } from '../moneyAnchor';
import { selectMoney } from '../moneySelection';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;
const TABS: readonly MoneyPaneId[] = ['stocks', 'budget', 'paper'];

/** List header: station name, planet, and the Stocks / Budget / Paper trade tabs (testids kept from the top tablist). */
export function MoneyListHeader({ pane }: { pane: MoneyPaneId }) {
  const { selectSubTab } = useStation();

  return (
    <div className={planet.moneyHeader}>
      <span className={planet.moneyWord}>Money</span>
      <span className={`${planet.moneyMeta} money-muted`}>Jupiter</span>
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
                selectMoney(tabId);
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
