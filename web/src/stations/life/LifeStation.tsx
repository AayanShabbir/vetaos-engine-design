import { useEffect, useState } from 'react';
import { type LifePaneId } from '../../data/life';
import { useStation } from '../../shell';
import { LifeAnchorLayer, LifeListHeader, lifeGlass, lifeStripGlass, onLifeListKey } from './LifeChrome';
import { LifeGoalsList, LifeGoalsStrip } from './LifeGoalsPane';
import { LifeInspector } from './LifeInspector';
import { clearLifeAnchor, focusLifeAnchor, useLifeSelection } from './lifeSelection';
import { LifeTodayList, LifeTodayStrip } from './LifeTodayPane';
import { LifeWeekList, LifeWeekStrip } from './LifeWeekPane';
import styles from './LifeStation.module.css';

function normalizePane(raw: string | undefined): LifePaneId {
  if (raw === 'week' || raw === 'goals') return raw;
  return 'today';
}

export function LifeStation() {
  const { activeSubTabs } = useStation();
  const { selectedId } = useLifeSelection();
  const activePane = normalizePane(activeSubTabs.life);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    focusLifeAnchor(selectedId);
  }, [selectedId]);

  useEffect(() => () => clearLifeAnchor(), []);

  return (
    <>
      <aside
        id="life-list"
        className={`${lifeGlass} ${styles.lifeList}`}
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
      <aside id="life-inspector" className={`${lifeGlass} ${styles.lifeInspector}`}>
        <LifeInspector now={now} />
      </aside>
      <div id="life-strip" className={`${lifeStripGlass} ${styles.lifeStrip}`}>
        {activePane === 'today' ? <LifeTodayStrip /> : null}
        {activePane === 'week' ? <LifeWeekStrip /> : null}
        {activePane === 'goals' ? <LifeGoalsStrip /> : null}
      </div>
      <LifeAnchorLayer />
    </>
  );
}
