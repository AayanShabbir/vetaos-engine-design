import type { CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { Chart } from '../../../components/Chart';
import { DEMO_MONEY_BUDGET, moneyUsd } from '../../../data/money';
import { onPlanetListKey } from '../../../shell/planetListKey';
import planet from '../MoneyPlanet.module.css';
import styles from '../MoneyStation.module.css';
import { moneyBudgetId } from '../moneyAnchor';
import { selectMoney } from '../moneySelection';
import { MoneyCard } from './MoneyCard';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

export function MoneyBudgetList({ hidden, selectedId }: { hidden: boolean; selectedId: string }) {
  const spent = DEMO_MONEY_BUDGET.categories.reduce((sum, cat) => sum + cat.spent, 0);

  return (
    <div
      className={planet.moneyPaneList}
      data-money-pane="budget"
      hidden={hidden}
    >
      <p className={`${styles.moneyBudgetAssigned} money-budget-assigned`}>
        {`Assigned ${moneyUsd(DEMO_MONEY_BUDGET.income)} · Spent ${moneyUsd(spent)}`}
      </p>
      <div
        className={`${styles.moneyBudgetList} ${planet.moneyListBox} money-budget-list`}
        role="listbox"
        aria-label="Budget categories"
        onKeyDown={(event) => onPlanetListKey(event, 'data-money-id', selectMoney)}
      >
        {DEMO_MONEY_BUDGET.categories.map((cat) => {
          const pct = cat.budget ? Math.max(0, Math.min(100, (cat.spent / cat.budget) * 100)) : 0;
          const over = cat.spent > cat.budget;
          const rowId = moneyBudgetId(cat.name);
          const isSelected = selectedId === rowId;

          return (
            <div
              key={cat.name}
              role="option"
              aria-selected={isSelected}
              tabIndex={-1}
              data-money-id={rowId}
              data-money-label={cat.name}
              className={planet.moneyOption}
              onClick={() => selectMoney(rowId)}
            >
              <button
                type="button"
                className={`${chamferStyles.chamfer} ${styles.moneyBudgetRow} ${planet.moneyBudgetRowGrid} money-budget-row`}
                style={CUT}
              >
                <span className={`${styles.moneyBudgetName} money-budget-name`}>
                  <span>{cat.name}</span>
                </span>
                <span className={`${styles.moneyBudgetTrack} money-budget-track`}>
                  <span
                    className={`${styles.moneyBudgetFill} ${
                      over ? styles.isDown : styles.isUp
                    } money-budget-fill ${over ? 'is-down' : 'is-up'}`}
                    style={{ width: `${pct}%` }}
                  />
                </span>
                <span className={`${styles.moneyBudgetNums} money-budget-nums`}>
                  <span>{`${moneyUsd(cat.spent)} / ${moneyUsd(cat.budget)}`}</span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MoneyBudgetInspector({ selectedId }: { selectedId: string }) {
  const cat =
    DEMO_MONEY_BUDGET.categories.find((c) => moneyBudgetId(c.name) === selectedId) ??
    DEMO_MONEY_BUDGET.categories[0]!;
  const remaining = cat.budget - cat.spent;
  const pct = cat.budget ? Math.round((cat.spent / cat.budget) * 100) : 0;
  const totalSpent = DEMO_MONEY_BUDGET.categories.reduce((sum, item) => sum + item.spent, 0);

  return (
    <div className={planet.moneyInspectorBody}>
      <div className={planet.moneyInspectorSticky}>
        <div className={planet.moneyInspectorHead}>
          <span className={planet.moneyInspectorTitle}>BUDGET INSPECTOR</span>
          <span className={`${chamferStyles.chamfer} ${planet.moneySelectedBadge}`} style={CUT}>
            {DEMO_MONEY_BUDGET.month}
          </span>
        </div>

        <div className={`${styles.moneyHead} money-head`}>
          <div className={`${styles.moneyId} money-id`}>
            <span className={`${styles.moneyIdSymbol} money-id-symbol`}>{cat.name}</span>
            <span className={`${styles.moneyIdCompany} money-id-company`}>
              {`${moneyUsd(cat.spent)} of ${moneyUsd(cat.budget)}`}
            </span>
          </div>
          <p className={`${styles.moneyVenue} money-venue`}>
            {`${moneyUsd(remaining)} remaining · ${pct}% utilized`}
          </p>
        </div>
      </div>

      <MoneyCard
        title="Monthly spend"
        className={`${styles.moneyBudgetChartCard} ${planet.moneyChartCard} money-budget-chart-card`}
      >
        <div className={`${styles.moneyChart} money-chart`} data-chart="budget">
          <Chart
            spec={{
              kind: 'bar',
              label: 'Monthly spend',
              unit: 'USD',
              labels: DEMO_MONEY_BUDGET.months.map((month) => month.label),
              values: DEMO_MONEY_BUDGET.months.map((month) => month.spent),
              accent: 'var(--hv-status-working)',
              ticks: [0, 1000, 2000, 3000, 4000],
              highlightIndex: DEMO_MONEY_BUDGET.months.length - 1,
              fill: true,
            }}
            hideSummary
            classNames={{ frame: `${styles.chartFrame} chart-frame` }}
          />
        </div>
      </MoneyCard>

      <MoneyCard title="Category allocation" className={planet.moneyPositionCard}>
        <div className={planet.moneyPositionRowsCompact}>
          <div className={`${styles.moneyPair} money-pair`}>
            <span className={styles.moneyPairLabel}>Budgeted</span>
            <span className={styles.moneyPairValue}>{moneyUsd(cat.budget)}</span>
          </div>
          <div className={`${styles.moneyPair} money-pair`}>
            <span className={styles.moneyPairLabel}>Spent</span>
            <span className={styles.moneyPairValue}>{moneyUsd(cat.spent)}</span>
          </div>
          <div className={`${styles.moneyPair} money-pair`}>
            <span className={styles.moneyPairLabel}>Remaining</span>
            <span className={`${styles.moneyPairValue} ${remaining < 0 ? styles.isDown : styles.isUp}`}>
              {moneyUsd(remaining)}
            </span>
          </div>
          <div className={`${styles.moneyPair} money-pair`}>
            <span className={styles.moneyPairLabel}>Monthly income</span>
            <span className={styles.moneyPairValue}>{moneyUsd(DEMO_MONEY_BUDGET.income)}</span>
          </div>
          <div className={`${styles.moneyPair} money-pair`}>
            <span className={styles.moneyPairLabel}>Total spent</span>
            <span className={styles.moneyPairValue}>{moneyUsd(totalSpent)}</span>
          </div>
        </div>
      </MoneyCard>
    </div>
  );
}
