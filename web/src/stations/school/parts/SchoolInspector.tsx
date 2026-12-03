import { QuickLookThumb } from '../../../components/QuickLook';
import {
  KNOWN_COURSES,
  SCHOOL_COLUMNS,
  schoolColumnKey,
  schoolCourseColor,
  schoolDueDate,
  schoolFormatDue,
  type SchoolDueItem,
} from '../../../data/school';
import styles from '../SchoolPlanet.module.css';
import { SCHOOL_TAB_LABELS, schoolChipId, schoolRowId } from '../schoolAnchor';
import { SchoolPlate } from './SchoolPlate';

export interface SchoolInspectorProps {
  selectedId: string;
  items: SchoolDueItem[];
  today: Date;
  onToggle: (id: string) => void;
  onOpen: (item: SchoolDueItem, origin: HTMLElement) => void;
}

/** Inspector for the one shared selection: an assignment (large preview, facts, done toggle, Quick Look), a course chip, or a tab. */
export function SchoolInspector({ selectedId, items, today, onToggle, onOpen }: SchoolInspectorProps) {
  const item = items.find((candidate) => schoolRowId(candidate.id) === selectedId);
  if (item) {
    const due = schoolDueDate(item, today);
    const group = SCHOOL_COLUMNS.find((spec) => spec.key === schoolColumnKey(item, today))?.title ?? '';
    return (
      <div className={`${styles.schoolInspectorBody} school-inspector-body`} data-school-inspector="item">
        <div className={`${styles.schoolPreview} school-preview`}>
          <SchoolPlate />
          <QuickLookThumb item={item} color={schoolCourseColor(item.course)} onOpen={(_, origin) => onOpen(item, origin)} />
        </div>
        <span className={styles.schoolInspectorCourse} style={{ color: schoolCourseColor(item.course) }}>
          {item.course}
        </span>
        <h2 className={styles.schoolInspectorTitle}>{item.text}</h2>
        <dl className={styles.schoolInspectorFacts}>
          <dt>Due</dt>
          <dd>{due ? schoolFormatDue(due) : 'No date'}</dd>
          <dt>Group</dt>
          <dd>{group}</dd>
        </dl>
        <div className={styles.schoolInspectorActions}>
          <button
            type="button"
            className={`${styles.schoolInspectorAction} school-inspector-done`}
            aria-pressed={item.done}
            aria-label={`Mark ${item.text} ${item.done ? 'not done' : 'done'}`}
            onClick={() => onToggle(item.id)}
          >
            {item.done ? 'Done ✓' : 'Mark done'}
          </button>
          <button
            type="button"
            className={`${styles.schoolInspectorAction} school-inspector-ql`}
            onClick={(event) => onOpen(item, event.currentTarget)}
          >
            Open Quick Look
          </button>
        </div>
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
