import type { MoneyPaneId } from '../../data/money';
import { useStation } from '../../shell';
import { MoneyBudgetPane } from './parts/MoneyBudgetPane';
import { MoneyPaperPane } from './parts/MoneyPaperPane';
import { MoneyStocksPane } from './parts/MoneyStocksPane';

/** Legacy moneyPaneName() (domains.js:2451-2457). Lowercases and maps papertrade -> paper. */
function normalizeMoneyPane(raw: string | undefined): MoneyPaneId {
  const value = (raw ?? '').toLowerCase();
  if (value === 'budget') return 'budget';
  if (value === 'paper' || value === 'papertrade') return 'paper';
  return 'stocks';
}

export function MoneyStation() {
  const { activeSubTabs } = useStation();
  const pane = normalizeMoneyPane(activeSubTabs.money);
  const now = new Date();

  return (
    <>
      <MoneyStocksPane hidden={pane !== 'stocks'} now={now} />
      <MoneyBudgetPane hidden={pane !== 'budget'} />
      <MoneyPaperPane hidden={pane !== 'paper'} />
    </>
  );
}
