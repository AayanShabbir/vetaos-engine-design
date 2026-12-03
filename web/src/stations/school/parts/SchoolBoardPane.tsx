import { SCHOOL_COLUMNS, type SchoolColumnKey, type SchoolDueItem } from '../../../data/school';
import { onPlanetListKey } from '../../../shell/planetListKey';
import styles from '../SchoolStation.module.css';
import { selectSchool } from '../schoolSelection';
import { SchoolColumn } from './SchoolColumn';
import { SchoolToolbar } from './SchoolToolbar';

export interface SchoolBoardPaneProps {
  hidden: boolean;
  today: Date;
  grouped: Record<SchoolColumnKey, SchoolDueItem[]>;
  onToggle: (id: string) => void;
}

/** Board sub-view: toolbar, then one grouped list. Arrow keys move the selection across all groups (SPEC §3.1). */
export function SchoolBoardPane({ hidden, today, grouped, onToggle }: SchoolBoardPaneProps) {
  return (
    <div
      className={`${styles.schoolPane} ${styles.schoolBoardPane} school-pane school-board-pane`}
      data-school-pane="board"
      hidden={hidden}
    >
      <SchoolToolbar />
      <div
        className={`${styles.schoolBoard} school-board`}
        role="listbox"
        aria-label="Assignments"
        onKeyDown={(event) => onPlanetListKey(event, 'data-school-id', selectSchool)}
      >
        {SCHOOL_COLUMNS.map((spec) => (
          <SchoolColumn key={spec.key} spec={spec} items={grouped[spec.key]} today={today} onToggle={onToggle} />
        ))}
      </div>
    </div>
  );
}
