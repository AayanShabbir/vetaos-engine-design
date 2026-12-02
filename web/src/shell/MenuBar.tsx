import { useEffect, useState, type MouseEvent } from 'react';
import {
  ENGINE_TAB_LABELS,
  STATION_MENUS,
  STATIONS,
  type EngineTabId,
  type SubTabStation,
} from '../data/shell';
import { useStation } from './useStation';
import styles from './MenuBar.module.css';

function formatNow(now: Date) {
  return {
    iso: now.toISOString(),
    date: now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }),
    time: now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }),
  };
}

export function MenuBar() {
  const {
    activeDomain,
    activeTab,
    activeEngineTab,
    activeSubTabs,
    athenaOpen,
    selectStation,
    selectEngineTab,
    selectSubTab,
    toggleAthena,
    openCommandPalette,
  } = useStation();

  const [clock, setClock] = useState(() => formatNow(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(formatNow(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const stationMeta = STATIONS.find((s) => s.id === activeDomain) ?? STATIONS[0]!;
  const menuWords = STATION_MENUS[activeDomain];
  const activeTabLabel =
    activeDomain === 'engine'
      ? ENGINE_TAB_LABELS[activeEngineTab]
      : stationMeta.label;

  const handleBrandClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    selectStation('life');
  };

  return (
    <header
      id="veta-menubar"
      className={`veta-menubar ${styles.vetaMenubar}`}
      data-shell-chrome=""
      data-space={activeDomain === 'engine' ? 'engine' : 'apple'}
      role="banner"
      aria-label="VetaOS"
    >
      <div className={`veta-menubar-left ${styles.vetaMenubarLeft}`}>
        <a
          id="veta-brand-logo"
          className={`veta-brand ${styles.vetaBrand}`}
          href="/life"
          aria-label={`VetaOS, ${stationMeta.label}`}
          onClick={handleBrandClick}
        >
          <svg
            className={`veta-brand-mark ${styles.vetaBrandMark}`}
            viewBox="0 0 16 16"
            aria-hidden="true"
          >
            <rect width="16" height="16" rx="4" fill="var(--apple-system-blue)" />
            <path
              d="M4 11.5 L8 4.5 L12 11.5"
              fill="none"
              stroke="var(--apple-white)"
              strokeWidth="1.5"
            />
          </svg>
          <span className="sr-only">VetaOS</span>
        </a>
        <span
          id="veta-station-name"
          className={styles.vetaStationName}
          data-align-group="menubar"
        >
          {stationMeta.label}
        </span>
        <nav
          id="veta-menu-words"
          className={`veta-menu-words ${styles.vetaMenuWords}`}
          aria-label="Station views"
        >
          {menuWords.map((item) => {
            const isPressed =
              activeDomain === 'engine'
                ? activeTab === item.id
                : activeSubTabs[activeDomain as SubTabStation] === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`veta-menu-word ${styles.vetaMenuWord}`}
                data-align-group="menubar"
                data-menu-word={item.id}
                data-testid={`menubar-word-${item.id}`}
                aria-pressed={isPressed}
                onClick={() => {
                  if (activeDomain === 'engine') {
                    selectEngineTab(item.id as EngineTabId);
                  } else {
                    selectSubTab(activeDomain as SubTabStation, item.id);
                  }
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
        <span id="v4-active-tab-name" className="sr-only">
          {activeTabLabel}
        </span>
      </div>

      <div className={`veta-menubar-right ${styles.vetaMenubarRight}`}>
        <span
          id="veta-status"
          className={`veta-status ${styles.vetaStatus}`}
          data-align-group="menubar"
          title="Ready"
          aria-label="Ready"
        >
          <span className={`veta-status-dot ${styles.vetaStatusDot}`} aria-hidden="true" />
          <svg
            className={`veta-status-wifi ${styles.vetaStatusWifi}`}
            viewBox="0 0 16 16"
            aria-hidden="true"
          >
            <path
              d="M2.2 6.2a8.2 8.2 0 0 1 11.6 0M4.7 8.9a4.8 4.8 0 0 1 6.6 0M8 12.2h.01"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <button
          id="btn-veta-ai-toggle"
          className={`veta-menu-btn ${styles.vetaMenuBtn}`}
          type="button"
          aria-expanded={athenaOpen}
          aria-controls="veta-ai-drawer"
          data-align-group="menubar"
          aria-label="Athena"
          data-testid="menubar-athena"
          onClick={toggleAthena}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M6 1.5 7.3 5 11 6.3 7.3 7.6 6 11.5 4.7 7.6 1 6.3 4.7 5 6 1.5ZM12.5 9l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"
              fill="none"
              stroke="currentColor"
              strokeLinejoin="round"
            />
          </svg>
          <span className="sr-only">Athena</span>
        </button>
        <button
          id="command-palette-trigger"
          className={`veta-menu-btn ${styles.vetaMenuBtn}`}
          type="button"
          aria-haspopup="dialog"
          aria-controls="command-palette"
          data-align-group="menubar"
          aria-label="Search"
          data-testid="menubar-search"
          onClick={openCommandPalette}
        >
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3.5 3.5" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Search</span>
        </button>
        <time
          id="veta-date"
          className={`veta-date ${styles.vetaDate}`}
          data-align-group="menubar"
          dateTime={clock.iso}
        >
          {clock.date}
        </time>
        <time
          id="veta-clock"
          className={`veta-clock tabular-nums ${styles.vetaClock}`}
          data-align-group="menubar"
          dateTime={clock.iso}
        >
          {clock.time}
        </time>
      </div>
    </header>
  );
}
