import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { QuickLook } from '../../components/QuickLook';
import { useDomains } from '../../data/domainsStore';
import {
  schoolColumnKey,
  schoolCompareDue,
  schoolCourseColor,
  schoolDueDate,
  schoolFilterItems,
  schoolUpNextItems,
  type SchoolColumnKey,
  type SchoolDueItem,
} from '../../data/school';
import { PlanetAnchorLayer, planetGlass, planetStripGlass } from '../../shell/PlanetAnchorLayer';
import { useStation } from '../../shell';
import styles from './SchoolPlanet.module.css';
import { SchoolBoardPane } from './parts/SchoolBoardPane';
import { SchoolEmptyPane } from './parts/SchoolEmptyPane';
import { SchoolInspector } from './parts/SchoolInspector';
import { SchoolListHeader } from './parts/SchoolListHeader';
import { SchoolUpNext } from './parts/SchoolUpNext';
import { SCHOOL_TAB_LABELS } from './schoolAnchor';
import { clearSchoolAnchor, focusSchoolAnchor, useSchoolSelection } from './schoolSelection';

export interface SchoolStationProps {
  /** True only for the 160 ms outgoing copy rendered by StationSwitcher. */
  isExiting?: boolean;
}

type SchoolPaneId = 'board' | 'calendar' | 'courses';

/** Legacy currentSchoolPane() (domains.js:1684-1688). Unknown or mixed-case values fall back to board. */
function normalizeSchoolPane(raw: string | undefined): SchoolPaneId {
  const value = (raw ?? '').toLowerCase();
  return value === 'calendar' || value === 'courses' ? value : 'board';
}

interface OpenQuickLook {
  item: SchoolDueItem;
  due: Date | null;
  color: string;
  origin: HTMLElement;
}

/** Module-level so `?ql=` opens once per page load, like legacy r18-school-quicklook.js:59-61. */
let deepLinkConsumed = false;

/** School on Mars in the Engine Map composition: list left, inspector right, strip bottom, pin and tether on the planet. */
export function SchoolStation({ isExiting = false }: SchoolStationProps) {
  const { activeSubTabs } = useStation();
  const { schoolDueItems, schoolBoardExtras, schoolCourse, schoolQuery, toggleSchoolItem } = useDomains();
  const { selectedId } = useSchoolSelection();
  const { search } = useLocation();
  const pane = normalizeSchoolPane(activeSubTabs.school);
  const today = new Date();

  const allItems = [...schoolDueItems, ...schoolBoardExtras];
  const visible = schoolFilterItems(allItems, schoolCourse, schoolQuery);
  const grouped: Record<SchoolColumnKey, SchoolDueItem[]> = { overdue: [], week: [], later: [], done: [] };
  visible.forEach((item) => grouped[schoolColumnKey(item, today)].push(item));
  (Object.keys(grouped) as SchoolColumnKey[]).forEach((key) => {
    grouped[key].sort((a, b) => schoolCompareDue(a, b, today));
  });
  const openCount = visible.filter((item) => !item.done).length;

  const [openQL, setOpenQL] = useState<OpenQuickLook | null>(null);

  const openItem = (item: SchoolDueItem, origin: HTMLElement) => {
    setOpenQL({ item, due: schoolDueDate(item, new Date()), color: schoolCourseColor(item.course), origin });
  };

  // Deep link: ?ql=<id> opens the matching rendered thumb once per page load, never on exit copy.
  useEffect(() => {
    if (isExiting || deepLinkConsumed) return;
    const id = new URLSearchParams(search).get('ql');
    if (!id) return;
    const thumb = Array.from(document.querySelectorAll<HTMLButtonElement>('.school-ql-thumb')).find(
      (node) => node.dataset.qlId === id,
    );
    if (!thumb) return;
    deepLinkConsumed = true;
    // Same as legacy target.click(): the thumb's onClick opens Quick Look with the thumb as origin.
    thumb.click();
  }, [isExiting, search, visible]);

  // The planet yaws to the selection. The exiting copy does not take the pin.
  useEffect(() => {
    if (isExiting) return;
    focusSchoolAnchor(selectedId);
  }, [isExiting, selectedId]);

  useEffect(() => () => clearSchoolAnchor(), []);

  return (
    <>
      <aside id="school-list" className={`${planetGlass} ${styles.schoolList}`} aria-label="School">
        <SchoolListHeader />
        <SchoolBoardPane
          hidden={pane !== 'board'}
          today={today}
          grouped={grouped}
          onToggle={toggleSchoolItem}
          onOpen={openItem}
        />
        <SchoolEmptyPane
          name="calendar"
          hidden={pane !== 'calendar'}
          line="No dates on the calendar yet."
          glyph="calendar"
        />
        <SchoolEmptyPane name="courses" hidden={pane !== 'courses'} line="Course plans open here." glyph="done" />
      </aside>
      <aside id="school-inspector" className={`${planetGlass} ${styles.schoolInspector}`}>
        <SchoolInspector selectedId={selectedId} items={allItems} today={today} />
      </aside>
      <div id="school-strip" className={`${planetStripGlass} ${styles.schoolStrip}`}>
        <div className={styles.schoolUpnextSlot}>
          <SchoolUpNext items={schoolUpNextItems(visible, today)} today={today} />
        </div>
        <div className={`${styles.schoolFooter} school-footer`} aria-label="Assignment counts">
          {`${openCount} open · ${grouped.week.length} due this week · ${grouped.done.length} done`}
        </div>
      </div>
      <PlanetAnchorLayer prefix="school" selectedId={selectedId} tabLabels={SCHOOL_TAB_LABELS} />
      <QuickLook
        item={openQL?.item ?? null}
        dueDate={openQL?.due ?? null}
        color={openQL?.color}
        origin={openQL?.origin}
        onClose={() => setOpenQL(null)}
      />
    </>
  );
}
