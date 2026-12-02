import {
  SETTINGS_NAV_SECTIONS,
  SETTINGS_PAGES,
  type SettingsPageId,
} from '../../../data/settings';
import styles from '../SettingsStation.module.css';

export interface SettingsSidebarProps {
  activePage: SettingsPageId;
  query: string;
  onQueryChange: (query: string) => void;
  onSelectPage: (pageId: SettingsPageId) => void;
}

export function SettingsSidebar({
  activePage,
  query,
  onQueryChange,
  onSelectPage,
}: SettingsSidebarProps) {
  const normalizedQuery = query.toLowerCase();

  return (
    <aside className={`settings-sidebar ${styles.settingsSidebar}`}>
      <h1 className={`settings-heading ${styles.settingsHeading}`}>Settings</h1>
      <div className={`settings-profile ${styles.settingsProfile}`}>
        <span className={`settings-avatar ${styles.settingsAvatar}`}>AS</span>
        <span className={`settings-person ${styles.settingsPerson}`}>
          <strong>Aayan</strong>
          <small>VetaOS account</small>
        </span>
      </div>
      <input
        type="search"
        className={`settings-search ${styles.settingsSearch}`}
        placeholder="Search"
        aria-label="Search settings"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      <nav className={`settings-nav ${styles.settingsNav}`} aria-label="Settings categories">
        {SETTINGS_NAV_SECTIONS.map((section) => {
          const items = section.pageIds
            .map((id) => SETTINGS_PAGES.find((p) => p.id === id))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));
          const visibleCount = items.filter((p) =>
            p.label.toLowerCase().includes(normalizedQuery),
          ).length;

          return (
            <section
              key={section.heading}
              className={`settings-nav-section ${styles.settingsNavSection}`}
              hidden={visibleCount === 0}
            >
              <div className={`settings-nav-heading ${styles.settingsNavHeading}`}>
                {section.heading}
              </div>
              {items.map((page) => {
                const isHidden = !page.label.toLowerCase().includes(normalizedQuery);
                return (
                  <button
                    key={page.id}
                    type="button"
                    className={`settings-nav-row ${styles.settingsNavRow}`}
                    data-settings-page={page.id}
                    aria-current={page.id === activePage ? 'page' : 'false'}
                    hidden={isHidden}
                    onClick={() => onSelectPage(page.id)}
                  >
                    <span
                      className={`settings-chip ${styles.settingsChip}`}
                      style={{ backgroundColor: page.chipColorToken }}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d={page.iconPath}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span>{page.label}</span>
                  </button>
                );
              })}
            </section>
          );
        })}
      </nav>
      <div className={`settings-status ${styles.settingsStatus}`}>
        <strong>VetaOS</strong>
        <div className={`settings-storage ${styles.settingsStorage}`}>
          <span>Storage</span>
          <span>42% used</span>
        </div>
        <div
          className={`settings-storage-bar ${styles.settingsStorageBar}`}
          role="img"
          aria-label="Storage: 42 percent used"
        >
          <span />
        </div>
      </div>
    </aside>
  );
}
