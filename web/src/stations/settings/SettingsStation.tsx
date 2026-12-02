import { useState } from 'react';
import { isSettingsPageId, type SettingsPageId } from '../../data/settings';
import { useStation } from '../../shell/useStation';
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
