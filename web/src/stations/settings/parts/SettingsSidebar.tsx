import { useMemo, type CSSProperties, type KeyboardEvent } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import {
  SETTINGS_NAV_SECTIONS,
  SETTINGS_PAGES,
  type SettingsPageId,
} from '../../../data/settings';
import { planetGlass } from '../../../shell/PlanetAnchorLayer';
import { settingsPageAnchorId } from '../settingsAnchor';
import planet from '../SettingsPlanet.module.css';
import styles from '../SettingsStation.module.css';

const CUT_MD = { '--cut': 'var(--hv-chamfer-md)' } as CSSProperties;
const CUT_SM = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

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

  const handleNavKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (
      e.key !== 'ArrowDown' &&
      e.key !== 'ArrowUp' &&
      e.key !== 'Home' &&
      e.key !== 'End'
    ) {
      return;
    }
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[data-settings-page]'),
    ).filter((el) => !el.hasAttribute('hidden') && !el.closest('[hidden]'));
    if (items.length === 0) return;
    e.preventDefault();
    const idx = items.findIndex(
      (item) => item === document.activeElement || item.contains(document.activeElement),
    );
    let next = 0;
    if (e.key === 'ArrowDown') {
      next = idx < 0 ? 0 : (idx + 1) % items.length;
    } else if (e.key === 'ArrowUp') {
      next = idx <= 0 ? items.length - 1 : idx - 1;
    } else if (e.key === 'End') {
      next = items.length - 1;
    }
    const target = items[next];
    const pageId = target?.getAttribute('data-settings-page') as SettingsPageId | null;
    target?.focus();
    if (pageId) onSelectPage(pageId);
  };

  const sectionItems = useMemo(
    () =>
      SETTINGS_NAV_SECTIONS.map((section) => ({
        heading: section.heading,
        items: section.pageIds
          .map((id) => SETTINGS_PAGES.find((p) => p.id === id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p)),
      })),
    [],
  );

  return (
    <aside
      id="settings-list"
      className={`${chamferStyles.chamfer} ${planetGlass} ${planet.settingsSidebar} settings-sidebar`}
      style={CUT_MD}
      aria-label="Settings categories"
    >
      <header className={planet.settingsHeader}>
        <div className={planet.settingsHeaderTop}>
          <span className={`${planet.settingsWord} settings-heading`}>Settings</span>
          <span className={`${chamferStyles.chamfer} ${planet.settingsPlanetBadge}`} style={CUT_SM}>
            MERCURY
          </span>
        </div>
        <span className={planet.settingsMeta}>VETAOS ENGINE CONFIGURATION</span>
      </header>

      <div className={`${chamferStyles.chamfer} settings-profile ${styles.settingsProfile}`} style={CUT_SM}>
        <span className={`${chamferStyles.chamfer} settings-avatar ${styles.settingsAvatar}`} style={CUT_SM}>
          AS
        </span>
        <span className={`settings-person ${styles.settingsPerson}`}>
          <strong>Aayan</strong>
          <small>VetaOS account</small>
        </span>
      </div>

      <input
        type="search"
        className={`${chamferStyles.chamfer} settings-search ${styles.settingsSearch}`}
        style={CUT_SM}
        placeholder="Search"
        aria-label="Search settings"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />

      <nav
        className={`settings-nav ${styles.settingsNav}`}
        aria-label="Settings categories"
        onKeyDown={handleNavKeyDown}
      >
        {sectionItems.map((section) => {
          const visibleCount = section.items.filter((p) =>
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
              {section.items.map((page) => {
                const isHidden = !page.label.toLowerCase().includes(normalizedQuery);
                const isActive = page.id === activePage;
                return (
                  <button
                    key={page.id}
                    type="button"
                    className={`${chamferStyles.chamfer} settings-nav-row ${styles.settingsNavRow}`}
                    style={CUT_SM}
                    data-settings-page={page.id}
                    data-settings-id={settingsPageAnchorId(page.id)}
                    data-settings-label={page.label}
                    aria-current={isActive ? 'page' : 'false'}
                    hidden={isHidden}
                    onClick={() => onSelectPage(page.id)}
                  >
                    <span className={`${chamferStyles.chamfer} settings-chip ${styles.settingsChip}`} style={CUT_SM}>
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

      <div className={`${chamferStyles.chamfer} settings-status ${styles.settingsStatus}`} style={CUT_SM}>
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
