import type { CSSProperties } from 'react';
import { Chart, HarnessOrb } from '../../components';
import chamferStyles from '../../components/chamfer.module.css';
import { useDomains } from '../../data/domainsStore';
import { DEMO_ACTIVITY, DEMO_FITNESS_HISTORY } from '../../data/fitness';
import { HARNESS_SPECS, type HoloStatus } from '../../data/harnesses';
import { computeFocusWeekHours, formatLifeClockDate, formatLifeClockTime, getTodaySchedule } from '../../data/life';
import { DEMO_MONEY_PAPER, demoMoneySeries, moneyPct, moneyQuote, moneyUsd } from '../../data/money';
import { schoolDueDate } from '../../data/school';
import { useStation } from '../../shell';
import { innerChamfer } from '../../tokens/radius';
import { LifeOption } from './LifeChrome';
import { selectLife } from './lifeSelection';
import styles from './LifeStation.module.css';

const TAG_CUT = { '--cut': `${innerChamfer(6, 8)}px` } as CSSProperties;
const ASK_CUT = { '--cut': `${innerChamfer(8, 8)}px` } as CSSProperties;

export function statusLabel(status: HoloStatus): string {
  if (status === 'working') return 'Running';
  if (status === 'attention') return 'Error';
  if (status === 'offline') return 'Offline';
  return 'Idle';
}

function sparklinePoints(values: number[]): string {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return values
    .map((value, index) => {
      const x = 2 + (index / (values.length - 1)) * 52;
      const y = 22 - ((value - min) / span) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function LifeTodayList({ now }: { now: Date }) {
  const { schoolDueItems } = useDomains();
  const { day, isToday, footLabel } = getTodaySchedule(now);
  const next = day.blocks[0];
  const openSchoolItems = schoolDueItems.filter((item) => !item.done);
  const focus = computeFocusWeekHours().toFixed(1);
  const agents = HARNESS_SPECS.filter((h) => h.holoStatus === 'working').length;
  const glances = [
    ['glance-focus', `${focus} h`, 'Focus this week'],
    ['glance-school', String(openSchoolItems.length), 'School items open'],
    ['glance-agents', String(agents), 'Agents running'],
  ] as const;

  return (
    <div className={`${styles.lifeScroll} life-grid`} data-life-pane="today">
      <div className={`${styles.lifeHero} life-hero`}>
        <div className="life-clock">
          <div className={`${styles.lifeClockTime} life-clock-time`}>{formatLifeClockTime(now)}</div>
          <div className={`${styles.lifeClockDate} life-clock-date`}>{formatLifeClockDate(now)}</div>
        </div>
      </div>
      <div className="life-glance">
        {glances.map(([id, value, label]) => (
          <LifeOption key={id} id={id} label={label} className="life-glance-stat">
            <span className={`${styles.lifeGlanceValue} life-glance-value`}>{value}</span>
            <span className="life-glance-label">{label}</span>
          </LifeOption>
        ))}
      </div>
      <div className={`${styles.lifeLabel} life-widget-title`}>Schedule</div>
      <LifeOption id="class-next" label={next?.course ?? '—'} className={`life-class ${styles.lifeClassCard}`}>
        <span className={styles.lifeClassRow}>
          <span className={`${styles.lifeCourse} life-course`}>{next?.course ?? '—'}</span>
          <span className="life-class-kind">{next?.kind ?? '—'}</span>
        </span>
        <span className={styles.lifeClassRow}>
          <span className={`${styles.lifeRowMeta} life-muted`}>{next ? `${next.time} · ${next.room}` : '—'}</span>
          <span className={`${styles.lifeWidgetFoot} life-widget-foot`}>{footLabel}</span>
        </span>
      </LifeOption>
      {day.blocks.slice(1, 3).map((block, index) => (
        <LifeOption
          key={`${block.course}-${block.time}`}
          id={`class-block-${index + 1}`}
          label={block.course}
          className="life-wide-detail life-detail-row"
        >
          <span className="life-row-text">{`${block.time} · ${block.course} · ${block.room}`}</span>
        </LifeOption>
      ))}
      <div className={`${styles.lifeLabel} life-widget-title`}>Due soon</div>
      <div className="life-due">
        {openSchoolItems.length === 0 ? (
          <div className="life-muted">No school items open.</div>
        ) : (
          openSchoolItems.slice(0, 4).map((item) => (
            <LifeOption key={item.id} id={`due-${item.id}`} label={item.text} className={`life-due-row ${styles.lifeTwoLine}`}>
              <span className={`${styles.lifeRowText} life-row-text`}>{item.text}</span>
              <span className={`${styles.lifeRowMeta} life-muted`}>
                <span className={`${chamferStyles.chamfer} ${styles.lifeCourseTag} life-course-tag`} style={TAG_CUT}>
                  {item.course}
                </span>
                <span className={`${styles.lifeDueDate} life-due-date`}>
                  {schoolDueDate(item, now)?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) ?? '—'}
                </span>
              </span>
            </LifeOption>
          ))
        )}
      </div>
      <div className={`${styles.lifeLabel} life-widget-title`}>Today calendar</div>
      <div className="life-calendar">
        {!isToday ? <div className="life-muted">{`No classes today. ${footLabel}`}</div> : null}
        {day.blocks.length === 0 ? <div className="life-muted">{`No classes today. ${footLabel}`}</div> : null}
        {day.blocks.slice(0, isToday ? 3 : 2).map((block, index) => (
          <LifeOption
            key={`${block.course}-${block.time}`}
            id={index === 0 ? 'class-next' : `cal-${block.course}-${block.time}`}
            label={block.course}
            className="life-calendar-row"
          >
            <span className={`${styles.lifeRowMeta} life-muted`}>{block.time}</span>
            <span className={`${styles.lifeRowText} life-row-text`}>{`${block.course} · ${block.kind}`}</span>
            <span className={`${styles.lifeRowMeta} life-muted`}>{block.room}</span>
          </LifeOption>
        ))}
      </div>
      <div className={`${styles.lifeLabel} life-widget-title`}>Recent</div>
      <div className="life-recent">
        {DEMO_FITNESS_HISTORY.slice(0, 4).map((item) => (
          <LifeOption key={item.title} id={`recent-${item.title}`} label={item.title} className={`life-recent-row ${styles.lifeTwoLine}`}>
            <span className={`${styles.lifeRowText} life-row-text`}>{item.title}</span>
            <span className={`${styles.lifeRowMeta} life-muted`}>{item.meta}</span>
          </LifeOption>
        ))}
      </div>
    </div>
  );
}

export function LifeTodayStrip() {
  const holdings = Object.entries(DEMO_MONEY_PAPER.holdings);
  const paper = holdings.reduce(
    (sum, [symbol, holding]) => {
      const quote = moneyQuote(symbol);
      sum.value += holding.shares * quote.price;
      sum.day += holding.shares * quote.change;
      return sum;
    },
    { value: 0, day: 0 },
  );

  return (
    <>
      <button type="button" className={`${styles.lifeStripCell} life-activity life-widget`} data-life-id="activity" data-life-label="Activity" onClick={() => selectLife('activity')}>
        <span className="life-widget-title">Activity</span>
        <div className={`${styles.lifeRings} life-rings`}>
          <Chart spec={{ kind: 'rings', rings: [...DEMO_ACTIVITY] }} hideSummary classNames={{ rings: 'life-chart-rings chart-rings', ringValues: 'life-chart-ring-values chart-ring-values' }} />
        </div>
      </button>
      <div className={`${styles.lifeStripCell} life-stocks life-widget`}>
        <span className="life-widget-title">Stocks · Paper account</span>
        {holdings.slice(0, 3).map(([symbol, holding]) => {
          const quote = moneyQuote(symbol);
          const series = demoMoneySeries(quote, '1D');
          const latest = series.values[series.values.length - 1] ?? quote.price;
          const change = (latest / series.prevClose - 1) * 100;
          const isUp = change >= 0;
          return (
            <LifeOption key={symbol} id={`stock-${symbol}`} label={symbol} className={`${styles.lifeStockRow} life-stock-row`}>
              <strong>{symbol}</strong>
              <span className={`${styles.lifeRowMeta} life-muted`}>{`${holding.shares} sh · ${moneyUsd(holding.shares * latest)}`}</span>
              <svg viewBox="0 0 56 24" width="44" height="20" aria-hidden="true">
                <polyline points={sparklinePoints(series.values)} className={`${styles.lifeStockSparkPath} ${isUp ? 'is-up' : 'is-down'} life-stock-spark-path`} />
              </svg>
              <span className={`${styles.lifeStockChange} ${isUp ? 'is-up' : 'is-down'} life-stock-change`}>{moneyPct(change)}</span>
            </LifeOption>
          );
        })}
        <div className="life-detail-row">{`Total ${moneyUsd(paper.value)} · Day ${paper.day >= 0 ? '+' : '−'}${moneyUsd(Math.abs(paper.day))}`}</div>
      </div>
    </>
  );
}

export function LifeAthenaBlock() {
  const { schoolDueItems, lifeTasks } = useDomains();
  const { openAthena } = useStation();
  const openSchoolItems = schoolDueItems.filter((item) => !item.done);
  const openLifeTasks = lifeTasks.filter((item) => !item.done);

  return (
    <div className={`${styles.lifeBlock} life-athena life-widget`} data-life-id="athena" data-life-label="Veta" onClick={() => selectLife('athena')} role="button" tabIndex={0}>
      <span className="life-widget-title">Veta</span>
      <div className="life-athena-title">Your day at a glance</div>
      <p className="life-muted">{`${openSchoolItems.length} school items are open. Review your priorities and plan a focus block.`}</p>
      <div className="life-priorities">
        {openLifeTasks.slice(0, 3).map((item) => (
          <div key={item.id} className="life-detail-row">{item.text}</div>
        ))}
      </div>
      <button type="button" className={`${chamferStyles.chamfer} ${styles.lifeAsk} life-ask`} style={ASK_CUT} onClick={(event) => { event.stopPropagation(); openAthena(); }}>
        Ask Veta
      </button>
    </div>
  );
}

export function LifeAgentsBlock() {
  const running = HARNESS_SPECS.filter((h) => h.holoStatus === 'working').length;
  return (
    <section className={`${styles.lifeBlock} ${styles.lifeAgentsRoster} life-agents life-widget`} aria-labelledby="life-agents-title">
      <div className={styles.lifeAgentsHead}>
        <h3 id="life-agents-title" className={`${styles.lifeAgentsTitle} life-widget-title`}>Running agents</h3>
        <span className={styles.lifeAgentsCount}>{`${running} running`}</span>
      </div>
      <div className={`${styles.lifeAgentGrid} life-agent-grid`}>
        {HARNESS_SPECS.map((harness) => (
          <button key={harness.id} type="button" className={`${styles.lifeAgent} life-agent`} data-life-id={`agent-${harness.id}`} data-life-label={harness.name} onClick={() => selectLife(`agent-${harness.id}`)}>
            <HarnessOrb harness={harness} status={harness.holoStatus === 'attention' ? 'error' : harness.holoStatus} size={16} />
            <span className={`${styles.lifeAgentName} life-agent-name`}>{harness.name}</span>
            <span className="life-agent-status">{statusLabel(harness.holoStatus)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** Today's inspector summary: the Veta block, then Running agents. */
export function LifeTodayInspector() {
  return (
    <>
      <LifeAthenaBlock />
      <LifeAgentsBlock />
    </>
  );
}
