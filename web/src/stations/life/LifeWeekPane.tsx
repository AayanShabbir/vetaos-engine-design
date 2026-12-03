import { Chart } from '../../components';
import { LIFE_WEEK_DAYS, formatLifeWeekRange, splitScheduleStart } from '../../data/life';
import { SCHOOL_TIMETABLE } from '../../data/school';
import { LifeOption } from './LifeChrome';
import styles from './LifeStation.module.css';

export function weekRows(day: (typeof LIFE_WEEK_DAYS)[number]) {
  const schedule = SCHOOL_TIMETABLE.find((item) => item.day === day.label);
  return [
    ...(schedule?.blocks ?? []).map((block) => ({
      text: block.kind === 'Lecture' ? block.course : `${block.course} · ${block.kind}`,
      meta: splitScheduleStart(block.time),
    })),
    ...day.focus.split(' · ').map((text) => ({ text, meta: '' })),
  ];
}

export function LifeWeekList({ now }: { now: Date }) {
  return (
    <div className={`${styles.lifeScroll} life-week`} data-life-pane="week">
      <header className="life-section-header">
        <h1 className={`${styles.lifeSectionTitle} life-section-title`}>This week</h1>
        <div className={`${styles.lifeSectionDate} life-section-date`}>{formatLifeWeekRange(now)}</div>
      </header>
      <div className="life-agenda">
        {LIFE_WEEK_DAYS.map((day) => (
          <section key={day.id} className={`${styles.lifeDay} life-day`}>
            <div className={`${styles.lifeLabel} life-widget-title`}>{day.label}</div>
            {weekRows(day).map((row, index) => (
              <LifeOption key={`${day.id}-${index}`} id={`week-${day.id}-${index}`} label={row.text} className={row.meta ? `life-day-event ${styles.lifeTwoLine}` : 'life-day-event'}>
                <span className={`${styles.lifeRowText} life-row-text`}>{row.text}</span>
                {row.meta ? <span className={`${styles.lifeRowMeta} life-muted`}>{row.meta}</span> : null}
              </LifeOption>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

/** Week's inspector summary: the Focus hours chart, filling the inspector height. */
export function LifeWeekSummary() {
  return (
    <section className={`${styles.lifeWeekSummary} life-week-chart life-widget`}>
      <h2 className="life-widget-title">Focus hours</h2>
      <div className={`${styles.lifeFocusChart} life-focus-chart`}>
        <Chart
          hideSummary
          spec={{
            kind: 'bar',
            label: 'Focus hours',
            unit: 'h',
            lifeFocus: true,
            hud: true,
            fill: true,
            accent: 'var(--hv-accent)',
            labels: LIFE_WEEK_DAYS.map((d) => d.label),
            values: LIFE_WEEK_DAYS.map((d) => d.school + d.code),
          }}
        />
      </div>
    </section>
  );
}
