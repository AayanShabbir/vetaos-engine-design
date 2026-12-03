import { useEffect, useRef, useState } from 'react';
import { type LifePaneId } from '../../data/life';
import { useStation } from '../../shell';
import { PlanetAnchorLayer, planetGlass, planetStripGlass } from '../../shell/PlanetAnchorLayer';
import { LifeListHeader, onLifeListKey } from './LifeChrome';
import { LifeGoalsList } from './LifeGoalsPane';
import { LifeInspector } from './LifeInspector';
import { clearLifeAnchor, focusLifeAnchor, getLifeSelection, selectLife, useLifeSelection } from './lifeSelection';
import { LifeTodayList, LifeTodayStrip } from './LifeTodayPane';
import { LifeWeekList } from './LifeWeekPane';
import styles from './LifeStation.module.css';

const LIFE_TAB_LABELS = { 'life-tab-today': 'Today', 'life-tab-week': 'Week', 'life-tab-goals': 'Goals' };

function normalizePane(raw: string | undefined): LifePaneId {
  if (raw === 'week' || raw === 'goals') return raw;
  return 'today';
}

export function LifeStation() {
  const { activeSubTabs } = useStation();
  const { selectedId } = useLifeSelection();
  const activePane = normalizePane(activeSubTabs.life);
  const paneRef = useRef<LifePaneId | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Direct load and Back/Forward move the pane; the tab anchor follows it. On return, an item selection is kept.
  useEffect(() => {
    const changed = paneRef.current !== null && paneRef.current !== activePane;
    paneRef.current = activePane;
    if (changed || getLifeSelection().startsWith('life-tab-')) selectLife(`life-tab-${activePane}`);
  }, [activePane]);

  useEffect(() => {
    focusLifeAnchor(selectedId);
  }, [selectedId]);

  useEffect(() => () => clearLifeAnchor(), []);

  return (
    <>
      <aside
        id="life-list"
        className={`${planetGlass} ${styles.lifeList}`}
        data-life-pane={activePane}
        role="listbox"
        aria-label="Life"
        onKeyDown={onLifeListKey}
      >
        <LifeListHeader />
        {activePane === 'today' ? <LifeTodayList now={now} /> : null}
        {activePane === 'week' ? <LifeWeekList now={now} /> : null}
        {activePane === 'goals' ? <LifeGoalsList now={now} /> : null}
      </aside>
      <aside id="life-inspector" className={`${planetGlass} ${styles.lifeInspector} ${selectedId === 'life-tab-today' ? styles.lifeTodayInspector : ''}`}>
        <LifeInspector now={now} pane={activePane} />
      </aside>
      {activePane === 'today' ? (
        <div id="life-strip" className={`${planetStripGlass} ${styles.lifeStrip}`}>
          <LifeTodayStrip />
        </div>
      ) : null}
      <PlanetAnchorLayer prefix="life" selectedId={selectedId} tabLabels={LIFE_TAB_LABELS} />
    </>
  );
}
