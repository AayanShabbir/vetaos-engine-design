import {
  schoolCourseColor,
  schoolDueDate,
  schoolFormatDue,
  type SchoolDueItem,
} from '../../../data/school';
import styles from '../SchoolStation.module.css';
import { schoolRowId } from '../schoolAnchor';
import { selectSchool } from '../schoolSelection';

export interface SchoolUpNextProps {
  items: SchoolDueItem[];
  today: Date;
}

/** Up Next: up to three cards side by side in the strip (SPEC §6, E3). Items come from schoolUpNextItems(). */
export function SchoolUpNext({ items, today }: SchoolUpNextProps) {
  if (items.length === 0) {
    return (
      <div className={`${styles.schoolUpnext} school-upnext`} aria-label="Up next">
        <div className={`${styles.schoolColEmpty} school-col-empty`}>
          <span className="school-col-empty-label">Nothing scheduled</span>
        </div>
      </div>
    );
  }
  return (
    <div className={`${styles.schoolUpnext} school-upnext`} role="group" aria-label="Up next">
      {items.slice(0, 3).map((item) => {
        const due = schoolDueDate(item, today);
        return (
          <button
            key={item.id}
            type="button"
            className={`${styles.schoolNext} school-next`}
            style={{ ['--course' as string]: schoolCourseColor(item.course) }}
            title={item.text}
            onClick={() => selectSchool(schoolRowId(item.id))}
          >
            <span className={`${styles.schoolNextTitle} school-next-title`}>{item.text}</span>
            <span className={`${styles.schoolNextMeta} school-next-meta`}>{item.course}</span>
            <span className={`${styles.schoolNextDue} school-next-due`}>{due ? schoolFormatDue(due) : 'No date'}</span>
          </button>
        );
      })}
    </div>
  );
}
