import {
  KNOWN_COURSES,
  schoolCourseColor,
  schoolDueDate,
  schoolFormatDue,
  type SchoolDueItem,
} from '../../../data/school';
import styles from '../SchoolPlanet.module.css';
import { SCHOOL_TAB_LABELS, schoolChipId, schoolRowId } from '../schoolAnchor';

export interface SchoolInspectorProps {
  selectedId: string;
  items: SchoolDueItem[];
  today: Date;
}

/** Inspector for the one shared selection: an assignment, a course chip, or a tab. Quick Look stays a dialog. */
export function SchoolInspector({ selectedId, items, today }: SchoolInspectorProps) {
  const item = items.find((candidate) => schoolRowId(candidate.id) === selectedId);
  if (item) {
    const due = schoolDueDate(item, today);
    return (
      <div className={`${styles.schoolInspectorBody} school-inspector-body`} data-school-inspector="item">
        <span className={styles.schoolInspectorCourse} style={{ color: schoolCourseColor(item.course) }}>
          {item.course}
        </span>
        <h2 className={styles.schoolInspectorTitle}>{item.text}</h2>
        <span className={styles.schoolInspectorMeta}>{due ? schoolFormatDue(due) : 'No date'}</span>
        <span className={styles.schoolInspectorMeta}>{item.done ? 'Done' : 'Open'}</span>
      </div>
    );
  }

  const course = KNOWN_COURSES.find((candidate) => schoolChipId(candidate) === selectedId);
  if (course) {
    const scoped = course === 'all' ? items : items.filter((candidate) => candidate.course === course);
    const open = scoped.filter((candidate) => !candidate.done).length;
    return (
      <div className={`${styles.schoolInspectorBody} school-inspector-body`} data-school-inspector="course">
        <h2 className={styles.schoolInspectorTitle}>{course === 'all' ? 'All courses' : course}</h2>
        <span className={styles.schoolInspectorMeta}>{`${open} open · ${scoped.length} total`}</span>
      </div>
    );
  }

  return (
    <div className={`${styles.schoolInspectorBody} school-inspector-body`} data-school-inspector="tab">
      <h2 className={styles.schoolInspectorTitle}>{SCHOOL_TAB_LABELS[selectedId] ?? 'School'}</h2>
    </div>
  );
}
