import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HarnessOrb } from '../components/HarnessOrb';
import { HARNESS_SPECS } from '../data/harnesses';
import { useEngineMap } from '../data/engineMapStore';
import { HARNESS_PROVENANCE, UNMAPPED_CLUSTER_IDS } from '../data/engineProvenance';
import { useOptics } from '../hooks/useOptics';
import { useStation } from './useStation';
import './earthInjected.css';
import styles from './EarthStage.module.css';

declare global {
  interface Window {
    VetaV3Shell?: {
      selectHarness: (id: string) => void;
      getState: () => { selectedHarnessId: string; reducedMotion: boolean };
      syncViewpoint: (preset: string) => void;
      setReducedMotion: (reduced: boolean) => void;
    };
  }
}

export interface EarthStageProps {
  loadEarthEngine?: () => Promise<unknown>;
}

function specFor(id: string) {
  return HARNESS_SPECS.find((item) => item.id === id) ?? HARNESS_SPECS[0];
}

const EarthHost = memo(function EarthHost({ forceFallback }: { forceFallback: boolean }) {
  return (
    <>
      <canvas id="earth-webgl-canvas" className={`earth-webgl-canvas ${styles.webglCanvas}`} aria-hidden="true" />
      <div
        id="earth-markers-layer"
        className={`earth-markers-layer ${styles.markersLayer}`}
        aria-label="Mapped harness orbital markers"
      />
      <div id="earth-fallback" className={`earth-fallback ${styles.fallback}`} hidden={forceFallback ? undefined : true}>
        <div className={`earth-fallback-banner ${styles.fallbackBanner}`} role="status" aria-live="polite">
          <span className="provenance-dot" aria-hidden="true" />
          <span>WebGL unavailable — showing 2D map fallback</span>
        </div>
        <div className={`earth-fallback-visual ${styles.fallbackVisual}`}>
          <svg
            id="earth-fallback-svg"
            className={`earth-fallback-svg ${styles.fallbackSvg}`}
            viewBox="0 0 440 440"
            role="img"
            aria-label="2D orthographic orbital fallback globe"
          >
            <circle className="earth-orbit-ring" cx="220" cy="220" r="202" />
            <ellipse className="earth-orbit-ring-accent" cx="220" cy="220" rx="194" ry="80" transform="rotate(-18 220 220)" />
            <circle className="earth-limb-circle" cx="220" cy="220" r="144" />
            <ellipse className="earth-graticule" cx="220" cy="220" rx="144" ry="50" />
            <ellipse className="earth-graticule" cx="220" cy="220" rx="144" ry="104" />
            <ellipse className="earth-graticule" cx="220" cy="220" rx="58" ry="144" />
            <ellipse className="earth-graticule" cx="220" cy="220" rx="108" ry="144" />
            <line className="earth-graticule" x1="76" y1="220" x2="364" y2="220" />
            <line className="earth-graticule" x1="220" y1="76" x2="220" y2="364" />
            <g id="earth-fallback-pins" />
          </svg>
        </div>
      </div>
    </>
  );
});

function curve(x1: number, y1: number, x2: number, y2: number, vertical = false): string {
  if (vertical) {
    const cy = y1 + (y2 - y1) * 0.45;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${cy.toFixed(1)}, ${x2.toFixed(1)} ${cy.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  const mx = (x1 + x2) * 0.5;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${mx.toFixed(1)} ${y1.toFixed(1)}, ${mx.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export function EarthStage({ loadEarthEngine }: EarthStageProps) {
  const { activeDomain, activeEngineTab } = useStation();
  const { optics, setReducedMotion } = useOptics();
  const { selectedHarnessId, selectHarness } = useEngineMap();
  const [importFailed, setImportFailed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const tetherRef = useRef<SVGSVGElement>(null);
  const isEngine = activeDomain === 'engine';
  const isOrbital = isEngine && activeEngineTab === 'orbital';
  const showTethers = isOrbital && optics.earthBackdrop === 'on';
  const reduced =
    optics.reducedMotion || document.documentElement.getAttribute('data-motion') === 'reduced';

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        if (loadEarthEngine) await loadEarthEngine();
        else {
          const specifier = '/js/earth.js';
          await import(/* @vite-ignore */ specifier);
        }
      } catch {
        if (!cancelled) setImportFailed(true);
      }
    };
    void run();
    return () => {
      cancelled = true;
      window.__vetaEngine?.simulateWebGLFallback?.(true);
      delete window.VetaV3Shell;
    };
  }, [loadEarthEngine]);

  useEffect(() => {
    window.VetaV3Shell = {
      selectHarness,
      getState: () => ({
        selectedHarnessId,
        reducedMotion: optics.reducedMotion,
      }),
      syncViewpoint: () => undefined,
      setReducedMotion,
    };
    return () => {
      delete window.VetaV3Shell;
    };
  }, [optics.reducedMotion, selectHarness, selectedHarnessId, setReducedMotion]);

  useLayoutEffect(() => {
    const svg = tetherRef.current;
    if (!svg) return;
    const paint = () => {
      svg.replaceChildren();
      if (!showTethers) return;
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
      const harness =
        HARNESS_PROVENANCE.find((item) => item.id === selectedHarnessId) ?? HARNESS_PROVENANCE[0];
      const markerId = harness?.earthAnchorId || selectedHarnessId;
      const marker = document.querySelector(`[data-marker-id="${markerId}"]`);
      const stage = stageRef.current;
      let bx = vw * 0.5;
      let by = vh * 0.5;
      if (marker instanceof HTMLElement && marker.style.display !== 'none') {
        const pr = marker.getBoundingClientRect();
        if (pr.width || pr.height) {
          bx = pr.left + pr.width * 0.5;
          by = pr.top + pr.height * 0.5;
        }
      } else if (stage) {
        const sr = stage.getBoundingClientRect();
        if (sr.width && sr.height) {
          bx = sr.left + sr.width * 0.5;
          by = sr.top + sr.height * 0.5;
        }
      }
      const roleClass = harness?.roleClass || 'root';
      const add = (d: string, side: string, pulse: string | null, dur: string) => {
        const tone = `is-role-${roleClass} is-harness-${selectedHarnessId}`;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        path.setAttribute('class', `hv-tether-path is-${side} ${tone} ${styles.tetherPath} ${side === 'left' ? styles.tetherLeft : ''}`);
        path.setAttribute('data-tether-side', side);
        path.setAttribute('data-harness-id', selectedHarnessId);
        const fringe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        fringe.setAttribute('d', d);
        fringe.setAttribute('class', `hv-tether-fringe is-${side} ${styles.tetherFringe}`);
        fringe.setAttribute('data-tether-side', side);
        svg.append(path, fringe);
        if (!pulse) return;
        const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('r', pulse);
        dot.setAttribute('class', `hv-tether-pulse ${tone} ${styles.tetherPulse}`);
        dot.setAttribute('data-harness-id', selectedHarnessId);
        const motion = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
        motion.setAttribute('dur', dur);
        motion.setAttribute('repeatCount', 'indefinite');
        motion.setAttribute('path', d);
        dot.appendChild(motion);
        svg.appendChild(dot);
      };
      const inspector = document.getElementById('harness-inspector');
      const dock = document.getElementById('harness-dock');
      const comm = document.getElementById('harness-comm-bar');
      if (inspector && inspector.getAttribute('data-collapsed') !== 'true') {
        const rr = inspector.getBoundingClientRect();
        add(curve(bx, by, rr.left, rr.top + rr.height * 0.36), 'right', reduced ? null : '3.2', '1.7s');
      }
      if (dock && dock.getAttribute('data-collapsed') !== 'true') {
        const lr = dock.getBoundingClientRect();
        const row = document.querySelector('#harness-dock-list .harness-row-btn[aria-selected="true"]');
        const ar = row instanceof HTMLElement ? row.getBoundingClientRect() : null;
        const ty =
          ar && ar.height > 0
            ? Math.max(lr.top + 30, Math.min(lr.bottom - 20, ar.top + ar.height * 0.5))
            : lr.top + lr.height * 0.36;
        add(curve(lr.right, ty, bx, by), 'left', reduced ? null : '2.8', '1.9s');
      }
      if (comm) {
        const cr = comm.getBoundingClientRect();
        add(curve(bx, by, cr.left + cr.width * 0.5, cr.top, true), 'comm', null, '1.7s');
      }
    };
    paint();
    window.addEventListener('resize', paint);
    return () => window.removeEventListener('resize', paint);
  }, [reduced, selectedHarnessId, showTethers]);

  const unmapped = UNMAPPED_CLUSTER_IDS.map((id) => HARNESS_PROVENANCE.find((item) => item.id === id)).filter(
    (item): item is NonNullable<typeof item> => Boolean(item),
  );

  return (
    <>
      <div
        ref={stageRef}
        id="earth-stage"
        className={`earth-stage ${styles.earthStage}`}
        data-space={isEngine ? 'engine' : 'apple'}
        data-tab={isEngine ? activeEngineTab : undefined}
        data-earth-backdrop={optics.earthBackdrop}
        role="region"
        aria-label="Persistent 3D Earth backdrop"
        aria-hidden={!isEngine}
      >
        <EarthHost forceFallback={importFailed} />
        <div
          className={`engine-unmapped-cluster ${styles.unmappedCluster}`}
          aria-label={`Unmapped: ${unmapped.map((item) => item.name).join(', ')}`}
        >
          <span>{`Unmapped · ${unmapped.length}`}</span>
          {unmapped.map((item) => {
            const spec = specFor(item.id);
            if (!spec) return null;
            return <HarnessOrb key={item.id} harness={spec} status={item.holoStatus} size={16} />;
          })}
        </div>
      </div>
      <svg
        ref={tetherRef}
        id="tether-svg"
        className={`tether-svg ${styles.tetherSvg}`}
        data-space={isEngine ? 'engine' : 'apple'}
        aria-hidden="true"
      />
    </>
  );
}
