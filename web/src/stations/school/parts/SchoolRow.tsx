import { type CSSProperties, type KeyboardEvent } from 'react';
import {
  schoolCourseColor,
  schoolDueDate,
  schoolFormatDue,
  schoolStart,
  type SchoolColumnKey,
  type SchoolDueItem,
} from '../../../data/school';
import styles from '../SchoolStation.module.css';
import chamferStyles from '../../../components/chamfer.module.css';
import planet from '../SchoolPlanet.module.css';
import { schoolRowId } from '../schoolAnchor';
import { selectSchool, useSchoolSelection } from '../schoolSelection';

export interface SchoolRowProps {
  item: SchoolDueItem;
  today: Date;
  columnKey: SchoolColumnKey;
  onToggle: (id: string) => void;
}

/** One compact assignment row (SPEC E3, Life row tokens). The row is a listbox option; its button toggles done and selects. */
export function SchoolRow({ item, today, columnKey, onToggle }: SchoolRowProps) {
  const due = schoolDueDate(item, today);
  const late = columnKey === 'overdue' || Boolean(!item.done && due && due < schoolStart(today));
  const color = schoolCourseColor(item.course);
  const rowId = schoolRowId(item.id);
  const { selectedId } = useSchoolSelection();
  const selected = selectedId === rowId;
  const rowClass = [styles.schoolRow, 'school-row', item.done ? `${styles.isDone} is-done` : '', selected ? planet.isSelected : '']
    .filter(Boolean)
    .join(' ');
  const dueClass = [styles.schoolDue, 'school-due', late ? `${styles.isLate} is-late` : ''].filter(Boolean).join(' ');

  return (
    <div
      className={rowClass}
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      data-row-id={item.id}
      data-row-domain="school"
      data-school-id={rowId}
      data-school-label={item.text}
      style={{ '--course': color } as CSSProperties}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        // Enter or Space on the row itself selects it; the inner button keeps its own click.
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectSchool(rowId);
        }
      }}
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
              <path d="M2.5 6.2L4.9 8.6L9.5 3.6" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        <span className={`${styles.schoolRowText} school-row-text`}>
          <span className={`${styles.schoolTitle} school-title`}>{item.text}</span>
          <span className={styles.schoolRowMeta}>
            <span className={`${styles.schoolTagWrap} school-tag-wrap`}>
              <span className={`${chamferStyles.chamfer} ${chamferStyles.chSm} ${styles.schoolTag} school-tag`}>{item.course}</span>
            </span>
            <span className={dueClass}>{due ? schoolFormatDue(due) : 'No date'}</span>
          </span>
        </span>
      </button>
    </div>
  );
}
