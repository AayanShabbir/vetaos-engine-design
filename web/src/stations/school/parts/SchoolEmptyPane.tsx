import styles from '../SchoolStation.module.css';
import { type SchoolGlyphKind } from '../../../data/school';
import { SchoolGlyph } from './SchoolGlyph';
import { SchoolPlate } from './SchoolPlate';

export interface SchoolEmptyPaneProps {
  name: 'calendar' | 'courses';
  line: string;
  glyph: SchoolGlyphKind;
  hidden: boolean;
}

/** Calendar and Courses sub-views. Legacy schoolEmptyPane() (domains.js:1856-1862 area). */
export function SchoolEmptyPane({ name, line, glyph, hidden }: SchoolEmptyPaneProps) {
  return (
    <div
      className={`${styles.schoolPane} ${styles.schoolEmptyPane} school-pane school-empty-pane`}
      data-school-pane={name}
      hidden={hidden}
    >
      <SchoolPlate />
      <div className={`${styles.schoolEmptyVisual} school-empty-visual`}>
        <span className={`${styles.schoolEmptyIcon} school-empty-icon`}>
          <SchoolGlyph kind={glyph} />
        </span>
        <span className={`${styles.schoolEmptyLine} school-empty-line`}>{line}</span>
      </div>
    </div>
  );
}
