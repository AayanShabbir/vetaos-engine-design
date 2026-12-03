import { HarnessOrb } from '../../../../components/HarnessOrb';
import { type FleetFilter } from '../../../../data/engineMapStore';
import {
  HARNESS_MAPPED_COUNT,
  HARNESS_PROVENANCE,
  HARNESS_UNMAPPED_COUNT,
  type HarnessProvenance,
} from '../../../../data/engineProvenance';
import { HARNESS_SPECS, canonicalHarnessName } from '../../../../data/harnesses';
import styles from '../EngineFleetView.module.css';

const FILTER_PILLS: readonly { id: FleetFilter; label: string; testId: string }[] = [
  { id: 'all', label: `All · ${HARNESS_PROVENANCE.length}`, testId: 'fleet-filter-all' },
  { id: 'mapped', label: `Mapped · ${HARNESS_PROVENANCE.filter((h) => h.mapped).length}`, testId: 'fleet-filter-mapped' },
  { id: 'local', label: `Local · ${HARNESS_PROVENANCE.filter((h) => !h.mapped).length}`, testId: 'fleet-filter-local' },
  { id: 'brand', label: `Brand · ${HARNESS_PROVENANCE.filter((h) => h.brandSvg).length}`, testId: 'fleet-filter-brand' },
];

export interface FleetRosterProps {
  harnesses: HarnessProvenance[];
  selectedHarnessId: string;
  fleetFilter: FleetFilter;
  onFilterChange: (filter: FleetFilter) => void;
  onSelectHarness: (id: string) => void;
}

function statusClass(status: string): string {
  if (status === 'working') return styles.isWorking ?? '';
  if (status === 'offline') return styles.isOffline ?? '';
  if (status === 'attention') return styles.isAttention ?? '';
  return styles.isIdle ?? '';
}

export function FleetRoster({
  harnesses,
  selectedHarnessId,
  fleetFilter,
  onFilterChange,
  onSelectHarness,
}: FleetRosterProps) {
  return (
    <aside
      id="fleet-roster"
      className={`fleet-roster v4-liquid-glass hv-glass-island hv-wing-left ${styles.fleetRoster} ${styles.glassIsland}`}
      aria-label="Fleet harness roster"
    >
      <header className={styles.panelHeader}>
        <div className={styles.panelHeadingGroup}>
          <h2 className={`panel-title ${styles.panelTitle}`}>{`Roster · ${harnesses.length}`}</h2>
          <p className={`panel-meta ${styles.panelMeta}`}>{`${HARNESS_MAPPED_COUNT} mapped · ${HARNESS_UNMAPPED_COUNT} unmapped`}</p>
        </div>
        <span className={`v4-badge is-blue ${styles.badge} ${styles.badgeBlue}`}>Active</span>
      </header>

      <div
        id="fleet-filter-group"
        className={`v4-segmented-pills ${styles.segmentedPills}`}
        role="group"
        aria-label="Filter fleet harnesses"
      >
        {FILTER_PILLS.map((pill) => {
          const active = fleetFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              className={`obs-btn obs-btn-pill ${styles.pillBtn} ${active ? `is-active ${styles.isActive}` : ''}`}
              data-fleet-filter={pill.id}
              data-testid={pill.testId}
              aria-pressed={active}
              onClick={() => onFilterChange(pill.id)}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      <div className={styles.rosterScroll}>
        <ul className={`fleet-roster-list ${styles.rosterList}`} role="listbox" aria-label="Agent harnesses">
          {harnesses.filter((h) => h.cluster !== 'unavailable').map((h) => {
            const spec = HARNESS_SPECS.find((item) => item.id === h.id);
            const selected = h.id === selectedHarnessId;
            return (
              <li key={h.id}>
                <button
                  type="button"
                  className={`harness-row-btn ${styles.rosterRowBtn}`}
                  role="option"
                  data-fleet-harness={h.id}
                  data-harness={h.id}
                  data-role={h.roleClass || undefined}
                  aria-selected={selected}
                  onClick={() => onSelectHarness(h.id)}
                >
                  {spec ? <HarnessOrb harness={spec} status={h.holoStatus} size={32} /> : null}
                  <span className={styles.rosterRowContent}>
                    <span className={styles.rosterRowTop}>
                      <span className={styles.rosterRowName}>{canonicalHarnessName(h.name)}</span>
                      <span
                        className={`status-glyph ${styles.statusGlyph} ${statusClass(h.holoStatus || h.statusKey)}`}
                        aria-label={`${h.holoLabel || h.statusLabel}, ${h.sampleLatency}`}
                      >
                        {`● ${h.sampleLatency}`}
                      </span>
                    </span>
                    <span className={styles.rosterRowRole}>
                      {`${h.shortRole || h.role} · ${h.locationChip}`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {/* Unavailable records stay visible but are not options: no role, focus, click or arrow-key target. */}
        {harnesses.some((h) => h.cluster === 'unavailable') ? (
          <ul className={styles.rosterList} aria-label="Unavailable harnesses">
            {harnesses
              .filter((h) => h.cluster === 'unavailable')
              .map((h) => (
                <li key={h.id} data-harness={h.id} aria-disabled="true" className={styles.rosterRowRole}>
                  {h.name}
                </li>
              ))}
          </ul>
        ) : null}
      </div>
    </aside>
  );
}
