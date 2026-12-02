import { HarnessOrb } from '../../../../components/HarnessOrb';
import { type FleetSimState } from '../../../../data/engineMapStore';
import { type HarnessProvenance } from '../../../../data/engineProvenance';
import { HARNESS_SPECS, canonicalHarnessName } from '../../../../data/harnesses';
import styles from '../EngineFleetView.module.css';
import { NotchMeter } from './NotchMeter';

const SIM_STATES: readonly { id: FleetSimState; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'listening', label: 'Listening' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'tool-use', label: 'Tool-Use' },
  { id: 'focused', label: 'Focused' },
];

export interface FleetCardsGridProps {
  harnesses: HarnessProvenance[];
  selectedHarnessId: string;
  simState: FleetSimState;
  hidden: boolean;
  onSimStateChange: (state: FleetSimState) => void;
  onSelectHarness: (id: string) => void;
}

function holoPillClass(status: string): string {
  if (status === 'working') return styles.pillWorking ?? '';
  if (status === 'attention') return styles.pillAttention ?? '';
  if (status === 'offline') return styles.pillOffline ?? '';
  return styles.pillIdle ?? '';
}

export function FleetCardsGrid({
  harnesses,
  selectedHarnessId,
  simState,
  hidden,
  onSimStateChange,
  onSelectHarness,
}: FleetCardsGridProps) {
  return (
    <>
      <div id="fleet-cards-controls" className={styles.cardsControls} hidden={hidden}>
        {SIM_STATES.map((item) => {
          const active = simState === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`obs-btn obs-btn-pill ${styles.pillBtn} ${active ? `is-active ${styles.isActive}` : ''}`}
              data-fleet-sim-state={item.id}
              aria-pressed={active}
              onClick={() => onSimStateChange(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        id="fleet-grid"
        className={`v4-fleet-grid ${styles.fleetGrid}`}
        role="listbox"
        aria-label="Harness fleet cards"
        hidden={hidden}
      >
        {harnesses.map((h) => {
          const spec = HARNESS_SPECS.find((item) => item.id === h.id);
          const selected = h.id === selectedHarnessId;
          const holoStatus = h.holoStatus || h.statusKey || 'idle';
          return (
            <button
              key={h.id}
              type="button"
              className={`v4-fleet-card hv-lock-brackets ${styles.fleetCard}`}
              role="option"
              data-fleet-harness={h.id}
              data-harness={h.id}
              data-role={h.roleClass || undefined}
              aria-selected={selected}
              onClick={() => onSelectHarness(h.id)}
            >
              <div className={styles.fleetCardHead}>
                <span className={`v4-fleet-orb-ring ${styles.orbRing}`} data-sim-state={simState}>
                  {spec ? <HarnessOrb harness={spec} status={h.holoStatus} size={32} /> : null}
                </span>
                <span className={styles.fleetCardName}>{canonicalHarnessName(h.name)}</span>
                <span className={`status-pill ${styles.statusPill} ${holoPillClass(holoStatus)}`}>
                  {`${h.holoGlyph || h.statusGlyph || '○'} ${h.holoLabel || h.statusLabel || 'Idle'}`}
                </span>
              </div>
              <div className={styles.fleetCardTask} title={h.sampleTask || '—'}>
                {h.sampleTask || '—'}
              </div>
              <div className={styles.fleetCardFooter}>
                <span className={styles.fleetCardContext}>
                  <NotchMeter
                    pctInput={h.sampleContextPct}
                    holoStatus={h.holoStatus}
                    roleClass={h.roleClass}
                    harnessId={h.id}
                  />
                  <span className={`dense-mono ${styles.denseMono}`}>{h.sampleContextPct || '0%'}</span>
                </span>
                <span className={`dense-mono ${styles.fleetCardLatency} ${styles.denseMono}`}>
                  {h.sampleLatency || '—'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}
