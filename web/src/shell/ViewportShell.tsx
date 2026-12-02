import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useOptics } from '../hooks/useOptics';
import { AthenaDrawer } from './AthenaDrawer';
import { CommandPalette } from './CommandPalette';
import { Dock } from './Dock';
import { EngineChrome } from './EngineChrome';
import { MenuBar } from './MenuBar';
import { Spotlight } from './Spotlight';
import { StationSwitcher } from './StationSwitcher';
import { useStation } from './useStation';
import { Wallpaper } from './Wallpaper';
import styles from './ViewportShell.module.css';

export function ViewportShell() {
  useOptics();
  useKeyboardShortcuts();
  const { activeDomain, activeTab } = useStation();

  return (
    <div
      id="v4-viewport-shell"
      className={`v4-viewport-shell veta-shell-active ${styles.viewportShell}`}
      data-active-tab={activeTab}
      data-domain={activeDomain}
      data-backdrop={activeDomain === 'engine' ? 'engine' : 'calm'}
    >
      <Wallpaper />
      <div
        id="earth-stage"
        className={`earth-stage ${styles.earthStage}`}
        data-space={activeDomain === 'engine' ? 'engine' : 'apple'}
        aria-hidden={activeDomain !== 'engine'}
      >
        <canvas id="earth-webgl-canvas" hidden />
        <div id="earth-markers-layer" />
        <div id="earth-fallback" hidden>
          <div id="earth-fallback-pins" />
        </div>
      </div>
      <svg
        id="tether-svg"
        className={styles.tetherSvg}
        data-space={activeDomain === 'engine' ? 'engine' : 'apple'}
        aria-hidden="true"
      />
      <MenuBar />
      <main id="v4-stage-viewport" className={`v4-stage-viewport ${styles.stageViewport}`}>
        <StationSwitcher />
      </main>
      <EngineChrome />
      <Dock />
      <Spotlight />
      <AthenaDrawer />
      <CommandPalette />
    </div>
  );
}
