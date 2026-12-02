import { useEffect, useState } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import { useDomains } from '../../data/domainsStore';
import { HARNESS_SPECS } from '../../data/harnesses';
import {
  computeFocusWeekHours,
  formatLifeClockDate,
  formatLifeClockTime,
  formatLifeWeekRange,
  type LifePaneId,
} from '../../data/life';
import { useStation } from '../../shell';
import { LifeGoalsPane } from './LifeGoalsPane';
import { LifeTodayPane } from './LifeTodayPane';
import { LifeWeekPane } from './LifeWeekPane';
import styles from './LifeStation.module.css';

function normalizePane(raw: string | undefined): LifePaneId {
  if (raw === 'week' || raw === 'goals') return raw;
  return 'today';
}

export function LifeStation() {
  const { activeSubTabs } = useStation();
  const { schoolDueItems } = useDomains();
  const activePane = normalizePane(activeSubTabs.life);

  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, []);

  const focusWeek = computeFocusWeekHours().toFixed(1);
  const openSchoolCount = schoolDueItems.filter((item) => !item.done).length;
  const agentsRunningCount = HARNESS_SPECS.filter((h) => h.holoStatus === 'working').length;

  const glanceStats: ReadonlyArray<[string, string]> = [
    [`${focusWeek} h`, 'Focus this week'],
    [String(openSchoolCount), 'School items open'],
    [String(agentsRunningCount), 'Agents running'],
  ];

  const sectionTitle = activePane === 'goals' ? 'Goals' : 'This week';

  return (
    <>
      <div className={`${styles.lifeHero} life-hero`}>
        <div className={`${styles.lifeClock} life-clock`}>
          <div className={`${styles.lifeClockTime} life-clock-time`}>
            {formatLifeClockTime(now)}
          </div>
          <div className={`${styles.lifeClockDate} life-clock-date`}>
            {formatLifeClockDate(now)}
          </div>
        </div>
        <div className={`${styles.lifeGlance} life-glance`}>
          {glanceStats.map(([value, label]) => (
            <div
              key={label}
              className={`${styles.lifeGlanceStat} ${chamferStyles.chamfer} ${chamferStyles.chMd} life-glance-stat`}
            >
              <div className={`${styles.lifeGlanceValue} life-glance-value`}>{value}</div>
              <div className={`${styles.lifeGlanceLabel} life-glance-label`}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      <header className={`${styles.lifeSectionHeader} life-section-header`}>
        <h1 className={`${styles.lifeSectionTitle} life-section-title`}>{sectionTitle}</h1>
        <div className={`${styles.lifeSectionDate} life-section-date`}>
          {formatLifeWeekRange(now)}
        </div>
      </header>

      <LifeTodayPane hidden={activePane !== 'today'} now={now} />
      <LifeWeekPane hidden={activePane !== 'week'} />
      <LifeGoalsPane hidden={activePane !== 'goals'} />
    </>
  );
}
