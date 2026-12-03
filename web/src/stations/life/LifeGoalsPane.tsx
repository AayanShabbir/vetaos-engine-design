import { Chart } from '../../components';
import { useDomains } from '../../data/domainsStore';
import { formatLifeWeekRange } from '../../data/life';
import { LifeOption } from './LifeChrome';
import { selectLife, useLifeSelection } from './lifeSelection';
import styles from './LifeStation.module.css';

export function useGoalGroups() {
  const domains = useDomains();
  const groups = [
    { label: 'School priorities', items: domains.schoolDueItems, onToggle: domains.toggleSchoolDueItem },
    { label: 'Life priorities', items: domains.lifeTasks, onToggle: domains.toggleLifeTask },
    { label: 'Routine anchors', items: domains.routineAnchors, onToggle: domains.toggleRoutineAnchor },
    { label: 'Nutrition checklist', items: domains.primalChecklist, onToggle: domains.togglePrimalItem },
  ];
  return groups.map((group) => ({
    ...group,
    value: group.items.filter((item) => item.done).length,
    target: group.items.length,
  }));
}

export function LifeGoalsList({ now }: { now: Date }) {
  const groups = useGoalGroups();
  return (
    <div className={`${styles.lifeScroll} life-goals`} data-life-pane="goals">
      <header className="life-section-header">
        <h1 className={`${styles.lifeSectionTitle} life-section-title`}>Goals</h1>
        <div className={`${styles.lifeSectionDate} life-section-date`}>{formatLifeWeekRange(now)}</div>
      </header>
      {groups.map((group) => (
        <article key={group.label} className="life-goal life-widget">
          <h2 className="life-widget-title">{`${group.label} ${group.value} / ${group.target}`}</h2>
          {group.items.length === 0 ? (
            <>
              <div className="life-muted">No priorities yet.</div>
              <div className="life-muted">Add an item in its station.</div>
            </>
          ) : (
            <div className="life-goal-list">
              {group.items.map((item) => (
                <LifeOption
                  key={item.id}
                  id={`goal-${item.id}`}
                  label={item.text}
                  className={`life-goal-item ${styles.lifeTwoLine} ${styles.lifeGoalItem}`}
                  pressed={item.done}
                  onToggle={() => group.onToggle(item.id)}
                >
                  <span className={`life-goal-check${item.done ? ' is-done' : ''}`}>{item.done ? '✓' : '○'}</span>
                  <span className={`${styles.lifeRowText} life-row-text`}>{item.text}</span>
                  <span className={`${styles.lifeRowMeta} life-muted`}>{item.meta}</span>
                </LifeOption>
              ))}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

interface GoalGroupView {
  label: string;
  value: number;
  target: number;
}

export function GoalBullet({ group }: { group: GoalGroupView }) {
  return (
    <div className="life-goal-chart">
      <div className={`${styles.lifeGoalChartLabel} life-goal-chart-label`}>{group.label}</div>
      <Chart
        hideSummary
        spec={{ kind: 'bullet', hud: true, accent: 'var(--hv-accent)', label: group.label, value: group.value, target: group.target, unit: 'items' }}
      />
    </div>
  );
}

export function SelectedGoalChart() {
  const { selectedId } = useLifeSelection();
  const groups = useGoalGroups();
  const group = groups.find((g) => g.items.some((item) => selectedId === `goal-${item.id}`));
  return group ? <GoalBullet group={group} /> : null;
}

/** Goals' inspector summary: four group totals, then a bullet chart for every group. */
export function LifeGoalsSummary() {
  const groups = useGoalGroups();
  return (
    <>
      <div className={`${styles.lifeSummaryItems} life-goal-summary life-summary-items`}>
        {groups.map((group, index) => (
          <button
            key={group.label}
            type="button"
            className={`${styles.lifeSummaryItem} life-summary-item`}
            data-life-id={`summary-${index}`}
            data-life-label={group.label}
            onClick={() => selectLife(group.items[0] ? `goal-${group.items[0].id}` : `summary-${index}`)}
          >
            <strong>{`${group.value} / ${group.target}`}</strong>
            <span className="life-muted">{group.label}</span>
          </button>
        ))}
      </div>
      {groups.map((group) => (
        <GoalBullet key={group.label} group={group} />
      ))}
    </>
  );
}
