import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useOptics } from '../hooks/useOptics';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { AthenaDrawer } from './AthenaDrawer';
import { type BackdropOwner, resolveBackdropOwner, resolveSolarFocus } from './backdropArbiter';
import { CommandPalette } from './CommandPalette';
import { EarthStage, type EarthImportState, type EarthStageHandle } from './EarthStage';
import { EngineChrome } from './EngineChrome';
import { type SolarScheduler } from './solar/solarScene';
import { MarsTarget, SolarStage, type SolarStageHandle } from './SolarStage';
import { Spotlight } from './Spotlight';
import { StationSwitcher } from './StationSwitcher';
import { useStation } from './useStation';
import { Wallpaper } from './Wallpaper';
import styles from './ViewportShell.module.css';

const DEFAULT_HANDOFF_SCHEDULER: SolarScheduler = {
  requestAnimationFrame: (cb) => window.requestAnimationFrame(cb),
  cancelAnimationFrame: (id) => window.cancelAnimationFrame(id),
  now: () => performance.now(),
};

export interface ViewportShellProps {
  scheduler?: SolarScheduler;
  loadThree?: () => Promise<unknown>;
  loadEarthEngine?: () => Promise<unknown>;
}

export function ViewportShell({
  scheduler = DEFAULT_HANDOFF_SCHEDULER,
  loadThree,
  loadEarthEngine,
}: ViewportShellProps = {}) {
  const { optics } = useOptics();
  useKeyboardShortcuts();
  const { activeDomain, activeTab, activeEngineTab } = useStation();
  const [documentHidden, setDocumentHidden] = useState<boolean>(
    () => typeof document !== 'undefined' && Boolean(document.hidden),
  );
  const [earthImportState, setEarthImportState] = useState<EarthImportState>('idle');
  const [lifeOverview, setLifeOverview] = useState(false);
  const [previousDomain, setPreviousDomain] = useState(activeDomain);
  if (previousDomain !== activeDomain) {
    setPreviousDomain(activeDomain);
    if (previousDomain === 'life') setLifeOverview(false);
  }

  const solarRef = useRef<SolarStageHandle>(null);
  const earthRef = useRef<EarthStageHandle>(null);
  const projectMars = useCallback(() => solarRef.current?.projectBody('mars') ?? null, []);

  useEffect(() => {
    const onVisibility = () => {
      setDocumentHidden(Boolean(document.hidden));
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const owner = resolveBackdropOwner({
    domain: activeDomain,
    engineTab: activeEngineTab,
    documentHidden,
    earthBackdrop: optics.earthBackdrop,
  });
  const solarFocus = activeDomain === 'life' && lifeOverview ? 'overview' : resolveSolarFocus(activeDomain);

  // Deferred-start handoff (R1 / B2):
  // Synchronously stop the outgoing producer, then start the incoming producer on the next rAF
  // with generation cancellation so no frame interval ever shows both producers drawing.
  const [prevOwner, setPrevOwner] = useState<BackdropOwner>(owner);
  const [settledOwner, setSettledOwner] = useState<BackdropOwner>(owner);
  if (prevOwner !== owner) {
    setPrevOwner(owner);
    setSettledOwner('none');
  }

  const generationRef = useRef(0);
  const handoffRafRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (owner !== 'solar') {
      solarRef.current?.stop();
    }
    if (owner !== 'earth') {
      earthRef.current?.pause();
    }
    if (handoffRafRef.current !== null) {
      scheduler.cancelAnimationFrame(handoffRafRef.current);
      handoffRafRef.current = null;
    }

    generationRef.current += 1;
    const gen = generationRef.current;

    if (owner === 'none') {
      return;
    }

    handoffRafRef.current = scheduler.requestAnimationFrame(() => {
      handoffRafRef.current = null;
      if (generationRef.current === gen) {
        setSettledOwner(owner);
      }
    });

    return () => {
      if (handoffRafRef.current !== null) {
        scheduler.cancelAnimationFrame(handoffRafRef.current);
        handoffRafRef.current = null;
      }
    };
  }, [owner, scheduler]);

  const earthActive = owner === 'earth' && settledOwner === 'earth';
  const solarActive = owner === 'solar' && settledOwner === 'solar' && earthImportState !== 'loading';

  return (
    <div
      id="v4-viewport-shell"
      className={`v4-viewport-shell veta-shell-active ${styles.viewportShell}`}
      data-active-tab={activeTab}
      data-domain={activeDomain}
      data-backdrop={activeDomain === 'engine' ? 'engine' : 'calm'}
      data-backdrop-owner={owner}
    >
      <Wallpaper />
      <SolarStage
        ref={solarRef}
        active={solarActive}
        focus={solarFocus}
        reducedMotion={optics.reducedMotion}
        loadThree={loadThree}
        scheduler={scheduler}
      />
      {solarActive && solarFocus === 'overview' ? <MarsTarget projectMars={projectMars} /> : null}
      <EarthStage
        ref={earthRef}
        active={earthActive}
        onImportStateChange={setEarthImportState}
        loadEarthEngine={loadEarthEngine}
      />
      <main id="v4-stage-viewport" className={`v4-stage-viewport ${styles.stageViewport}`}>
        <StationSwitcher />
        {activeDomain === 'life' ? (
          <button type="button" className={styles.solarToggle} onClick={() => setLifeOverview((value) => !value)}>
            {lifeOverview ? 'Back to Sun' : 'Solar system'}
          </button>
        ) : null}
      </main>
      <EngineChrome />
      <Spotlight />
      <AthenaDrawer />
      <CommandPalette />
    </div>
  );
}
