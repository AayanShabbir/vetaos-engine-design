import { useDomains } from '../../data/domainsStore';
import { DEMO_FITNESS_WEEK } from '../../data/fitness';
import { HARNESS_SPECS } from '../../data/harnesses';
import { getTodaySchedule, LIFE_WEEK_DAYS } from '../../data/life';
import { SCHOOL_TIMETABLE } from '../../data/school';
import { useLifeSelection } from './lifeSelection';
import { SelectedGoalChart, useGoalGroups } from './LifeGoalsPane';
import styles from './LifeStation.module.css';

function Empty({ value }: { value: string | undefined }) {
  if (value) return <>{value}</>;
  return <span className={`${styles.isEmpty} is-empty`}>—</span>;
}

export function LifeInspector({ now }: { now: Date }) {
  const { selectedId } = useLifeSelection();
  const { schoolDueItems } = useDomains();
  const groups = useGoalGroups();
  const { day, footLabel } = getTodaySchedule(now);
  const goal = groups.flatMap((group) => group.items.map((item) => ({ group, item }))).find((row) => selectedId === `goal-${row.item.id}`);
  if (goal) {
    return (
      <div>
        <div className={styles.lifeLabel}>{goal.group.label}</div>
        <div className={styles.lifeWrap} style={{ fontSize: 16, fontWeight: 600 }}>{goal.item.text}</div>
        <div className={styles.lifeMuted}>{goal.item.meta || '—'}</div>
        <div className={goal.item.done ? styles.doneText : styles.lifeMuted}>{goal.item.done ? 'Done' : 'Open'}</div>
        <SelectedGoalChart />
      </div>
    );
  }
  if (selectedId.startsWith('week-')) {
    const [, dayId, indexText] = selectedId.split('-');
    const day = LIFE_WEEK_DAYS.find((item) => item.id === dayId);
    const schedule = SCHOOL_TIMETABLE.find((item) => item.day === day?.label);
    return (
      <div>
        <div className={styles.lifeSectionTitle}>{day?.label ?? '—'}</div>
        {schedule?.blocks.map((block) => (
          <div key={`${block.course}-${block.time}`} className="life-detail-row">{`${block.time} · ${block.room}`}</div>
        ))}
        <div className={styles.lifeWrap}>{day?.focus ?? '—'}</div>
        <span className="is-empty" hidden>{indexText}</span>
      </div>
    );
  }
  if (selectedId.startsWith('glance-')) {
    const agents = HARNESS_SPECS.filter((item) => item.holoStatus === 'working').length;
    const value = selectedId === 'glance-school'
      ? String(schoolDueItems.filter((item) => !item.done).length)
      : selectedId === 'glance-agents'
        ? String(agents)
        : '';
    return (
      <div>
        <div className={styles.inspectorValue}>{value || '—'}</div>
        <div className={styles.lifeMuted}>{selectedId.replace('glance-', '')}</div>
      </div>
    );
  }
  const next = day.blocks[0];
  if (selectedId === 'class-next' || selectedId.startsWith('class-block-') || selectedId.startsWith('cal-')) {
    const block = selectedId.startsWith('class-block-')
      ? day.blocks[Number(selectedId.slice('class-block-'.length))]
      : next;
    return (
      <div className="life-class">
        <div className={`${styles.lifeCourse} life-course`}><Empty value={block?.course} /></div>
        <div className="life-class-kind">{block?.kind ?? '—'}</div>
        <div className="life-muted">{block ? `${block.time} · ${block.room}` : footLabel}</div>
      </div>
    );
  }
  if (selectedId.startsWith('due-')) {
    const item = schoolDueItems.find((row) => selectedId === `due-${row.id}`);
    return (
      <div className="life-due">
        <div className="life-course-tag">{item?.course ?? '—'}</div>
        <div className={`${styles.lifeWrap} life-row-text`}>{item?.text ?? '—'}</div>
        <div className="life-due-date">{item?.dueDate ?? '—'}</div>
        <div className="life-muted">{item?.meta ?? '—'}</div>
      </div>
    );
  }
  if (selectedId === 'activity') {
    return (
      <div className="life-activity">
        <div className="life-widget-title">Activity</div>
        <div className="life-move-week">
          <div className="life-move-bars">
            {DEMO_FITNESS_WEEK.map((d) => (
              <div key={d.label} className="life-move-day">
                <span className="life-move-bar" style={{ height: `${Math.max(4, Math.round((d.kcal / 640) * 24))}px` }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className={styles.lifeSectionTitle}>{selectedId.replace('life-tab-', '')}</div>
      <div className={styles.lifeMuted}>Earth</div>
    </div>
  );
}
