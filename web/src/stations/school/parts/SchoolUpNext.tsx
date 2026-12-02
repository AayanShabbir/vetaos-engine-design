import {
  schoolCourseColor,
  schoolDueDate,
  schoolStart,
  type SchoolDueItem,
} from '../../../data/school';
import styles from '../SchoolStation.module.css';
import { SchoolPlate } from './SchoolPlate';

export interface SchoolUpNextProps {
  items: SchoolDueItem[];
  today: Date;
}

/** Up Next aside. Legacy schoolUpNext() (domains.js:1997-2035). Items come from schoolUpNextItems(). */
export function SchoolUpNext({ items, today }: SchoolUpNextProps) {
  const start = schoolStart(today);

  return (
    <aside className={`${styles.schoolUpnext} school-upnext`} aria-label="Up next">
      <SchoolPlate />
      <header className={`${styles.schoolColHead} school-col-head`}>
        <h2 className={`${styles.schoolColTitle} school-col-title`}>Up next</h2>
      </header>
      <div className={`${styles.schoolUpnextList} school-upnext-list`}>
        {items.length === 0 ? (
          <div className={`${styles.schoolColEmpty} school-col-empty`}>
            <span className="school-col-empty-label">Nothing scheduled</span>
          </div>
        ) : (
          items.map((item) => {
            const due = schoolDueDate(item, today);
            const days = due ? Math.round((due.getTime() - start.getTime()) / 86400000) : 0;
            const unit = days === 0 ? 'today' : Math.abs(days) === 1 ? 'day' : 'days';
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.schoolNext} school-next`}
                style={{ ['--course' as string]: schoolCourseColor(item.course) }}
              >
                <span className={`${styles.schoolNextCopy} school-next-copy`}>
                  <span className={`${styles.schoolNextTitle} school-next-title`}>{item.text}</span>
                  <span className={`${styles.schoolNextMeta} school-next-meta`}>{item.course}</span>
                </span>
                <span className={`${styles.schoolNextDays} school-next-days`}>
                  <span
                    className={`${styles.schoolNextNum} school-next-num${days < 0 ? ` ${styles.isLate} is-late` : ''}`}
                  >
                    {String(days)}
                  </span>
                  <span className={`${styles.schoolNextUnit} school-next-unit`}>{unit}</span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
