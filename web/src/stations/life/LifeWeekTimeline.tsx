import { useState, type CSSProperties } from 'react';
import { useDomains } from '../../data/domainsStore';
import { LIFE_WEEK_DAYS, getTodaySchedule } from '../../data/life';
import { schoolCourseColor, schoolDueDate } from '../../data/school';
import { selectLife, useLifeSelection } from './lifeSelection';
import styles from './LifeStation.module.css';

export const TL_START = 7 * 60;
export const TL_END = 22 * 60;
const SPAN = TL_END - TL_START;
const HOURS = Array.from({ length: 16 }, (_, i) => 7 + i);

/** Percent of the 7:00-22:00 window for a minutes-of-day value. */
export const tlPct = (minutes: number) => ((minutes - TL_START) / SPAN) * 100;

/** '8:30–9:30a' / '11:30a–2:30p' -> minutes of day. A start with no suffix takes the end's, unless that would put it after the end. */
export function parseBlockTime(time: string): { start: number; end: number } | null {
  const [s = '', e = ''] = time.split('–');
  const m = (t: string, mer: string) => {
    const [h, min = '0'] = t.replace(/[ap]$/, '').split(':');
    const hh = Number(h) % 12;
    return (mer === 'p' ? hh + 12 : hh) * 60 + Number(min);
  };
  const endMer = e.slice(-1);
  if (!/[ap]/.test(endMer)) return null;
  const end = m(e, endMer);
  const startMer = /[ap]$/.test(s) ? s.slice(-1) : endMer;
  let start = m(s, startMer);
  if (start > end && !/[ap]$/.test(s)) start = m(s, startMer === 'p' ? 'a' : 'p');
  return Number.isFinite(start) && Number.isFinite(end) ? { start, end } : null;
}

interface TlItem {
  id: string;
  title: string;
  time: string;
  place: string;
  start: number;
  end: number;
  rowId?: string;
  color?: string;
  lane: number;
  lanes: number;
}

/** Side-by-side lanes: each overlapping cluster gets as many lanes as it needs. */
export function assignLanes(items: Omit<TlItem, 'lane' | 'lanes'>[]): TlItem[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || a.end - b.end);
  const out: TlItem[] = [];
  let cluster: TlItem[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -1;
  const flush = () => {
    cluster.forEach((it) => (it.lanes = laneEnds.length));
    out.push(...cluster);
    cluster = [];
    laneEnds = [];
  };
  for (const raw of sorted) {
    if (raw.start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((end) => end <= raw.start);
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = raw.end;
    clusterEnd = Math.max(clusterEnd, raw.end);
    cluster.push({ ...raw, lane, lanes: 1 });
  }
  flush();
  return out;
}

const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? 'a' : 'p'}`;
const clock = (d: Date) => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;

/** Week's inspector summary: today's hourly timeline. Data is the existing timetable and due items only; neither has a calendar-event or due time-of-day field. */
export function LifeWeekTimeline({ now }: { now: Date }) {
  const { schoolDueItems } = useDomains();
  const { selectedId } = useLifeSelection();
  const [local, setLocal] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);

  const { day, isToday } = getTodaySchedule(now);
  const weekDay = LIFE_WEEK_DAYS.find((d) => d.id === now.toLocaleDateString('en-US', { weekday: 'short' }));
  const raw: Omit<TlItem, 'lane' | 'lanes'>[] = [];
  if (isToday && weekDay) {
    day.blocks.forEach((block, index) => {
      const t = parseBlockTime(block.time);
      if (!t) return;
      const start = Math.max(t.start, TL_START);
      const end = Math.min(t.end, TL_END);
      if (end <= start) return;
      raw.push({
        id: `class-${index}`,
        title: block.kind === 'Lecture' ? block.course : `${block.course} ${block.kind}`,
        time: block.time,
        place: block.room,
        start,
        end,
        rowId: `week-${weekDay.id}-${index}`,
        color: schoolCourseColor(block.course),
      });
    });
  }
  const items = assignLanes(raw);
  const dueToday = schoolDueItems.filter((item) => !item.done && schoolDueDate(item, now)?.toDateString() === now.toDateString());
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const nowVisible = nowMin >= TL_START && nowMin <= TL_END;
  const shown = hover ?? focus;
  const detail = items.find((i) => i.id === shown);
  const isSelected = (i: TlItem) => (i.rowId ? selectedId === i.rowId : local === i.id);

  return (
    <section className={`${styles.lifeTimeline} life-week-timeline life-widget`} data-testid="life-week-timeline">
      <header className={styles.lifeTimelineHead}>
        <h2 className="life-widget-title">Today</h2>
        <span className={`${styles.lifeMeta} life-muted`}>{now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
      </header>
      {dueToday.length > 0 ? (
        <div className={styles.lifeTimelineDue} data-testid="life-timeline-due">
          <span className={styles.lifeMeta}>Due today</span>
          {dueToday.slice(0, 3).map((item) => (
            <span key={item.id} className={styles.lifeTimelineDueItem} title={`${item.course} · ${item.text}`}>{`${item.course} · ${item.text}`}</span>
          ))}
          {dueToday.length > 3 ? <span className={styles.lifeMeta}>{`+${dueToday.length - 3} more`}</span> : null}
        </div>
      ) : null}
      {items.length === 0 && dueToday.length === 0 ? <div className={`${styles.lifeMuted} life-muted`}>Nothing scheduled today</div> : null}
      <div className={styles.lifeTimelineGrid} data-testid="life-timeline-grid">
        <div className={styles.lifeTimelineTrack} data-testid="life-timeline-track">
          {HOURS.map((h) => (
            <div key={h} className={styles.lifeTimelineHour} data-hour={h} style={{ top: `${tlPct(h * 60)}%` }}>
              <span className={styles.lifeTimelineHourLabel}>{hourLabel(h)}</span>
            </div>
          ))}
          {items.map((item) => {
            const range = `${item.time} · ${item.place}`;
            return (
              <button
                key={item.id}
                type="button"
                className={styles.lifeTimelineBlock}
                data-testid={`life-timeline-block-${item.id}`}
                data-start={item.start}
                data-end={item.end}
                aria-pressed={isSelected(item)}
                aria-label={`${item.title}, ${item.time}, ${item.place}`}
                title={`${item.title}, ${range}`}
                aria-describedby={detail?.id === item.id ? 'life-timeline-detail' : undefined}
                style={{
                  top: `${tlPct(item.start)}%`,
                  height: `${tlPct(item.end) - tlPct(item.start)}%`,
                  left: `calc(var(--tl-label) + (100% - var(--tl-label)) * ${item.lane / item.lanes})`,
                  width: `calc((100% - var(--tl-label)) / ${item.lanes})`,
                  '--blk': item.color,
                } as CSSProperties}
                onMouseEnter={() => setHover(item.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setFocus(item.id)}
                onBlur={() => setFocus(null)}
                onClick={() => (item.rowId ? selectLife(item.rowId) : setLocal(item.id))}
              >
                <span className={styles.lifeTimelineBlockTitle}>{item.title}</span>
                <span className={styles.lifeTimelineBlockMeta}>{range}</span>
              </button>
            );
          })}
          {detail ? (
            <div
              id="life-timeline-detail"
              role="tooltip"
              className={styles.lifeTimelineDetail}
              data-testid="life-timeline-detail"
              style={tlPct(detail.start) < 50 ? { top: `${tlPct(detail.end)}%` } : { bottom: `${100 - tlPct(detail.start)}%` }}
            >
              <strong>{detail.title}</strong>
              <span>{detail.time}</span>
              <span>{detail.place}</span>
            </div>
          ) : null}
          {nowVisible ? (
            <div className={styles.lifeTimelineNow} data-testid="life-timeline-now" style={{ top: `${tlPct(nowMin)}%` }} aria-hidden="true" />
          ) : null}
        </div>
      </div>
      {nowVisible ? <span className="sr-only" data-testid="life-timeline-now-label">{`Now, ${clock(now)}`}</span> : null}
    </section>
  );
}
