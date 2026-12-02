import { type SchoolColumnSpec, type SchoolDueItem } from '../../../data/school';
import styles from '../SchoolStation.module.css';
import { SchoolGlyph } from './SchoolGlyph';
import { SchoolPlate } from './SchoolPlate';
import { SchoolRow } from './SchoolRow';

export interface SchoolColumnProps {
  spec: SchoolColumnSpec;
  items: SchoolDueItem[];
  today: Date;
  onToggle: (id: string) => void;
  onOpen: (item: SchoolDueItem, origin: HTMLElement) => void;
}

/** One board column. Legacy schoolColumn() (domains.js:1966-1995). */
export function SchoolColumn({ spec, items, today, onToggle, onOpen }: SchoolColumnProps) {
  const countClass = spec.key === 'overdue'
    ? `${styles.schoolColCount} ${styles.isAlert} school-col-count is-alert`
    : `${styles.schoolColCount} school-col-count`;

  return (
    <section className={`${styles.schoolCol} school-col`} data-column={spec.key}>
      <SchoolPlate />
      <header className={`${styles.schoolColHead} school-col-head`}>
        <span className={`${styles.schoolColIcon} school-col-icon`} style={{ color: spec.color }}>
          <SchoolGlyph kind={spec.kind} />
        </span>
        <h2 className={`${styles.schoolColTitle} school-col-title`}>{spec.title}</h2>
        <span className={countClass}>
          <span className={`${styles.schoolColCountNum} school-col-count-num`}>{items.length}</span>
        </span>
      </header>
      <div className={`${styles.schoolColList} school-col-list`} role="list">
        {items.length === 0 ? (
          <div className={`${styles.schoolColEmpty} school-col-empty`}>
            <span className={`${styles.schoolColEmptyIcon} school-col-empty-icon`}>
              <SchoolGlyph kind="done" />
            </span>
            <span className="school-col-empty-label">{spec.empty}</span>
          </div>
        ) : (
          items.map((item) => (
            <SchoolRow
              key={item.id}
              item={item}
              today={today}
              columnKey={spec.key}
              onToggle={onToggle}
              onOpen={onOpen}
            />
          ))
        )}
      </div>
    </section>
  );
}
