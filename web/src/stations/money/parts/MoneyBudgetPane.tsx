import { Chart } from '../../../components/Chart';
import { DEMO_MONEY_BUDGET, moneyUsd } from '../../../data/money';
import { CHART_PALETTE } from '../../../tokens/palette';
import styles from '../MoneyStation.module.css';
import { MoneyCard } from './MoneyCard';

export function MoneyBudgetPane({ hidden }: { hidden: boolean }) {
  const spent = DEMO_MONEY_BUDGET.categories.reduce((sum, cat) => sum + cat.spent, 0);

  return (
    <div
      className={`${styles.moneyPane} ${styles.moneyBudget} money-pane money-budget`}
      data-money-pane="budget"
      hidden={hidden}
    >
      <MoneyCard
        title={DEMO_MONEY_BUDGET.month}
        className={`${styles.moneyBudgetListCard} money-budget-list-card`}
      >
        <p className={`${styles.moneyBudgetAssigned} money-budget-assigned`}>
          {`Assigned ${moneyUsd(DEMO_MONEY_BUDGET.income)} · Spent ${moneyUsd(spent)}`}
        </p>
        <div className={`${styles.moneyBudgetList} money-budget-list`}>
          {DEMO_MONEY_BUDGET.categories.map((cat) => {
            const pct = cat.budget ? Math.max(0, Math.min(100, (cat.spent / cat.budget) * 100)) : 0;
            const over = cat.spent > cat.budget;
            return (
              <button
                key={cat.name}
                type="button"
                className={`${styles.moneyBudgetRow} money-budget-row`}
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
            );
          })}
        </div>
      </MoneyCard>

      <MoneyCard
        title="Monthly spend"
        className={`${styles.moneyBudgetChartCard} money-budget-chart-card`}
      >
        <div className={`${styles.moneyChart} money-chart`} data-chart="budget">
          <Chart
            spec={{
              kind: 'bar',
              label: 'Monthly spend',
              unit: 'USD',
              labels: DEMO_MONEY_BUDGET.months.map((month) => month.label),
              values: DEMO_MONEY_BUDGET.months.map((month) => month.spent),
              accent: CHART_PALETTE.appleGreen,
              ticks: [0, 1000, 2000, 3000, 4000],
              highlightIndex: DEMO_MONEY_BUDGET.months.length - 1,
              fill: true,
            }}
            hideSummary
            classNames={{ frame: `${styles.chartFrame} chart-frame` }}
          />
        </div>
      </MoneyCard>
    </div>
  );
}
