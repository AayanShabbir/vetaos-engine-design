import type { CSSProperties } from 'react';
import { Chart, HarnessOrb } from '../../components';
import chamferStyles from '../../components/chamfer.module.css';
import { useDomains } from '../../data/domainsStore';
import {
  DEMO_ACTIVITY,
  DEMO_FITNESS_HISTORY,
  DEMO_FITNESS_WEEK,
} from '../../data/fitness';
import { HARNESS_SPECS, type HoloStatus } from '../../data/harnesses';
import { getTodaySchedule } from '../../data/life';
import {
  DEMO_MONEY_PAPER,
  demoMoneySeries,
  moneyPct,
  moneyQuote,
  moneyUsd,
} from '../../data/money';
import { useStation } from '../../shell';
import { innerChamfer } from '../../tokens/radius';
import styles from './LifeStation.module.css';

const NESTED_CARD_CUT = innerChamfer(12, 16);
const NESTED_CUT_STYLE = { '--cut': `${NESTED_CARD_CUT}px` } as CSSProperties;
const WIDGET_CHAMFER = `${chamferStyles.chamfer} ${chamferStyles.chLg}`;

function sparklinePoints(values: number[]): string {
  const w = 56;
  const h = 24;
  const pad = 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return values
    .map((value, index) => {
      const x = pad + (index / (values.length - 1)) * (w - pad * 2);
      const y = h - pad - ((value - min) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function harnessStatusLabel(status: HoloStatus): string {
  if (status === 'working') return 'Running';
  if (status === 'attention') return 'Error';
  if (status === 'offline') return 'Offline';
  return 'Idle';
}

function harnessOrbStatus(status: HoloStatus): 'working' | 'idle' | 'error' | 'offline' {
  if (status === 'attention') return 'error';
  return status;
}

export function LifeTodayPane({ hidden, now }: { hidden: boolean; now: Date }) {
  const { schoolDueItems, lifeTasks } = useDomains();
  const { openAthena } = useStation();

  const { day, isToday, footLabel } = getTodaySchedule(now);
  const next = day.blocks[0]!;
  const openSchoolItems = schoolDueItems.filter((item) => !item.done);
  const openLifeTasks = lifeTasks.filter((item) => !item.done);

  const holdingsEntries = Object.entries(DEMO_MONEY_PAPER.holdings);
  const paperSummary = holdingsEntries.reduce(
    (sum, [symbol, holding]) => {
      const q = moneyQuote(symbol);
      sum.value += holding.shares * q.price;
      sum.day += holding.shares * q.change;
      return sum;
    },
    { value: 0, day: 0 },
  );

  return (
    <div
      className={`${styles.lifeGrid} life-grid`}
      data-life-pane="today"
      hidden={hidden}
    >
      {/* 1. Next class */}
      <section className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeClass} life-widget life-class`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Next class</h2>
        <div className={`${styles.lifeCourse} life-course`}>{next.course}</div>
        <div className={`${styles.lifeClassKind} life-class-kind`}>{next.kind}</div>
        <div className={`${styles.lifeMuted} life-muted`}>
          {`${next.time} · ${next.room}`}
        </div>
        <div className={`${styles.lifeWidgetFoot} life-widget-foot`}>{footLabel}</div>
        <div className={`${styles.lifeWideDetail} life-wide-detail`}>
          {day.blocks.slice(1, 3).map((block) => (
            <div
              key={`${block.course}-${block.time}`}
              className={`${styles.lifeDetailRow} life-detail-row`}
            >
              {`${block.time} · ${block.course} · ${block.room}`}
            </div>
          ))}
        </div>
      </section>

      {/* 2. Due soon */}
      <section className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeDue} life-widget life-due`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Due soon</h2>
        {openSchoolItems.slice(0, 4).map((item) => (
          <div key={item.id} className={`${styles.lifeDueRow} life-due-row`}>
            <span
              className={`${styles.lifeCourseTag} ${chamferStyles.chamfer} life-course-tag`}
              style={NESTED_CUT_STYLE}
            >
              {item.course}
            </span>
            <span className={`${styles.lifeRowText} life-row-text`}>{item.text}</span>
            {item.dueDate ? (
              <span className={`${styles.lifeMuted} ${styles.lifeDueDate} life-muted life-due-date`}>
                {item.dueDate}
              </span>
            ) : null}
          </div>
        ))}
      </section>

      {/* 3. Activity */}
      <section className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeActivity} life-widget life-activity`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Activity</h2>
        <div className={`${styles.lifeRings} life-rings`}>
          <Chart
            spec={{ kind: 'rings', rings: [...DEMO_ACTIVITY] }}
            hideSummary
            classNames={{
              rings: `${styles.lifeChartRings} chart-rings`,
              ringValues: `${styles.lifeChartRingValues} chart-ring-values`,
            }}
          />
        </div>
        <div className={`${styles.lifeMoveWeek} life-move-week`}>
          <span className={`${styles.lifeMuted} life-muted`}>7-day Move</span>
          <div className={`${styles.lifeMoveBars} life-move-bars`}>
            {DEMO_FITNESS_WEEK.map((d) => {
              const barH = Math.max(4, Math.round((d.kcal / 640) * 32));
              return (
                <div key={d.label} className={`${styles.lifeMoveDay} life-move-day`}>
                  <span
                    className={`${styles.lifeMoveBar} life-move-bar`}
                    style={{ height: `${barH}px` }}
                    title={`${d.label}: ${d.kcal} kcal`}
                  />
                  <small>{d.label}</small>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Stocks · Paper account */}
      <section className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeStocks} life-widget life-stocks`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Stocks · Paper account</h2>
        {holdingsEntries.map(([symbol, holding]) => {
          const quote = moneyQuote(symbol);
          const series = demoMoneySeries(quote, '1D');
          const latest = series.values[series.values.length - 1] ?? quote.price;
          const change = (latest / series.prevClose - 1) * 100;
          const isUp = change >= 0;
          return (
            <div key={symbol} className={`${styles.lifeStockRow} life-stock-row`}>
              <strong>{symbol}</strong>
              <span className={`${styles.lifeMuted} ${styles.lifeRowText} life-muted life-row-text`}>
                {`${holding.shares} sh · ${moneyUsd(holding.shares * latest)}`}
              </span>
              <svg
                className="money-spark"
                viewBox="0 0 56 24"
                width="44"
                height="20"
                aria-hidden="true"
              >
                <polyline
                  points={sparklinePoints(series.values)}
                  className={`${styles.lifeStockSparkPath} ${isUp ? styles.isUp : styles.isDown}`}
                />
              </svg>
              <span
                className={`${styles.lifeStockChange} ${chamferStyles.chamfer} ${
                  isUp ? `${styles.isUp} is-up` : `${styles.isDown} is-down`
                } life-stock-change`}
                style={NESTED_CUT_STYLE}
              >
                {moneyPct(change)}
              </span>
            </div>
          );
        })}
        <div className={`${styles.lifeDetailRow} life-detail-row`}>
          {`Total ${moneyUsd(paperSummary.value)} · Day ${paperSummary.day >= 0 ? '+' : '−'}${moneyUsd(Math.abs(paperSummary.day))}`}
        </div>
      </section>

      {/* 5. Athena */}
      <section className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeAthena} life-widget life-athena`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Athena</h2>
        <div className={`${styles.lifeAthenaTitle} life-athena-title`}>Your day at a glance</div>
        <p className={`${styles.lifeMuted} life-muted`}>
          {`${openSchoolItems.length} school items are open. Review your priorities and plan a focus block.`}
        </p>
        <div className={`${styles.lifePriorities} life-priorities`}>
          {openLifeTasks.slice(0, 3).map((item) => (
            <div key={item.id} className={`${styles.lifeDetailRow} life-detail-row`}>
              {item.text}
            </div>
          ))}
        </div>
        <button
          type="button"
          className={`${styles.lifeAsk} ${chamferStyles.chamfer} life-ask`}
          style={NESTED_CUT_STYLE}
          onClick={() => openAthena()}
        >
          Ask Athena
        </button>
      </section>

      {/* 6. Running agents */}
      <section className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeAgents} life-widget life-agents`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Running agents</h2>
        <div className={`${styles.lifeAgentGrid} life-agent-grid`}>
          {HARNESS_SPECS.map((harness) => (
            <div key={harness.id} className={`${styles.lifeAgent} life-agent`}>
              <HarnessOrb harness={harness} status={harnessOrbStatus(harness.holoStatus)} size={32} />
              <span className={`${styles.lifeAgentName} life-agent-name`}>{harness.name}</span>
              <span className={`${styles.lifeAgentStatus} life-agent-status`}>
                {harnessStatusLabel(harness.holoStatus)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Today calendar */}
      <section className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeCalendar} life-widget life-calendar`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Today calendar</h2>
        {!isToday ? (
          <div className={`${styles.lifeMuted} life-muted`}>
            {`No classes today. Next: ${footLabel}`}
          </div>
        ) : null}
        {day.blocks.slice(0, isToday ? 3 : 2).map((block) => (
          <div
            key={`${block.course}-${block.time}`}
            className={`${styles.lifeCalendarRow} life-calendar-row`}
          >
            <span className={`${styles.lifeMuted} life-muted`}>{block.time}</span>
            <span>{`${block.course} · ${block.kind}`}</span>
            <span className={`${styles.lifeMuted} life-muted`}>{block.room}</span>
          </div>
        ))}
      </section>

      {/* 8. Recent activity (shown at >= 1700px) */}
      <section className={`${styles.lifeWidget} ${WIDGET_CHAMFER} ${styles.lifeRecent} life-widget life-recent`}>
        <h2 className={`${styles.lifeWidgetTitle} life-widget-title`}>Recent activity</h2>
        {DEMO_FITNESS_HISTORY.slice(0, 4).map((item) => (
          <div key={item.title} className={`${styles.lifeRecentRow} life-recent-row`}>
            <span className={`${styles.lifeRowText} life-row-text`}>{item.title}</span>
            <span className={`${styles.lifeMuted} life-muted`}>{item.meta}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
