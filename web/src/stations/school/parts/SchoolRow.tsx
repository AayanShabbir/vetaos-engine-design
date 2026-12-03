import { type CSSProperties } from 'react';
import { QuickLookThumb } from '../../../components/QuickLook';
import {
  schoolCourseColor,
  schoolDueDate,
  schoolFormatDue,
  schoolStart,
  type SchoolColumnKey,
  type SchoolDueItem,
} from '../../../data/school';
import styles from '../SchoolStation.module.css';
import planet from '../SchoolPlanet.module.css';
import { schoolRowId } from '../schoolAnchor';
import { selectSchool, useSchoolSelection } from '../schoolSelection';

export interface SchoolRowProps {
  item: SchoolDueItem;
  today: Date;
  columnKey: SchoolColumnKey;
  onToggle: (id: string) => void;
  onOpen: (item: SchoolDueItem, origin: HTMLElement) => void;
}

/** One assignment row. Legacy schoolRow() (domains.js:1732-1765). Clicking the row toggles it and selects it (Life goal rule). */
export function SchoolRow({ item, today, columnKey, onToggle, onOpen }: SchoolRowProps) {
  const due = schoolDueDate(item, today);
  const late = columnKey === 'overdue' || Boolean(!item.done && due && due < schoolStart(today));
  const color = schoolCourseColor(item.course);
  const rowId = schoolRowId(item.id);
  const { selectedId } = useSchoolSelection();
  const selected = selectedId === rowId;
  const rowClass = [styles.schoolRow, 'school-row', item.done ? `${styles.isDone} is-done` : '', selected ? planet.isSelected : '']
    .filter(Boolean)
    .join(' ');
  const dueClass = [styles.schoolDue, 'school-due', late ? `${styles.isLate} is-late` : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={rowClass}
      role="listitem"
      data-row-id={item.id}
      data-row-domain="school"
      data-school-id={rowId}
      data-school-label={item.text}
      style={{ '--course': color } as CSSProperties}
    >
      <button
        type="button"
        className={`${styles.schoolRowAction} school-row-action`}
        aria-pressed={item.done}
        aria-label={`${item.done ? 'Mark incomplete: ' : 'Mark complete: '}${item.text}`}
        onClick={() => {
          onToggle(item.id);
          selectSchool(rowId);
        }}
      >
        <span className={`${styles.schoolCheck} school-check`} aria-hidden="true">
          {item.done && (
            <svg width={12} height={12} viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
              <path
                d="M2.5 6.2L4.9 8.6L9.5 3.6"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
        <span className={`${styles.schoolTitle} school-title`}>{item.text}</span>
        <span className={`${styles.schoolTagWrap} school-tag-wrap`}>
          <span className={`${styles.schoolTag} school-tag`}>{item.course}</span>
        </span>
        <span className={dueClass}>{due ? schoolFormatDue(due) : 'No date'}</span>
      </button>
      <QuickLookThumb item={item} color={color} onOpen={(_, origin) => onOpen(item, origin)} />
    </div>
  );
}
