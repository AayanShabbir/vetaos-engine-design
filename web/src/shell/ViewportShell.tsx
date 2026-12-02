import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useOptics } from '../hooks/useOptics';
import { AthenaDrawer } from './AthenaDrawer';
import { CommandPalette } from './CommandPalette';
import { EarthStage } from './EarthStage';
import { EngineChrome } from './EngineChrome';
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
      <EarthStage />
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
