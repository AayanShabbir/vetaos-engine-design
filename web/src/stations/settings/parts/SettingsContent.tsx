import { Fragment, type CSSProperties } from 'react';
import chamferStyles from '../../../components/chamfer.module.css';
import { HarnessOrb } from '../../../components/HarnessOrb';
import { UNAVAILABLE_ID_PREFIX } from '../../../data/engineProvenance';
import { useEngine } from '../../../data/engineStore';
import { UNAVAILABLE_HARNESS_LABEL, resolveHarnessRecord } from '../../../data/harnesses';
import {
  getSettingsPageMeta,
  SETTINGS_PAGE_GROUPS,
  type SettingsGroupSpec,
  type SettingsPageId,
  type SettingsRowSpec,
} from '../../../data/settings';
import { STATION_MENUS } from '../../../data/shell';
import { type GlassMode, type OpticsState } from '../../../hooks/useOptics';
import { planetGlass } from '../../../shell/PlanetAnchorLayer';
import planet from '../SettingsPlanet.module.css';
import styles from '../SettingsStation.module.css';

const CUT_MD = { '--cut': 'var(--hv-chamfer-md)' } as CSSProperties;
const CUT_SM = { '--cut': 'var(--hv-chamfer-sm)' } as CSSProperties;

const GLASS_MODES: readonly { id: GlassMode; label: string }[] = [
  { id: 'crystal', label: 'Crystal' },
  { id: 'frosted', label: 'Frosted' },
  { id: 'solid', label: 'Solid' },
];

export interface SettingsContentProps {
  activePage: SettingsPageId;
  onSelectPage: (pageId: SettingsPageId) => void;
  optics: OpticsState;
  onSetGlass: (glass: GlassMode) => void;
  onSetReducedMotion: (reduced: boolean) => void;
  onSetReduceTransparency: (reduced: boolean) => void;
}

export function SettingsContent({
  activePage,
  onSelectPage,
  optics,
  onSetGlass,
  onSetReducedMotion,
  onSetReduceTransparency,
}: SettingsContentProps) {
  const page = getSettingsPageMeta(activePage);
  const { liveHarnessNames } = useEngine();
  const liveUnavailable = [...new Set(liveHarnessNames.filter((n) => !resolveHarnessRecord(n).spec))];
  const groups: readonly SettingsGroupSpec[] =
    activePage === 'harnesses' && liveUnavailable.length > 0
      ? [
          ...SETTINGS_PAGE_GROUPS.harnesses,
          {
            id: 'harnesses-unavailable',
            footer: 'Live assignments to a harness outside the roster. Kept as recorded, with no sprite.',
            rows: liveUnavailable.map((n) => ({
              id: `harness-${UNAVAILABLE_ID_PREFIX}${n}`,
              label: UNAVAILABLE_HARNESS_LABEL,
              subtitle: '—',
              control: { kind: 'value' as const, text: '—' },
            })),
          },
        ]
      : SETTINGS_PAGE_GROUPS[activePage];

  const renderControl = (row: SettingsRowSpec) => {
    const { control } = row;
    if (control.kind === 'switch') {
      const checked =
        control.opticKey === 'reducedMotion'
          ? optics.reducedMotion
          : optics.reduceTransparency;
      const onToggle = () => {
        if (control.opticKey === 'reducedMotion') {
          onSetReducedMotion(!optics.reducedMotion);
        } else {
          onSetReduceTransparency(!optics.reduceTransparency);
        }
      };

      return (
        <button
          type="button"
          role="switch"
          className={`${chamferStyles.chamfer} settings-switch ${styles.settingsSwitch}`}
          style={CUT_SM}
          aria-label={control.ariaLabel}
          aria-checked={checked ? 'true' : 'false'}
          onClick={onToggle}
        >
          <span className={`settings-switch-knob ${styles.settingsSwitchKnob}`} />
        </button>
      );
    }

    if (control.kind === 'link') {
      return (
        <a className={`settings-link ${styles.settingsLink}`} href={control.href}>
          {control.text}
        </a>
      );
    }

    if (control.kind === 'controls-value') {
      return (
        <div className={`settings-row-controls ${styles.settingsRowControls}`}>
          <span className={`settings-value ${styles.settingsValue}`}>{control.text}</span>
        </div>
      );
    }

    return <span className={`settings-value ${styles.settingsValue}`}>{control.text}</span>;
  };

  const renderIcon = (row: SettingsRowSpec) => {
    if (!row.icon) return null;
    if (row.icon.kind === 'orb') {
      const orbStatus =
        row.icon.harness.holoStatus === 'attention' ? 'error' : row.icon.harness.holoStatus;
      return (
        <HarnessOrb
          harness={row.icon.harness}
          status={orbStatus}
          size={32}
          className={`harness-orb ${styles.settingsOrb}`}
        />
      );
    }
    return (
      <span className={`${chamferStyles.chamfer} settings-chip ${styles.settingsChip}`} style={CUT_SM}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d={row.icon.path}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  };

  return (
    <aside
      id="settings-inspector"
      className={`${chamferStyles.chamfer} ${planetGlass} ${planet.settingsInspector} settings-content`}
      style={CUT_MD}
      aria-label="Settings inspector"
    >
      <div className={planet.settingsInspectorSticky}>
        <div className={planet.settingsInspectorHead}>
          <span className={planet.settingsInspectorTitle}>INSPECTOR</span>
          <span className={planet.settingsInspectorNote}>{page.label}</span>
        </div>
        <div
          className={`${styles.hudStrip} ${chamferStyles.chamfer}`}
          style={CUT_SM}
          role="tablist"
          aria-label="Settings views"
        >
          {STATION_MENUS.settings.map((item) => {
            const pressed = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`${chamferStyles.chamfer} ${styles.hudTab}`}
                style={CUT_SM}
                data-testid={`menubar-word-${item.id}`}
                aria-pressed={pressed ? 'true' : 'false'}
                onClick={() => onSelectPage(item.id as SettingsPageId)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <main className={planet.settingsInspectorBody}>
        <h2 className={`settings-title ${styles.settingsTitle}`}>{page.label}</h2>
        <p className={`settings-description ${styles.settingsDescription}`}>{page.description}</p>
        {groups.map((group) => {
          const extraCls =
            group.extraClass === 'settings-limits'
              ? `settings-extra settings-limits ${styles.settingsExtra} ${styles.settingsLimits}`
              : group.extraClass === 'settings-extra'
                ? `settings-extra ${styles.settingsExtra}`
                : '';

          return (
            <Fragment key={group.id}>
              <div className={`${chamferStyles.chamfer} settings-group ${styles.settingsGroup} ${extraCls}`.trim()} style={CUT_SM}>
                {group.rows.map((row) => (
                  <div key={row.id} className={`settings-row ${styles.settingsRow}`}>
                    <div className={`settings-row-label ${styles.settingsRowLabel}`}>
                      {renderIcon(row)}
                      <span className={`settings-row-text ${styles.settingsRowText}`}>
                        <span title={row.label}>{row.label}</span>
                        {row.subtitle ? <small>{row.subtitle}</small> : null}
                      </span>
                    </div>
                    {renderControl(row)}
                  </div>
                ))}
              </div>
              {group.footer ? (
                <p className={`settings-footer ${styles.settingsFooter}`}>{group.footer}</p>
              ) : null}
            </Fragment>
          );
        })}

        {activePage === 'appearance' ? (
          <section
            className={`${chamferStyles.chamfer} ${styles.settingsGlassSection}`}
            style={CUT_SM}
            aria-label="Glass material"
          >
            <div className={styles.settingsGlassHead}>
              <span>GLASS MATERIAL</span>
              <span>{optics.glass.toUpperCase()}</span>
            </div>
            <div className={styles.settingsGlassSegment} role="group" aria-label="Glass surface mode">
              {GLASS_MODES.map((mode) => {
                const active = optics.glass === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    className={`${chamferStyles.chamfer} ${styles.settingsGlassBtn}`}
                    style={CUT_SM}
                    data-glass-mode={mode.id}
                    aria-pressed={active ? 'true' : 'false'}
                    onClick={() => onSetGlass(mode.id)}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        <section className={`settings-page-note ${styles.settingsPageNote}`}>
          <strong>{`About ${page.label}`}</strong>
          {page.description}
        </section>
      </main>
    </aside>
  );
}
