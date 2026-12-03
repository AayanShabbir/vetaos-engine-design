import { useEffect, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import { useStation } from '../../shell';
import { curve } from '../../shell/tetherCurve';
import earthStyles from '../../shell/EarthStage.module.css';
import mapStyles from '../engine/map/EngineMapView.module.css';
import '../../shell/earthInjected.css';
import {
  facingLon,
  lifePlanetFrame,
  pillText,
  projectPin,
} from './lifeAnchor';
import { selectLife, useLifeSelection } from './lifeSelection';
import styles from './LifeStation.module.css';

const CUT = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

export function LifeListHeader() {
  const { activeSubTabs, selectSubTab } = useStation();
  const pane = activeSubTabs.life ?? 'today';
  const tabs = [
    ['today', 'Today'],
    ['week', 'Week'],
    ['goals', 'Goals'],
  ] as const;

  return (
    <div className={styles.lifeHeader}>
      <span className={styles.lifeWord}>Life</span>
      <span className={`${styles.lifeMeta} life-muted`}>Earth</span>
      <div id="life-tabs" className={`${chamferStyles.chamfer} ${styles.lifeTabs}`} role="tablist" aria-label="Life sections" style={CUT}>
        {tabs.map(([id, label]) => {
          const selected = pane === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              className={`${chamferStyles.chamfer} ${styles.lifeTab}`}
              style={CUT}
              data-testid={`life-tab-${id}`}
              data-life-id={`life-tab-${id}`}
              data-life-label={label}
              aria-selected={selected}
              onClick={() => {
                selectSubTab('life', id);
                selectLife(`life-tab-${id}`);
              }}
            >
              <span data-testid={`menubar-word-${id}`} aria-pressed={selected ? 'true' : 'false'}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LifeOption({
  id,
  label,
  className,
  children,
  pressed,
  onToggle,
}: {
  id: string;
  label: string;
  className?: string;
  children: ReactNode;
  pressed?: boolean;
  onToggle?: () => void;
}) {
  const { selectedId } = useLifeSelection();
  const selected = selectedId === id;
  return (
    <button
      type="button"
      role="option"
      className={`${chamferStyles.chamfer} ${styles.lifeOption} ${className ?? ''}`}
      style={CUT}
      data-life-id={id}
      data-life-label={label}
      aria-selected={selected}
      aria-pressed={pressed}
      tabIndex={selected ? 0 : -1}
      onClick={() => {
        onToggle?.();
        selectLife(id);
      }}
    >
      {children}
    </button>
  );
}

export function onLifeListKey(event: KeyboardEvent<HTMLElement>): void {
  const options = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]'));
  const idx = options.findIndex((option) => option === document.activeElement);
  const focusAt = (next: number) => {
    const option = options[next];
    const id = option?.getAttribute('data-life-id');
    option?.focus();
    if (id) selectLife(id);
  };
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    focusAt((Math.max(idx, 0) + 1) % options.length);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    focusAt((Math.max(idx, 0) - 1 + options.length) % options.length);
  } else if (event.key === 'Home') {
    event.preventDefault();
    focusAt(0);
  } else if (event.key === 'End') {
    event.preventDefault();
    focusAt(options.length - 1);
  }
}

export function LifeAnchorLayer() {
  const { selectedId } = useLifeSelection();
  const [box, setBox] = useState<{ x: number; y: number; hide: boolean; path: string }>({
    x: 726,
    y: 374,
    hide: false,
    path: curve(726, 374, 368, 80),
  });

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const row = document.querySelector<HTMLElement>(`[data-life-id="${CSS.escape(selectedId)}"]`);
      const frameSize = lifePlanetFrame(window.innerWidth, window.innerHeight);
      const yaw = window.__vetaSolar?.getAnchor?.();
      const facing = yaw ? facingLon(yaw.yaw, yaw.bearing, yaw.restYaw) : 0;
      const anchor = yaw?.anchor ?? { lat: 33, lon: 0 };
      let pin = projectPin(anchor, facing, frameSize.centreX, frameSize.centreY, frameSize.diameter);
      const list = document.getElementById('life-list')?.getBoundingClientRect();
      const inspector = document.getElementById('life-inspector')?.getBoundingClientRect();
      const strip = document.getElementById('life-strip')?.getBoundingClientRect();
      const hits = (x: number, y: number) => {
        const rect = { left: x - 48, right: x + 48, top: y - 16, bottom: y + 16 };
        return [list, inspector, strip].some((panel) => panel && rect.left < panel.right && rect.right > panel.left && rect.top < panel.bottom && rect.bottom > panel.top);
      };
      let hide = false;
      if (hits(pin.x, pin.y)) {
        const dx = pin.x - frameSize.centreX;
        const dy = pin.y - frameSize.centreY;
        const len = Math.hypot(dx, dy) || 1;
        for (let step = 1; step <= 6 && hits(pin.x, pin.y); step += 1) {
          pin = { x: pin.x + (dx / len) * 8, y: pin.y + (dy / len) * 8 };
        }
        hide = hits(pin.x, pin.y);
      }
      const rowBox = row?.getBoundingClientRect();
      const endX = rowBox ? (rowBox.left < frameSize.centreX ? rowBox.right : rowBox.left) : pin.x;
      const endY = rowBox ? rowBox.top + rowBox.height / 2 : pin.y;
      setBox({
        x: pin.x,
        y: pin.y,
        hide,
        path: curve(pin.x, pin.y, endX, endY),
      });
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [selectedId]);

  const row = typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>(`[data-life-id="${CSS.escape(selectedId)}"]`)
    : null;
  const tabLabel = selectedId === 'life-tab-today' ? 'Today' : selectedId === 'life-tab-week' ? 'Week' : selectedId === 'life-tab-goals' ? 'Goals' : '';
  const text = pillText(row?.getAttribute('data-life-label') ?? '', tabLabel, selectedId);

  return (
    <>
      <svg id="life-tether-svg" className={styles.lifeTether} aria-hidden="true">
        {box ? (
          <>
            <path className={`${earthStyles.tetherFringe} tetherFringe`} d={box.path} />
            <path className={`${earthStyles.tetherPath} tetherPath`} d={box.path} />
          </>
        ) : null}
      </svg>
      <div id="life-anchor-layer" className={styles.lifeAnchorLayer}>
        {box && !box.hide ? (
          <div className={`earth-marker-btn ${styles.lifePill}`} style={{ left: box.x, top: box.y }}>
            <span className="earth-marker-dot" />
            <span className="earth-marker-name">{text}</span>
          </div>
        ) : null}
      </div>
    </>
  );
}

export const lifeGlass = `${mapStyles.glass} ${mapStyles.island}`;
export const lifeStripGlass = mapStyles.commBar;
