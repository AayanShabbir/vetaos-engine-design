import { HARNESS_SPECS } from '../../../data/harnesses';
import {
  getSettingsPageMeta,
  SETTINGS_PAGES,
  type SettingsPageId,
} from '../../../data/settings';
import type { OpticsState } from '../../../hooks/useOptics';
import planet from '../SettingsPlanet.module.css';

export interface SettingsStripProps {
  activePage: SettingsPageId;
  optics: OpticsState;
}

export function SettingsStrip({ activePage, optics }: SettingsStripProps) {
  const page = getSettingsPageMeta(activePage);

  return (
    <>
      <div className={planet.settingsStripAliases}>
        <div className={planet.settingsStripHead}>
          <span>ACTIVE CONFIGURATION</span>
          <span>{page.label.toUpperCase()}</span>
        </div>
        <div className={planet.settingsStripStats}>
          <span className={planet.settingsStripStat}>
            <span className={planet.settingsStripStatLabel}>PAGES</span>
            <span>{SETTINGS_PAGES.length}</span>
          </span>
          <span className={planet.settingsStripStat}>
            <span className={planet.settingsStripStatLabel}>HARNESSES</span>
            <span>{`${HARNESS_SPECS.length}/${HARNESS_SPECS.length} ON`}</span>
          </span>
          <span className={planet.settingsStripStat}>
            <span className={planet.settingsStripStatLabel}>STORAGE</span>
            <span>42%</span>
          </span>
        </div>
      </div>

      <div className={planet.settingsStripTelemetry}>
        <div className={planet.settingsStripHead}>
          <span>OPTICS &amp; MOTION</span>
          <span className={planet.settingsNominalBadge}>NOMINAL</span>
        </div>
        <div className={planet.settingsStripStats}>
          <span className={planet.settingsStripStat}>
            <span className={planet.settingsStripStatLabel}>GLASS</span>
            <span>{optics.glass.toUpperCase()}</span>
          </span>
          <span className={planet.settingsStripStat}>
            <span className={planet.settingsStripStatLabel}>MOTION</span>
            <span>{optics.reducedMotion ? 'REDUCED' : 'FULL'}</span>
          </span>
          <span className={planet.settingsStripStat}>
            <span className={planet.settingsStripStatLabel}>TRANSPARENCY</span>
            <span>{optics.reduceTransparency ? 'REDUCED' : 'FULL'}</span>
          </span>
        </div>
      </div>
    </>
  );
}
