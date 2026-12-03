import { Fragment } from 'react';
import { HarnessOrb } from '../../../components/HarnessOrb';
import {
  getSettingsPageMeta,
  SETTINGS_PAGE_GROUPS,
  type SettingsPageId,
  type SettingsGroupSpec,
  type SettingsRowSpec,
} from '../../../data/settings';
import { useOptics } from '../../../hooks/useOptics';
import { UNAVAILABLE_ID_PREFIX } from '../../../data/engineProvenance';
import { useEngine } from '../../../data/engineStore';
import { UNAVAILABLE_HARNESS_LABEL, resolveHarnessRecord } from '../../../data/harnesses';
import styles from '../SettingsStation.module.css';

export interface SettingsContentProps {
  activePage: SettingsPageId;
}

export function SettingsContent({ activePage }: SettingsContentProps) {
  const { optics, setReducedMotion, setReduceTransparency } = useOptics();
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
          setReducedMotion(!optics.reducedMotion);
        } else {
          setReduceTransparency(!optics.reduceTransparency);
        }
      };

      return (
        <button
          type="button"
          role="switch"
          className={`settings-switch ${styles.settingsSwitch}`}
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
      <span
        className={`settings-chip ${styles.settingsChip}`}
        style={{ backgroundColor: row.icon.colorToken }}
      >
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
    <main className={`settings-content ${styles.settingsContent}`}>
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
            <div className={`settings-group ${styles.settingsGroup} ${extraCls}`.trim()}>
              {group.rows.map((row) => (
                <div key={row.id} className={`settings-row ${styles.settingsRow}`}>
                  <div className={`settings-row-label ${styles.settingsRowLabel}`}>
                    {renderIcon(row)}
                    <span className={`settings-row-text ${styles.settingsRowText}`}>
                      <span>{row.label}</span>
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
      <section className={`settings-page-note ${styles.settingsPageNote}`}>
        <strong>{`About ${page.label}`}</strong>
        {page.description}
      </section>
    </main>
  );
}
