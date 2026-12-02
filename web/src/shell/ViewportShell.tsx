import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useOptics } from '../hooks/useOptics';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { AthenaDrawer } from './AthenaDrawer';
import { resolveBackdropOwner, resolveSolarFocus } from './backdropArbiter';
import { CommandPalette } from './CommandPalette';
import { EarthStage, type EarthImportState, type EarthStageHandle } from './EarthStage';
import { EngineChrome } from './EngineChrome';
import { SolarStage, type SolarStageHandle } from './SolarStage';
import { Spotlight } from './Spotlight';
import { StationSwitcher } from './StationSwitcher';
import { useStation } from './useStation';
import { Wallpaper } from './Wallpaper';
import styles from './ViewportShell.module.css';

export function ViewportShell() {
  const { optics } = useOptics();
  useKeyboardShortcuts();
  const { activeDomain, activeTab, activeEngineTab } = useStation();
  const [documentHidden, setDocumentHidden] = useState<boolean>(
    () => typeof document !== 'undefined' && Boolean(document.hidden),
  );
  const [earthImportState, setEarthImportState] = useState<EarthImportState>('idle');

  const solarRef = useRef<SolarStageHandle>(null);
  const earthRef = useRef<EarthStageHandle>(null);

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
  const solarFocus = resolveSolarFocus(activeDomain);

  // Stop-before-start & last-route-wins:
  // Never start Solar while Earth import is in flight; synchronously stop outgoing producer first.
  const earthActive = owner === 'earth';
  const solarActive = owner === 'solar' && earthImportState !== 'loading';

  useLayoutEffect(() => {
    if (owner !== 'solar') {
      solarRef.current?.stop();
    }
    if (owner !== 'earth') {
      earthRef.current?.pause();
    }
  }, [owner]);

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
      />
      <EarthStage
        ref={earthRef}
        active={earthActive}
        onImportStateChange={setEarthImportState}
      />
      <main id="v4-stage-viewport" className={`v4-stage-viewport ${styles.stageViewport}`}>
        <StationSwitcher />
      </main>
      <EngineChrome />
      <Spotlight />
      <AthenaDrawer />
      <CommandPalette />
    </div>
  );
}
