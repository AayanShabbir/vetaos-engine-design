import { useState } from 'react';
import { useDomains } from '../../../data/domainsStore';
import { KNOWN_COURSES, schoolCourseColor } from '../../../data/school';
import styles from '../SchoolStation.module.css';
import chamferStyles from '../../../components/chamfer.module.css';
import { schoolChipId } from '../schoolAnchor';
import { selectSchool } from '../schoolSelection';

/** Course chips, search and add inputs. Legacy renderSchoolPanel toolbar (domains.js:1889-1940). A chip click filters and selects. */
export function SchoolToolbar() {
  const { schoolCourse, schoolQuery, setSchoolCourse, setSchoolQuery, addSchoolItem } = useDomains();
  const [draft, setDraft] = useState('');

  return (
    <div className={`${styles.schoolToolbar} school-toolbar`}>
      <div className={`${styles.schoolChips} school-chips`} role="group" aria-label="Filter by course">
        {KNOWN_COURSES.map((id) => {
          const active = schoolCourse === id;
          return (
            <button
              key={id}
              type="button"
              className={`${chamferStyles.chamfer} ${chamferStyles.chMd} ${styles.schoolChip} school-chip${active ? ` ${styles.isActive} is-active` : ''}`}
              data-testid={`school-chip-${id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              data-school-id={schoolChipId(id)}
              data-school-label={id === 'all' ? 'All' : id}
              aria-pressed={active}
              onClick={() => {
                setSchoolCourse(id);
                selectSchool(schoolChipId(id));
              }}
            >
              {id !== 'all' && (
                <span
                  className={`${styles.schoolDot} school-dot`}
                  style={{ backgroundColor: schoolCourseColor(id) }}
                />
              )}
              <span className="school-chip-label">{id === 'all' ? 'All' : id}</span>
            </button>
          );
        })}
      </div>

      <label className={`${styles.schoolSearch} school-search`}>
        <svg
          className={styles.schoolSearchIcon}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="7" cy="7" r="4.25" />
          <path d="M10.2 10.2L13 13" strokeLinecap="round" />
        </svg>
        <input
          id="school-search"
          className={`${chamferStyles.chamfer} ${chamferStyles.chSm} ${styles.schoolSearchInput} school-search-input`}
          type="search"
          placeholder="Search"
          aria-label="Search assignments"
          value={schoolQuery}
          onChange={(e) => setSchoolQuery(e.target.value)}
        />
      </label>

      <label className={`${styles.schoolAdd} school-add`}>
        <input
          id="school-add"
          className={`${chamferStyles.chamfer} ${chamferStyles.chSm} ${styles.schoolAddInput} school-add-input`}
          type="text"
          placeholder="Add assignment…"
          aria-label="Add assignment"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            if (!draft.trim()) return;
            addSchoolItem(draft, schoolCourse !== 'all' ? schoolCourse : 'CHEM-107');
            setDraft('');
          }}
        />
      </label>
    </div>
  );
}
