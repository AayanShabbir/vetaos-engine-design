import {
  SCHOOL_COLUMNS,
  schoolUpNextItems,
  type SchoolColumnKey,
  type SchoolDueItem,
} from '../../../data/school';
import styles from '../SchoolStation.module.css';
import { SchoolColumn } from './SchoolColumn';
import { SchoolToolbar } from './SchoolToolbar';
import { SchoolUpNext } from './SchoolUpNext';

export interface SchoolBoardPaneProps {
  hidden: boolean;
  today: Date;
  visible: SchoolDueItem[];
  grouped: Record<SchoolColumnKey, SchoolDueItem[]>;
  onToggle: (id: string) => void;
  onOpen: (item: SchoolDueItem, origin: HTMLElement) => void;
}

/** Board sub-view: toolbar, four columns, Up Next, footer. Legacy renderSchoolPanel board (domains.js:1925-1977). */
export function SchoolBoardPane({ hidden, today, visible, grouped, onToggle, onOpen }: SchoolBoardPaneProps) {
  const openCount = visible.filter((item) => !item.done).length;
  const weekCount = grouped.week.length;
  const doneCount = grouped.done.length;

  return (
    <div
      className={`${styles.schoolPane} ${styles.schoolBoardPane} school-pane school-board-pane`}
      data-school-pane="board"
      hidden={hidden}
    >
      <SchoolToolbar />
      <div className={`${styles.schoolBoard} school-board`}>
        {SCHOOL_COLUMNS.map((spec) => (
          <SchoolColumn
            key={spec.key}
            spec={spec}
            items={grouped[spec.key]}
            today={today}
            onToggle={onToggle}
            onOpen={onOpen}
          />
        ))}
        <SchoolUpNext items={schoolUpNextItems(visible, today)} today={today} />
      </div>
      <div className={`${styles.schoolFooter} school-footer`} aria-label="Assignment counts">
        {`${openCount} open · ${weekCount} due this week · ${doneCount} done`}
      </div>
    </div>
  );
}
