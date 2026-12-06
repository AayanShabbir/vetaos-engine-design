import type { CSSProperties } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import { useDomains } from '../../data/domainsStore';
import { DEMO_FITNESS_HISTORY, DEMO_FITNESS_WEEK } from '../../data/fitness';
import { HARNESS_SPECS } from '../../data/harnesses';
import { getTodaySchedule, LIFE_WEEK_DAYS, type LifePaneId } from '../../data/life';
import { DEMO_MONEY_PAPER, moneyQuote, moneyUsd } from '../../data/money';
import { SCHOOL_TIMETABLE, schoolDueDate } from '../../data/school';
import { GoalBullet, LifeGoalsSummary, SelectedGoalChart, useGoalGroups } from './LifeGoalsPane';
import { LifeAthenaBlock, LifeTodayInspector, statusLabel } from './LifeTodayPane';
import { weekRows } from './LifeWeekPane';
import { LifeWeekTimeline } from './LifeWeekTimeline';
import { selectLife, useLifeSelection } from './lifeSelection';
import styles from './LifeStation.module.css';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;
const TAB_LABEL: Record<LifePaneId, string> = { today: 'Today', week: 'Week', goals: 'Goals' };

function TabSummary({ pane, now }: { pane: LifePaneId; now: Date }) {
  if (pane === 'week') return <LifeWeekTimeline now={now} />;
  if (pane === 'goals') return <LifeGoalsSummary />;
  return <LifeTodayInspector />;
}

function ItemDetail({ id, now }: { id: string; now: Date }) {
  const { schoolDueItems } = useDomains();
  const groups = useGoalGroups();
  const { day, footLabel } = getTodaySchedule(now);
  const goal = groups.flatMap((group) => group.items.map((item) => ({ group, item }))).find((row) => id === `goal-${row.item.id}`);
  if (goal) {
    return (
      <div>
        <div className={styles.lifeLabel}>{goal.group.label}</div>
        <div className={styles.lifeItemTitle}>{goal.item.text}</div>
        <div className={styles.lifeMuted}>{goal.item.meta || '—'}</div>
        <div className={goal.item.done ? styles.doneText : styles.lifeMuted}>{goal.item.done ? 'Done' : 'Open'}</div>
        <SelectedGoalChart />
      </div>
    );
  }
  if (id.startsWith('summary-')) {
    const group = groups[Number(id.slice('summary-'.length))];
    if (!group) return null;
    return (
      <div>
        <div className={styles.lifeLabel}>{group.label}</div>
        <div className={styles.lifeItemTitle}>{`${group.value} / ${group.target}`}</div>
        <GoalBullet group={group} />
      </div>
    );
  }
  if (id.startsWith('week-')) {
    const [, dayId, indexText] = id.split('-');
    const day = LIFE_WEEK_DAYS.find((item) => item.id === dayId);
    const row = day ? weekRows(day)[Number(indexText)] : undefined;
    const schedule = SCHOOL_TIMETABLE.find((item) => item.day === day?.label);
    return (
      <div>
        <div className={styles.lifeItemTitle}>{row?.text ?? '—'}</div>
        <div className={styles.lifeSectionTitle}>{day?.label ?? '—'}</div>
        {schedule?.blocks.map((block) => (
          <div key={`${block.course}-${block.time}`} className="life-detail-row">{`${block.time} · ${block.room}`}</div>
        ))}
        <div className={styles.lifeWrap}>{day?.focus ?? '—'}</div>
      </div>
    );
  }
  if (id.startsWith('glance-')) {
    const agents = HARNESS_SPECS.filter((item) => item.holoStatus === 'working').length;
    const value = id === 'glance-school'
      ? String(schoolDueItems.filter((item) => !item.done).length)
      : id === 'glance-agents'
        ? String(agents)
        : '';
    return (
      <div>
        <div className={styles.inspectorValue}>{value || '—'}</div>
        <div className={styles.lifeMuted}>{id.replace('glance-', '')}</div>
      </div>
    );
  }
  if (id === 'class-next' || id.startsWith('class-block-') || id.startsWith('cal-')) {
    const block = id === 'class-next'
      ? day.blocks[0]
      : id.startsWith('class-block-')
        ? day.blocks[Number(id.slice('class-block-'.length))]
        : day.blocks.find((b) => id === `cal-${b.course}-${b.time}`);
    return (
      <div className="life-class">
        <div className={`${styles.lifeCourse} life-course`}>{block?.course ?? '—'}</div>
        <div className="life-class-kind">{block?.kind ?? '—'}</div>
        <div className="life-muted">{block ? `${block.time} · ${block.room}` : footLabel}</div>
      </div>
    );
  }
  if (id.startsWith('due-')) {
    const item = schoolDueItems.find((row) => id === `due-${row.id}`);
    return (
      <div className="life-due">
        <div className="life-course-tag">{item?.course ?? '—'}</div>
        <div className={`${styles.lifeItemTitle} life-row-text`}>{item?.text ?? '—'}</div>
        <div className={`${styles.lifeDueDate} life-due-date`}>
          {item ? schoolDueDate(item, now)?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) ?? '—' : '—'}
        </div>
        <div className="life-muted">{item?.meta ?? '—'}</div>
      </div>
    );
  }
  if (id === 'activity') {
    return (
      <div className="life-activity">
        <div className="life-widget-title">Activity</div>
        <div className="life-move-week">
          <div className="life-move-bars">
            {DEMO_FITNESS_WEEK.map((d) => (
              <div key={d.label} className="life-move-day">
                <span className="life-move-bar" style={{ height: `${Math.max(4, Math.round((d.kcal / 640) * 24))}px` }} />
                <small>{d.label}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (id.startsWith('stock-')) {
    const symbol = id.slice('stock-'.length);
    const holding = Object.entries(DEMO_MONEY_PAPER.holdings).find(([s]) => s === symbol)?.[1];
    const quote = moneyQuote(symbol);
    return (
      <div>
        <div className={styles.lifeLabel}>Paper account</div>
        <div className={styles.lifeItemTitle}>{symbol}</div>
        <div className={styles.lifeMuted}>{holding ? `${holding.shares} sh · ${moneyUsd(holding.shares * quote.price)}` : '—'}</div>
      </div>
    );
  }
  if (id.startsWith('recent-')) {
    const item = DEMO_FITNESS_HISTORY.find((row) => id === `recent-${row.title}`);
    return (
      <div>
        <div className={styles.lifeLabel}>Recent</div>
        <div className={styles.lifeItemTitle}>{item?.title ?? '—'}</div>
        <div className={styles.lifeMuted}>{item?.meta ?? '—'}</div>
      </div>
    );
  }
  if (id.startsWith('agent-')) {
    const harness = HARNESS_SPECS.find((h) => id === `agent-${h.id}`);
    return (
      <div>
        <div className={styles.lifeLabel}>Running agents</div>
        <div className={styles.lifeItemTitle}>{harness?.name ?? '—'}</div>
        <div className={styles.lifeMuted}>{harness ? statusLabel(harness.holoStatus) : '—'}</div>
      </div>
    );
  }
  if (id === 'athena') return <LifeAthenaBlock />;
  return <div className={styles.lifeMuted}>—</div>;
}

/** Tab selected: the tab's summary widgets. Item selected: its details plus a Back link to the tab. */
export function LifeInspector({ now, pane }: { now: Date; pane: LifePaneId }) {
  const { selectedId } = useLifeSelection();
  if (selectedId.startsWith('life-tab-')) {
    return <TabSummary pane={selectedId.slice('life-tab-'.length) as LifePaneId} now={now} />;
  }
  return (
    <>
      <button
        type="button"
        className={`${chamferStyles.chamfer} ${styles.lifeBack} life-back`}
        style={CUT}
        onClick={() => selectLife(`life-tab-${pane}`)}
      >
        {`Back to ${TAB_LABEL[pane]}`}
      </button>
      <ItemDetail id={selectedId} now={now} />
    </>
  );
}
