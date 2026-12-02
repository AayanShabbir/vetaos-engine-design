import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ENGINE_STATUSBAR_METRICS } from '../data/engine';
import {
  ENGINE_TAB_LABELS,
  ENGINE_TAB_ORDER,
  STATIONS,
  type EngineTabId,
} from '../data/shell';
import { useStation } from './useStation';
import styles from './EngineChrome.module.css';

function formatEngineClock(now: Date): string {
  return now.toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function EngineTabIcon({ tab }: { tab: EngineTabId }) {
  if (tab === 'orbital') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c4 4 4 14 0 18M12 3c-4 4-4 14 0 18" />
      </svg>
    );
  }
  if (tab === 'pipelines') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="5" cy="5" r="2" />
        <circle cx="19" cy="5" r="2" />
        <circle cx="12" cy="19" r="2" />
        <path d="M5 7v3h14V7M12 10v7" />
      </svg>
    );
  }
  if (tab === 'fleet') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="7" r="3" />
        <circle cx="5" cy="9" r="2" />
        <circle cx="19" cy="9" r="2" />
        <path d="M7 20v-2a5 5 0 0 1 10 0v2zM2 19v-2a3 3 0 0 1 3-3M22 19v-2a3 3 0 0 0-3-3" />
      </svg>
    );
  }
  if (tab === 'overview') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20V11h4v9M10 20V4h4v16M16 20v-6h4v6M3 20h18" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
    </svg>
  );
}

export function EngineChrome() {
  const { activeDomain, activeEngineTab, previousStation, selectEngineTab, leaveEngine } =
    useStation();
  const isEngine = activeDomain === 'engine';
  const prevLabel = STATIONS.find((s) => s.id === previousStation)?.label ?? 'Life';

  const [clockText, setClockText] = useState(() => formatEngineClock(new Date()));
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(formatEngineClock(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % ENGINE_TAB_ORDER.length;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + ENGINE_TAB_ORDER.length) % ENGINE_TAB_ORDER.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = ENGINE_TAB_ORDER.length - 1;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const currentTab = ENGINE_TAB_ORDER[idx];
      if (currentTab) selectEngineTab(currentTab);
      return;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = ENGINE_TAB_ORDER[nextIdx];
      if (targetTab) selectEngineTab(targetTab);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <>
      <button
        id="engine-back"
        className={`chamfer ch-sm ${styles.engineBack}`}
        type="button"
        data-shell-chrome="engine"
        data-space={isEngine ? 'engine' : 'apple'}
        data-testid="engine-back"
        aria-label={`Back to ${prevLabel}`}
        onClick={leaveEngine}
      >
        <svg
          className={`engine-back-arrow ${styles.engineBackArrow}`}
          width="12"
          height="12"
          viewBox="0 0 12 12"
          aria-hidden="true"
        >
          <path
            d="M7.5 2.5 L3.5 6 L7.5 9.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span id="engine-back-label" className={styles.engineBackLabel}>
          {prevLabel}
        </span>
        <kbd className={`engine-back-esc ${styles.engineBackEsc}`}>Esc</kbd>
      </button>

      <div
        id="prism-dock-wrap"
        className={`prism-dock-wrap ${styles.prismDockWrap}`}
        hidden={!isEngine}
      >
        <nav
          id="prism-dock"
          className={`prism-dock v4-liquid-glass ${styles.prismDock}`}
          role="tablist"
          aria-label="VetaOS Engine Sectors"
          aria-orientation="vertical"
        >
          {ENGINE_TAB_ORDER.map((tab, idx) => {
            const active = activeEngineTab === tab;
            const label = ENGINE_TAB_LABELS[tab];
            return (
              <button
                key={tab}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`tab-btn-${tab}`}
                className={`dock-tab ${active ? `is-active ${styles.dockTabActive}` : ''} ${styles.dockTab}`}
                type="button"
                role="tab"
                data-v4-tab={tab}
                data-tab={tab}
                data-testid={`engine-tab-${tab}`}
                aria-controls={`panel-${tab}`}
                aria-selected={active}
                aria-current={active ? 'page' : undefined}
                aria-label={label}
                title={label}
                tabIndex={active ? 0 : -1}
                onClick={() => selectEngineTab(tab)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <EngineTabIcon tab={tab} />
                <span className="sr-only">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <footer
        id="engine-statusbar"
        className={`engine-statusbar v4-liquid-glass ${styles.engineStatusbar}`}
        data-space={isEngine ? 'engine' : 'apple'}
        role="contentinfo"
        aria-label="Engine status"
      >
        <span id="status-active">{ENGINE_STATUSBAR_METRICS.activeRuns} active runs</span>
        <span id="status-queue">Queue {ENGINE_STATUSBAR_METRICS.queue}</span>
        <span id="status-spend">Spend today ${ENGINE_STATUSBAR_METRICS.spendToday.toFixed(2)}</span>
        <span>
          {ENGINE_STATUSBAR_METRICS.rigName}{' '}
          <i className={`status-dot is-green ${styles.statusDot}`} aria-hidden="true">
            ●
          </i>
        </span>
        <span id="status-harnesses">
          Harnesses {ENGINE_STATUSBAR_METRICS.totalHarnesses} ·{' '}
          {ENGINE_STATUSBAR_METRICS.mappedHarnesses} mapped
        </span>
        <time id="engine-status-clock" aria-label="Local time">
          {clockText}
        </time>
      </footer>
    </>
  );
}
