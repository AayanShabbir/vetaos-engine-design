import { useEffect, useState } from 'react';
import mapStyles from '../stations/engine/map/EngineMapView.module.css';
import earthStyles from './EarthStage.module.css';
import './earthInjected.css';
import { facingLon, lifePlanetFrame, pillText, projectPin } from './planetAnchor';
import styles from './PlanetAnchor.module.css';
import { curve } from './tetherCurve';

export const planetGlass = `${mapStyles.glass} ${mapStyles.island}`;
export const planetStripGlass = mapStyles.commBar;

export interface PlanetAnchorLayerProps {
  /** Station key. Element ids are `${prefix}-list|inspector|strip|tether-svg|anchor-layer`; rows carry `data-${prefix}-id` and `data-${prefix}-label`. */
  prefix: 'life' | 'school' | 'money';
  selectedId: string;
  /** Pill text for tab anchors, keyed by tab id. */
  tabLabels: Record<string, string>;
}

/** The one pin and one tether for a planet station (SPEC §4.3). Moved from Life unchanged except for the prefix. */
export function PlanetAnchorLayer({ prefix, selectedId, tabLabels }: PlanetAnchorLayerProps) {
  const [box, setBox] = useState<{ x: number; y: number; hide: boolean; path: string }>({
    x: 726,
    y: 374,
    hide: false,
    path: curve(726, 374, 368, 80),
  });

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const frameSize = lifePlanetFrame(window.innerWidth, window.innerHeight);
      const yaw = window.__vetaSolar?.getAnchor?.();
      const facing = yaw ? facingLon(yaw.yaw, yaw.bearing, yaw.restYaw) : 0;
      const anchor = yaw?.anchor ?? { lat: 33, lon: 0 };
      let pin = projectPin(anchor, facing, frameSize.centreX, frameSize.centreY, frameSize.diameter);
      const list = document.getElementById(`${prefix}-list`)?.getBoundingClientRect();
      const inspector = document.getElementById(`${prefix}-inspector`)?.getBoundingClientRect();
      const strip = document.getElementById(`${prefix}-strip`)?.getBoundingClientRect();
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
      // Tether runs from the inspector's left edge at its title (padding 8 + half a 20px line) to the pin.
      setBox({
        x: pin.x,
        y: pin.y,
        hide,
        path: curve(inspector?.left ?? pin.x, (inspector?.top ?? pin.y) + 18, pin.x, pin.y),
      });
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [prefix, selectedId]);

  const row = typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>(`[data-${prefix}-id="${CSS.escape(selectedId)}"]`)
    : null;
  const text = pillText(row?.getAttribute(`data-${prefix}-label`) ?? '', tabLabels[selectedId] ?? '', selectedId);

  return (
    <>
      <svg id={`${prefix}-tether-svg`} className={styles.tether} aria-hidden="true">
        {box ? (
          <>
            <path className={`${earthStyles.tetherFringe} tetherFringe`} d={box.path} />
            <path className={`${earthStyles.tetherPath} tetherPath`} d={box.path} />
          </>
        ) : null}
      </svg>
      <div id={`${prefix}-anchor-layer`} className={styles.anchorLayer}>
        {box && !box.hide ? (
          <div className={`earth-marker-btn ${styles.pill}`} style={{ left: box.x, top: box.y }}>
            <span className="earth-marker-dot" />
            <span className="earth-marker-name">{text}</span>
          </div>
        ) : null}
      </div>
    </>
  );
}
