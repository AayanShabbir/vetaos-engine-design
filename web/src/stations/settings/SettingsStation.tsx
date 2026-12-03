import { useState } from 'react';
import { STATION_MENUS } from '../../data/shell';
import { isSettingsPageId, type SettingsPageId } from '../../data/settings';
import { useStation } from '../../shell/useStation';
import chamfer from '../../components/chamfer.module.css';
import { SettingsContent } from './parts/SettingsContent';
import { SettingsSidebar } from './parts/SettingsSidebar';
import styles from './SettingsStation.module.css';

export function SettingsStation() {
  const { activeSubTabs, selectSubTab } = useStation();
  const [query, setQuery] = useState('');

  const raw = (activeSubTabs.settings ?? '').toLowerCase();
  const activePage: SettingsPageId = isSettingsPageId(raw) ? raw : 'harnesses';

  return (
    <div id="settings-root" className={styles.settingsRoot}>
      <div className={`${styles.hudStrip} ${chamfer.chamfer} ${chamfer.chSm}`} role="tablist" aria-label="Settings views">
        {STATION_MENUS.settings.map((item) => {
          const pressed = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={styles.hudTab}
              data-testid={`menubar-word-${item.id}`}
              aria-pressed={pressed ? 'true' : 'false'}
              onClick={() => selectSubTab('settings', item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div className={`settings-window ${styles.settingsWindow}`}>
        <SettingsSidebar
          activePage={activePage}
          query={query}
          onQueryChange={setQuery}
          onSelectPage={(pageId) => selectSubTab('settings', pageId)}
        />
        <SettingsContent activePage={activePage} />
      </div>
    </div>
  );
}
