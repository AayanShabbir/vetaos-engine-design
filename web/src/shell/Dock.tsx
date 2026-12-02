import { useCallback, useEffect, useRef } from 'react';
import { STATIONS, type StationId } from '../data/shell';
import { DOCK_ICON_PALETTE } from '../tokens/palette';
import { useStation } from './useStation';
import styles from './Dock.module.css';

const MAX_SCALE = 1.32;
const MAX_LIFT = 10;
const RADIUS = 156;
const EASE = 0.28;
const SQUIRCLE_D =
  'M18 2 H46 C57.5 2 62 6.5 62 18 V46 C62 57.5 57.5 62 46 62 H18 C6.5 62 2 57.5 2 46 V18 C2 6.5 6.5 2 18 2 Z';
const GEAR_D =
  'M28.2 12.5 H35.8 L37 17.5 L41 19.2 L45.4 16.4 L50.8 21.8 L48 26.2 L49.7 30.2 L54.5 31.4 V32.6 L49.7 33.8 L48 37.8 L50.8 42.2 L45.4 47.6 L41 44.8 L37 46.5 L35.8 51.5 H28.2 L27 46.5 L23 44.8 L18.6 47.6 L13.2 42.2 L16 37.8 L14.3 33.8 L9.5 32.6 V31.4 L14.3 30.2 L16 26.2 L13.2 21.8 L18.6 16.4 L23 19.2 L27 17.5 Z';

function scaleForDistance(distance: number): number {
  const abs = Math.abs(distance);
  if (abs >= RADIUS) return 1;
  const t = 0.5 * (1 + Math.cos((Math.PI * abs) / RADIUS));
  return 1 + (MAX_SCALE - 1) * t;
}

function isReducedMotion(): boolean {
  if (document.documentElement.getAttribute('data-motion') === 'reduced') return true;
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function DockStationGlyph({ id }: { id: StationId }) {
  if (id === 'life') {
    const p = DOCK_ICON_PALETTE.life;
    return (
      <g>
        <path
          d="M14 32 L32 16 L50 32 L46 32 V49 H18 V32 Z"
          fill="rgba(0,0,0,0.24)"
          transform="translate(0,2)"
        />
        <path d="M40 20 H44.5 V27 L40 23 Z" fill={p.chimney} />
        <path
          d="M18 30.5 L32 18.5 L46 30.5 V47.5 C46 48.3 45.3 49 44.5 49 H19.5 C18.7 49 18 48.3 18 47.5 Z"
          fill="url(#veta-life-wall)"
        />
        <path
          d="M12.5 31.5 L32 15 L51.5 31.5"
          fill="none"
          stroke={DOCK_ICON_PALETTE.white}
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M28 49 V37.5 C28 35.3 29.8 33.5 32 33.5 C34.2 33.5 36 35.3 36 37.5 V49 Z"
          fill="url(#veta-life-door)"
        />
        <rect x="21.5" y="34.5" width="4.5" height="5.5" rx="1" fill={p.window} />
        <rect x="38" y="34.5" width="4.5" height="5.5" rx="1" fill={p.window} />
      </g>
    );
  }
  if (id === 'school') {
    const p = DOCK_ICON_PALETTE.school;
    return (
      <g>
        <path
          d="M10 27 L32 17 L54 27 L32 37 Z"
          fill="rgba(0,0,0,0.24)"
          transform="translate(0,2)"
        />
        <path
          d="M20 32.5 V41.5 C20 46.2 44 46.2 44 41.5 V32.5 L32 37.5 Z"
          fill="url(#veta-sch-base)"
        />
        <path d="M10 26.5 L32 16.5 L54 26.5 L32 36.5 Z" fill="url(#veta-sch-cap)" />
        <path
          d="M10 26.5 L32 36.5 L54 26.5"
          fill="none"
          stroke="rgba(201,94,0,0.28)"
          strokeWidth="1.2"
        />
        <path
          d="M32 26.5 L48 31 V40.5"
          fill="none"
          stroke={p.tassel}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="26.5" r="2.2" fill={p.button} />
        <path d="M46 40.5 H50 L51 47 H45 Z" fill={p.tasselTip} />
      </g>
    );
  }
  if (id === 'fitness') {
    const p = DOCK_ICON_PALETTE.fitness;
    const rings: ReadonlyArray<[number, string, string, number]> = [
      [20, 'url(#veta-fit-r1)', '106 20', 5.2],
      [13.5, 'url(#veta-fit-r2)', '66 19', 5.2],
      [7, 'url(#veta-fit-r3)', '35 10', 4.8],
    ];
    return (
      <g>
        {rings.map(([r, stroke, dasharray, sw]) => (
          <g key={r}>
            <circle
              cx="32"
              cy="32"
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={sw}
            />
            <circle
              cx="32"
              cy="32"
              r={r}
              fill="none"
              stroke={stroke}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeDasharray={dasharray}
              transform="rotate(-90 32 32)"
            />
          </g>
        ))}
        <circle cx="32" cy="12" r="1.6" fill={p.dot1} />
        <circle cx="32" cy="18.5" r="1.5" fill={p.dot2} />
        <circle cx="32" cy="25" r="1.4" fill={p.dot3} />
      </g>
    );
  }
  if (id === 'money') {
    return (
      <g>
        {[20, 30, 40].map((x) => (
          <line
            key={x}
            x1={x}
            y1="15"
            x2={x}
            y2="47"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
          />
        ))}
        <line
          x1="12"
          y1="47"
          x2="52"
          y2="47"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d="M14 44 L24 33 L32 37.5 L48 19 V47 H14 Z" fill="url(#veta-mon-area)" />
        <path
          d="M14 44 L24 33 L32 37.5 L48 19"
          fill="none"
          stroke="rgba(0,0,0,0.22)"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(0,1.5)"
        />
        <path
          d="M14 44 L24 33 L32 37.5 L48 19 M40.5 19 H48 V26.5"
          fill="none"
          stroke={DOCK_ICON_PALETTE.white}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="33" r="2.5" fill={DOCK_ICON_PALETTE.white} />
        <circle cx="32" cy="37.5" r="2.5" fill={DOCK_ICON_PALETTE.white} />
      </g>
    );
  }
  if (id === 'knowledge') {
    const p = DOCK_ICON_PALETTE.knowledge;
    return (
      <g>
        <rect
          x="11.5"
          y="20.5"
          width="41"
          height="27.5"
          rx="3.5"
          fill="rgba(28,8,56,0.45)"
          transform="translate(0,1.5)"
        />
        <path d="M14 18.5 Q23 16 32 21 V45.5 Q23 41.5 14 44 Z" fill="url(#veta-kn-l)" />
        <path d="M50 18.5 Q41 16 32 21 V45.5 Q41 41.5 50 44 Z" fill="url(#veta-kn-r)" />
        <line
          x1="32"
          y1="21"
          x2="32"
          y2="45.5"
          stroke="rgba(104,40,184,0.38)"
          strokeWidth="1.6"
        />
        {[25.5, 30.5, 35.5].map((y) => (
          <g key={y}>
            <line
              x1="17.5"
              y1={y}
              x2="28"
              y2={y + 0.8}
              stroke="rgba(130,70,210,0.34)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <line
              x1="36"
              y1={y + 0.8}
              x2="46.5"
              y2={y}
              stroke="rgba(130,70,210,0.34)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        ))}
        <path d="M37.5 20.5 V31 L39.8 29 L42 31 V19.5 Z" fill={p.bookmark} />
      </g>
    );
  }
  if (id === 'engine') {
    const p = DOCK_ICON_PALETTE.engine;
    return (
      <g>
        <circle cx="32" cy="32" r="19" fill={p.aura} opacity="0.16" />
        <ellipse
          cx="32"
          cy="32"
          rx="21"
          ry="7.5"
          fill="none"
          stroke="rgba(111,227,255,0.32)"
          strokeWidth="1.8"
          transform="rotate(28 32 32)"
        />
        <circle
          cx="32"
          cy="32"
          r="11.5"
          fill="url(#veta-eng-orb)"
          stroke={p.stroke}
          strokeWidth="2"
        />
        <ellipse
          cx="32"
          cy="32"
          rx="22"
          ry="8"
          fill="none"
          stroke="url(#veta-eng-ring)"
          strokeWidth="2.4"
          transform="rotate(-28 32 32)"
        />
        <circle cx="32" cy="32" r="4.2" fill={p.core} />
        <circle
          cx="48.5"
          cy="23"
          r="3"
          fill={p.stroke}
          stroke={DOCK_ICON_PALETTE.white}
          strokeWidth="1"
        />
      </g>
    );
  }
  const p = DOCK_ICON_PALETTE.settings;
  return (
    <g>
      <circle
        cx="32"
        cy="32"
        r="23.5"
        fill="rgba(20,22,26,0.34)"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
      />
      <path d={GEAR_D} fill="rgba(0,0,0,0.28)" transform="translate(0,1.5)" />
      <path d={GEAR_D} fill="url(#veta-set-gear)" />
      <circle
        cx="32"
        cy="32"
        r="10.5"
        fill="url(#veta-set-well)"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.2"
      />
      <circle cx="32" cy="32" r="5" fill="url(#veta-set-gear)" />
      <circle cx="32" cy="32" r="1.8" fill={p.center} />
    </g>
  );
}

function DockStationDefs({ id }: { id: StationId }) {
  const stops = DOCK_ICON_PALETTE.bgStops[id];
  return (
    <defs>
      <linearGradient id={`veta-bg-${id}`} x1="0" y1="0" x2="0" y2="1">
        {stops.map(([offset, color]) => (
          <stop key={offset} offset={offset} stopColor={color} />
        ))}
      </linearGradient>
      <linearGradient id={`veta-shine-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={DOCK_ICON_PALETTE.whiteLower} stopOpacity="0.42" />
        <stop offset="38%" stopColor={DOCK_ICON_PALETTE.whiteLower} stopOpacity="0.06" />
        <stop offset="58%" stopColor={DOCK_ICON_PALETTE.black} stopOpacity="0" />
        <stop offset="100%" stopColor={DOCK_ICON_PALETTE.black} stopOpacity="0.30" />
      </linearGradient>
      <linearGradient id={`veta-rim-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={DOCK_ICON_PALETTE.whiteLower} stopOpacity="0.62" />
        <stop offset="45%" stopColor={DOCK_ICON_PALETTE.whiteLower} stopOpacity="0.16" />
        <stop offset="100%" stopColor={DOCK_ICON_PALETTE.black} stopOpacity="0.28" />
      </linearGradient>
      {id === 'life' && (
        <>
          <linearGradient id="veta-life-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.white} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.life.wallBottom} />
          </linearGradient>
          <linearGradient id="veta-life-door" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.life.doorTop} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.life.doorBottom} />
          </linearGradient>
        </>
      )}
      {id === 'school' && (
        <>
          <linearGradient id="veta-sch-cap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.white} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.school.capBottom} />
          </linearGradient>
          <linearGradient id="veta-sch-base" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.school.baseTop} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.school.baseBottom} />
          </linearGradient>
        </>
      )}
      {id === 'fitness' && (
        <>
          <linearGradient id="veta-fit-r1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.fitness.r1a} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.fitness.r1b} />
          </linearGradient>
          <linearGradient id="veta-fit-r2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.fitness.r2a} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.fitness.r2b} />
          </linearGradient>
          <linearGradient id="veta-fit-r3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.fitness.r3a} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.fitness.r3b} />
          </linearGradient>
        </>
      )}
      {id === 'money' && (
        <linearGradient id="veta-mon-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={DOCK_ICON_PALETTE.whiteLower} stopOpacity="0.45" />
          <stop offset="100%" stopColor={DOCK_ICON_PALETTE.whiteLower} stopOpacity="0.02" />
        </linearGradient>
      )}
      {id === 'knowledge' && (
        <>
          <linearGradient id="veta-kn-l" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.white} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.knowledge.leftBottom} />
          </linearGradient>
          <linearGradient id="veta-kn-r" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.knowledge.rightTop} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.knowledge.rightBottom} />
          </linearGradient>
        </>
      )}
      {id === 'engine' && (
        <>
          <linearGradient id="veta-eng-orb" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.engine.orbTop} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.engine.orbBottom} />
          </linearGradient>
          <linearGradient id="veta-eng-ring" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.engine.ringTop} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.engine.ringBottom} />
          </linearGradient>
        </>
      )}
      {id === 'settings' && (
        <>
          <linearGradient id="veta-set-gear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.white} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.settings.gearBottom} />
          </linearGradient>
          <linearGradient id="veta-set-well" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={DOCK_ICON_PALETTE.settings.wellTop} />
            <stop offset="100%" stopColor={DOCK_ICON_PALETTE.settings.wellBottom} />
          </linearGradient>
        </>
      )}
    </defs>
  );
}

export function Dock() {
  const { activeDomain, selectStation } = useStation();
  const dockRef = useRef<HTMLElement>(null);
  const stageRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const iconRefs = useRef<(SVGSVGElement | null)[]>([]);
  const centersRef = useRef<(number | null)[]>(STATIONS.map(() => null));
  const scalesRef = useRef<number[]>(STATIONS.map(() => 1));
  const mouseXRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);
  const pressTimesRef = useRef<Map<StationId, number>>(new Map());
  const pressTimersRef = useRef<Map<StationId, number>>(new Map());
  const bounceTimersRef = useRef<Map<StationId, number>>(new Map());
  const bounceAnimsRef = useRef<Map<StationId, Animation>>(new Map());

  const invalidateCenters = useCallback(() => {
    centersRef.current = STATIONS.map(() => null);
  }, []);

  const schedule = useCallback(() => {
    if (rafRef.current) return;
    const step = () => {
      const reduced = isReducedMotion();
      const activeMouse = reduced ? null : mouseXRef.current;

      if (activeMouse !== null && dockRef.current) {
        const buttons = dockRef.current.querySelectorAll('.dock-station');
        let missing = false;
        for (let i = 0; i < STATIONS.length; i += 1) {
          if (centersRef.current[i] === null) {
            missing = true;
            break;
          }
        }
        if (missing) {
          buttons.forEach((btn, idx) => {
            const rect = btn.getBoundingClientRect();
            centersRef.current[idx] = rect.left + rect.width / 2;
          });
        }
      }

      let settled = true;
      for (let i = 0; i < STATIONS.length; i += 1) {
        const stage = stageRefs.current[i];
        if (!stage) continue;
        let target = 1;
        const cx = centersRef.current[i];
        if (activeMouse !== null && cx !== null && cx !== undefined) {
          target = scaleForDistance(activeMouse - cx);
        }
        const cur = scalesRef.current[i] ?? 1;
        let next = reduced ? 1 : cur + (target - cur) * EASE;
        if (Math.abs(target - next) < 0.002) {
          next = target;
        } else {
          settled = false;
        }
        scalesRef.current[i] = next;
        if (next <= 1.0005 && activeMouse === null) {
          if (stage.style.transform !== '') stage.style.transform = '';
        } else {
          const lift = ((next - 1) / (MAX_SCALE - 1)) * MAX_LIFT;
          stage.style.transform = `translate3d(0, ${(-lift).toFixed(2)}px, 0) scale(${next.toFixed(4)})`;
        }
      }

      if (!settled) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
      }
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const pressTimers = pressTimersRef.current;
    const bounceTimers = bounceTimersRef.current;
    window.addEventListener('resize', invalidateCenters);
    return () => {
      window.removeEventListener('resize', invalidateCenters);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      pressTimers.forEach((t) => window.clearTimeout(t));
      bounceTimers.forEach((t) => window.clearTimeout(t));
    };
  }, [invalidateCenters]);

  const startBounce = (id: StationId, icon: SVGSVGElement) => {
    if (isReducedMotion()) return;
    const prevTimer = bounceTimersRef.current.get(id);
    if (prevTimer) window.clearTimeout(prevTimer);
    const prevAnim = bounceAnimsRef.current.get(id);
    if (prevAnim) {
      try {
        prevAnim.cancel();
      } catch {
        // Ignore
      }
      bounceAnimsRef.current.delete(id);
    }

    icon.classList.add('is-bouncing');
    if (styles.dockStationIconBouncing) icon.classList.add(styles.dockStationIconBouncing);
    if (typeof icon.animate === 'function') {
      const anim = icon.animate(
        [
          { transform: 'translateY(0) scale(1)', offset: 0 },
          { transform: 'translateY(-16px) scale(1.04)', offset: 0.22 },
          { transform: 'translateY(0) scale(0.98)', offset: 0.45 },
          { transform: 'translateY(-8px) scale(1.02)', offset: 0.66 },
          { transform: 'translateY(0) scale(1)', offset: 0.86 },
          { transform: 'translateY(0) scale(1)', offset: 1 },
        ],
        { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
      bounceAnimsRef.current.set(id, anim);
      anim.onfinish = () => {
        if (bounceAnimsRef.current.get(id) === anim) {
          bounceAnimsRef.current.delete(id);
        }
      };
    }

    const tid = window.setTimeout(() => {
      icon.classList.remove('is-bouncing');
      if (styles.dockStationIconBouncing) icon.classList.remove(styles.dockStationIconBouncing);
      bounceTimersRef.current.delete(id);
    }, 520);
    bounceTimersRef.current.set(id, tid);
  };

  const clearFeedback = (id: StationId, icon: SVGSVGElement | null) => {
    const pt = pressTimersRef.current.get(id);
    if (pt) {
      window.clearTimeout(pt);
      pressTimersRef.current.delete(id);
    }
    const bt = bounceTimersRef.current.get(id);
    if (bt) {
      window.clearTimeout(bt);
      bounceTimersRef.current.delete(id);
    }
    if (icon) {
      icon.classList.remove('is-pressing', 'is-bouncing');
      if (styles.dockStationIconPressing) icon.classList.remove(styles.dockStationIconPressing);
      if (styles.dockStationIconBouncing) icon.classList.remove(styles.dockStationIconBouncing);
    }
  };

  return (
    <nav
      ref={dockRef}
      id="veta-dock"
      className={`veta-dock liquid-glass apple-material-regular ${styles.vetaDock}`}
      data-shell-chrome=""
      data-space={activeDomain === 'engine' ? 'engine' : 'apple'}
      data-magnify="on"
      role="navigation"
      aria-label="Stations"
      onMouseEnter={invalidateCenters}
      onMouseMove={(e) => {
        mouseXRef.current = e.clientX;
        if (!isReducedMotion()) schedule();
      }}
      onMouseLeave={() => {
        mouseXRef.current = null;
        schedule();
      }}
    >
      {STATIONS.map((station, idx) => {
        const active = activeDomain === station.id;
        return (
          <button
            key={station.id}
            id={`domain-btn-${station.id}`}
            className={`dock-station ${active ? 'is-active' : ''} ${styles.dockStation}`}
            type="button"
            data-veta-domain={station.id}
            data-testid={`dock-${station.id}`}
            data-label={station.label}
            aria-label={station.label}
            aria-current={active ? 'page' : 'false'}
            title={station.label}
            onPointerDown={() => {
              const icon = iconRefs.current[idx] ?? null;
              if (!icon || isReducedMotion()) return;
              clearFeedback(station.id, icon);
              pressTimesRef.current.set(station.id, performance.now());
              icon.classList.add('is-pressing');
              if (styles.dockStationIconPressing) icon.classList.add(styles.dockStationIconPressing);
            }}
            onPointerCancel={() => {
              clearFeedback(station.id, iconRefs.current[idx] ?? null);
              pressTimesRef.current.delete(station.id);
            }}
            onClick={() => {
              const wasActive = activeDomain === station.id;
              const icon = iconRefs.current[idx] ?? null;
              selectStation(station.id);
              if (!icon || isReducedMotion()) return;
              const started = pressTimesRef.current.get(station.id);
              pressTimesRef.current.delete(station.id);
              const elapsed = started ? performance.now() - started : 100;
              const hold = Math.max(0, 100 - elapsed);
              const tid = window.setTimeout(() => {
                icon.classList.remove('is-pressing');
                if (styles.dockStationIconPressing) {
                  icon.classList.remove(styles.dockStationIconPressing);
                }
                pressTimersRef.current.delete(station.id);
                if (!wasActive) {
                  startBounce(station.id, icon);
                }
              }, hold);
              pressTimersRef.current.set(station.id, tid);
            }}
          >
            <span
              ref={(el) => {
                stageRefs.current[idx] = el;
              }}
              className={`dock-station-stage ${styles.dockStationStage}`}
              aria-hidden="true"
            >
              <svg
                ref={(el) => {
                  iconRefs.current[idx] = el;
                }}
                className={`dock-station-icon ${styles.dockStationIcon}`}
                viewBox="0 0 64 64"
                aria-hidden="true"
                focusable="false"
              >
                <DockStationDefs id={station.id} />
                <path d={SQUIRCLE_D} fill={`url(#veta-bg-${station.id})`} />
                <path d={SQUIRCLE_D} fill={`url(#veta-shine-${station.id})`} />
                <path
                  d={SQUIRCLE_D}
                  fill="none"
                  stroke={`url(#veta-rim-${station.id})`}
                  strokeWidth="1.2"
                />
                <DockStationGlyph id={station.id} />
              </svg>
            </span>
            <span
              className={`dock-station-dot ${styles.dockStationDot}`}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </nav>
  );
}
