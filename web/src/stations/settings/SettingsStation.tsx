import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import chamferStyles from '../../components/chamfer.module.css';
import { isSettingsPageId, type SettingsPageId } from '../../data/settings';
import { useOptics } from '../../hooks/useOptics';
import { PlanetAnchorLayer, planetStripGlass } from '../../shell/PlanetAnchorLayer';
import { useStation } from '../../shell/useStation';
import {
  MERCURY_FACTS,
  SETTINGS_TAB_LABELS,
  settingsLabelForId,
  settingsPageAnchorId,
  settingsPinDetail,
} from './settingsAnchor';
import {
  clearSettingsAnchor,
  focusSettingsAnchor,
  selectSettings,
  useSettingsSelection,
} from './settingsSelection';
import { SettingsContent } from './parts/SettingsContent';
import { SettingsSidebar } from './parts/SettingsSidebar';
import { SettingsStrip } from './parts/SettingsStrip';
import planet from './SettingsPlanet.module.css';
import styles from './SettingsStation.module.css';

export interface SettingsStationProps {
  /** True only for the 160 ms outgoing copy rendered by StationSwitcher. */
  isExiting?: boolean;
}

const CUT_MD = { '--cut': 'var(--hv-chamfer-md)' } as CSSProperties;
const CUT_SM = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

/** Settings on Mercury in the Engine Map composition. */
export function SettingsStation({ isExiting = false }: SettingsStationProps) {
  const { activeSubTabs, selectSubTab } = useStation();
  const { optics, setGlass, setReducedMotion, setReduceTransparency } = useOptics();
  const { selectedId } = useSettingsSelection();
  const [query, setQuery] = useState('');

  const raw = (activeSubTabs.settings ?? '').toLowerCase();
  const activePage: SettingsPageId = isSettingsPageId(raw) ? raw : 'harnesses';

  useEffect(() => {
    if (isExiting) return;
    const anchorId = settingsPageAnchorId(activePage);
    selectSettings(anchorId);
    focusSettingsAnchor(anchorId);
  }, [isExiting, activePage]);

  useEffect(() => () => clearSettingsAnchor(), []);

  const pinDetail = useMemo(
    () => settingsPinDetail(activePage, optics),
    [activePage, optics],
  );

  return (
    <>
      <div id="settings-root" className={styles.settingsRoot}>
        <div className={`settings-window ${styles.settingsWindow}`}>
          <SettingsSidebar
            activePage={activePage}
            query={query}
            onQueryChange={setQuery}
            onSelectPage={(pageId) => selectSubTab('settings', pageId)}
          />
          <SettingsContent
            activePage={activePage}
            onSelectPage={(pageId) => selectSubTab('settings', pageId)}
            optics={optics}
            onSetGlass={setGlass}
            onSetReducedMotion={setReducedMotion}
            onSetReduceTransparency={setReduceTransparency}
          />
        </div>
      </div>

      <div
        id="settings-strip"
        className={`${chamferStyles.chamfer} ${planetStripGlass} ${planet.settingsStrip}`}
        style={CUT_MD}
      >
        <SettingsStrip activePage={activePage} optics={optics} />
      </div>

      <div id="settings-mercury-caption" className={planet.mercuryCaption} aria-hidden="true">
        <span className={`${chamferStyles.chamfer} ${planet.mercuryBadge}`} style={CUT_SM}>
          MERCURY
        </span>
        <span className={planet.mercuryFacts}>
          {`☿ · a ${MERCURY_FACTS.orbitalDistance} · e ${MERCURY_FACTS.eccentricity} · i ${MERCURY_FACTS.inclination} · P ${MERCURY_FACTS.orbitalPeriod}`}
        </span>
      </div>

      <div className={planet.settingsAnchorScope}>
        <PlanetAnchorLayer
          prefix="settings"
          selectedId={selectedId}
          tabLabels={SETTINGS_TAB_LABELS}
          resolveLabel={settingsLabelForId}
          pinDetail={pinDetail}
          compactGapDiameter
        />
      </div>
    </>
  );
}
