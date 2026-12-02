import { Chart } from '../../components';
import { LIFE_WEEK_DAYS, splitScheduleStart } from '../../data/life';
import { SCHOOL_TIMETABLE } from '../../data/school';
import styles from './LifeStation.module.css';

export function LifeWeekPane({ hidden }: { hidden: boolean }) {
  return (
    <section
      className={`${styles.lifeWeek} life-week`}
      data-life-pane="week"
      hidden={hidden}
    >
      <div className={`${styles.lifeAgenda} life-agenda`}>
        {LIFE_WEEK_DAYS.map((d) => {
          const schedule = SCHOOL_TIMETABLE.find((day) => day.day === d.label);
          return (
            <article key={d.id} className={`${styles.lifeWidget} ${styles.lifeDay} life-widget life-day`}>
              <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>{d.label}</h2>
              {schedule
                ? schedule.blocks.map((block) => (
                    <div
                      key={`${d.id}-${block.course}-${block.time}`}
                      className={`${styles.lifeDayEvent} life-day-event`}
                    >
                      <span className={`${styles.lifeMuted} life-muted`}>
                        {splitScheduleStart(block.time)}
                      </span>
                      <span className={`${styles.lifeRowText} life-row-text`}>
                        {block.kind === 'Lecture' ? block.course : `${block.course} · ${block.kind}`}
                      </span>
                    </div>
                  ))
                : null}
              {d.focus.split(' · ').map((text) => (
                <div
                  key={`${d.id}-${text}`}
                  className={`${styles.lifeDayEvent} ${styles.lifeRowText} life-day-event life-row-text`}
                >
                  {text}
                </div>
              ))}
            </article>
          );
        })}
      </div>

      <section className={`${styles.lifeWidget} ${styles.lifeWeekChart} life-widget life-week-chart`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Focus hours</h2>
        <div className={`${styles.lifeFocusChart} life-focus-chart`}>
          <Chart
            hideSummary
            spec={{
              kind: 'bar',
              label: 'Focus hours',
              unit: 'h',
              lifeFocus: true,
              labels: LIFE_WEEK_DAYS.map((d) => d.label),
              values: LIFE_WEEK_DAYS.map((d) => d.school + d.code),
            }}
          />
        </div>
      </section>
    </section>
  );
}
