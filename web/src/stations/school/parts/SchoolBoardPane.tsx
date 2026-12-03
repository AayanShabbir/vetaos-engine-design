import {
  SCHOOL_COLUMNS,
  type SchoolColumnKey,
  type SchoolDueItem,
} from '../../../data/school';
import styles from '../SchoolStation.module.css';
import { SchoolColumn } from './SchoolColumn';
import { SchoolToolbar } from './SchoolToolbar';

export interface SchoolBoardPaneProps {
  hidden: boolean;
  today: Date;
  grouped: Record<SchoolColumnKey, SchoolDueItem[]>;
  onToggle: (id: string) => void;
  onOpen: (item: SchoolDueItem, origin: HTMLElement) => void;
}

/** Board sub-view inside the list: toolbar, then the four columns stacked. Up Next and the counts live in the strip. */
export function SchoolBoardPane({ hidden, today, grouped, onToggle, onOpen }: SchoolBoardPaneProps) {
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
      </div>
    </div>
  );
}
