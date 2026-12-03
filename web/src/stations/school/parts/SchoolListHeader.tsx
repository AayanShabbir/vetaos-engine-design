import { type CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { useStation } from '../../../shell';
import styles from '../SchoolPlanet.module.css';
import { SCHOOL_TAB_LABELS } from '../schoolAnchor';
import { selectSchool } from '../schoolSelection';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

/** List header: station name, planet, and the Board / Calendar / Courses tabs (testids kept from the top tablist). */
export function SchoolListHeader() {
  const { activeSubTabs, selectSubTab } = useStation();
  const pane = activeSubTabs.school ?? 'board';
  const tabs = ['board', 'calendar', 'courses'] as const;

  return (
    <div className={styles.schoolHeader}>
      <span className={styles.schoolWord}>School</span>
      <span className={`${styles.schoolMeta} school-muted`}>Mars</span>
      <div id="school-tabs" className={`${chamferStyles.chamfer} ${styles.schoolTabs}`} role="tablist" aria-label="School sections" style={CUT}>
        {tabs.map((id) => {
          const selected = pane === id;
          const tabId = `school-tab-${id}`;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              className={`${chamferStyles.chamfer} ${styles.schoolTab}`}
              style={CUT}
              data-testid={tabId}
              data-school-id={tabId}
              data-school-label={SCHOOL_TAB_LABELS[tabId]}
              aria-selected={selected}
              onClick={() => {
                selectSubTab('school', id);
                selectSchool(tabId);
              }}
            >
              <span data-testid={`menubar-word-${id}`} aria-pressed={selected ? 'true' : 'false'}>
                {SCHOOL_TAB_LABELS[tabId]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
