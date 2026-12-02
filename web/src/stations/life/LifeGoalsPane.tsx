import { Chart } from '../../components';
import chamferStyles from '../../components/chamfer.module.css';
import { useDomains } from '../../data/domainsStore';
import styles from './LifeStation.module.css';

const WIDGET_CHAMFER = `${chamferStyles.chamfer} ${chamferStyles.chLg}`;

interface GoalRowItem {
  id: string;
  text: string;
  done: boolean;
}

export function LifeGoalsPane({ hidden }: { hidden: boolean }) {
  const {
    schoolDueItems,
    lifeTasks,
    routineAnchors,
    primalChecklist,
    toggleSchoolDueItem,
    toggleLifeTask,
    toggleRoutineAnchor,
    togglePrimalItem,
  } = useDomains();

  const groups: ReadonlyArray<{
    label: string;
    items: readonly GoalRowItem[];
    onToggle: (id: string) => void;
  }> = [
    { label: 'School priorities', items: schoolDueItems, onToggle: toggleSchoolDueItem },
    { label: 'Life priorities', items: lifeTasks, onToggle: toggleLifeTask },
    { label: 'Routine anchors', items: routineAnchors, onToggle: toggleRoutineAnchor },
    { label: 'Nutrition checklist', items: primalChecklist, onToggle: togglePrimalItem },
  ];

  const goalData = groups.map((g) => ({
    label: g.label,
    value: g.items.filter((i) => i.done).length,
    target: g.items.length,
    unit: 'items',
  }));

  return (
    <section
      className={`${styles.lifeGoals} life-goals`}
      data-life-pane="goals"
      hidden={hidden}
    >
      {groups.map((group, idx) => {
        const spec = goalData[idx]!;
        const isTwoCol = group.items.length > 4;
        return (
          <article
            key={group.label}
            className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeGoal} life-widget life-goal`}
          >
            <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>{group.label}</h2>
            {!group.items.length ? (
              <>
                <div className={`${styles.lifeMuted} life-muted`}>No priorities yet.</div>
                <div className={`${styles.lifeMuted} life-muted`}>Add an item in its station.</div>
              </>
            ) : (
              <>
                <div className={`${styles.lifeGoalChart} life-goal-chart`}>
                  <Chart hideSummary spec={{ kind: 'bullet', hud: true, accent: 'var(--hv-accent)', ...spec }} />
                </div>
                <div
                  className={`${styles.lifeGoalList} ${
                    isTwoCol ? `${styles.isTwoCol} is-two-col` : ''
                  } life-goal-list`}
                >
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={item.done}
                      className={`${styles.lifeGoalItem} life-goal-item`}
                      onClick={() => group.onToggle(item.id)}
                    >
                      <span
                        className={`${styles.lifeGoalCheck} ${
                          item.done ? `${styles.isDone} is-done` : ''
                        } life-goal-check`}
                      >
                        {item.done ? '✓' : '○'}
                      </span>
                      <span className={`${styles.lifeRowText} life-row-text`}>{item.text}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </article>
        );
      })}

      <section className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeGoalSummary} life-widget life-goal-summary`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Progress summary</h2>
        <div className={`${styles.lifeSummaryItems} life-summary-items`}>
          {goalData.map((g) => (
            <div key={g.label} className={`${styles.lifeSummaryItem} life-summary-item`}>
              <strong>{`${g.value} / ${g.target}`}</strong>
              <span className={`${styles.lifeMuted} life-muted`}>{g.label}</span>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}
