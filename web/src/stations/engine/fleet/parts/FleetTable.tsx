import { useMemo, useState } from 'react';
import { HarnessOrb } from '../../../../components/HarnessOrb';
import { getGateMeta } from '../../../../data/engine';
import { type HarnessProvenance } from '../../../../data/engineProvenance';
import { HARNESS_SPECS, canonicalHarnessName } from '../../../../data/harnesses';
import styles from '../EngineFleetView.module.css';
import { NotchMeter } from './NotchMeter';

type SortKey =
  | 'name'
  | 'shortRole'
  | 'holoLabel'
  | 'gateState'
  | 'sampleTask'
  | 'sampleContextPct'
  | 'sampleLatency';

const COLUMNS: readonly { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: 'name', label: 'Harness' },
  { key: 'shortRole', label: 'Role' },
  { key: 'holoLabel', label: 'Status' },
  { key: 'gateState', label: 'Gate' },
  { key: 'sampleTask', label: 'Active task' },
  { key: 'sampleContextPct', label: 'Context', numeric: true },
  { key: 'sampleLatency', label: 'Latency', numeric: true },
];

export interface FleetTableProps {
  harnesses: HarnessProvenance[];
  selectedHarnessId: string;
  hidden: boolean;
  onSelectHarness: (id: string) => void;
}

function holoPillClass(status: string): string {
  if (status === 'working') return styles.pillWorking ?? '';
  if (status === 'attention') return styles.pillAttention ?? '';
  if (status === 'offline') return styles.pillOffline ?? '';
  return styles.pillIdle ?? '';
}

function gatePillClass(cls: string): string {
  if (cls === 'is-green') return styles.pillGreen ?? '';
  if (cls === 'is-amber') return styles.pillAmber ?? '';
  if (cls === 'is-red') return styles.pillRed ?? '';
  return styles.pillNeutral ?? '';
}

export function FleetTable({
  harnesses,
  selectedHarnessId,
  hidden,
  onSelectHarness,
}: FleetTableProps) {
  const [sortState, setSortState] = useState<{ key: SortKey | null; direction: 1 | -1 }>({
    key: null,
    direction: 1,
  });

  const sortedHarnesses = useMemo(() => {
    if (!sortState.key) return harnesses;
    const key = sortState.key;
    const dir = sortState.direction;
    return harnesses.slice().sort((a, b) => {
      const left = String(a[key] || '');
      const right = String(b[key] || '');
      if (key === 'sampleContextPct' || key === 'sampleLatency') {
        return ((Number.parseFloat(left) || 0) - (Number.parseFloat(right) || 0)) * dir;
      }
      return left.localeCompare(right) * dir;
    });
  }, [harnesses, sortState]);

  const handleSort = (key: SortKey) => {
    setSortState((prev) => ({
      key,
      direction: prev.key === key ? (prev.direction === 1 ? -1 : 1) : 1,
    }));
  };

  return (
    <div id="fleet-table-wrap" className={styles.tableWrap} hidden={hidden}>
      <table className={`dense-table ${styles.denseTable}`} aria-label="Harness capability and active task table">
        <thead>
          <tr>
            {COLUMNS.map((col) => {
              const isSorted = sortState.key === col.key;
              const ariaSort = isSorted
                ? sortState.direction === 1
                  ? 'ascending'
                  : 'descending'
                : undefined;
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={col.numeric ? styles.numCol : undefined}
                  aria-sort={ariaSort}
                >
                  <button type="button" data-fleet-sort={col.key} onClick={() => handleSort(col.key)}>
                    {`${col.label} `}
                    <span aria-hidden="true">⌃⌄</span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedHarnesses.map((h) => {
            const spec = HARNESS_SPECS.find((item) => item.id === h.id);
            const selected = h.id === selectedHarnessId;
            const gate = getGateMeta(h.gateState);
            const holoStatus = h.holoStatus || h.statusKey || 'idle';
            return (
              <tr
                key={h.id}
                className={`dense-row fleet-row ${styles.fleetRow} ${selected ? `is-selected ${styles.isSelected}` : ''}`}
                data-fleet-harness={h.id}
                data-harness={h.id}
                data-role={h.roleClass || undefined}
                tabIndex={0}
                onClick={() => onSelectHarness(h.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectHarness(h.id);
                  }
                }}
              >
                <td>
                  {spec ? <HarnessOrb harness={spec} status={h.holoStatus} size={20} /> : null}
                  <span>{canonicalHarnessName(h.name)}</span>
                </td>
                <td>{h.shortRole}</td>
                <td>
                  <span className={`status-pill ${styles.statusPill} ${holoPillClass(holoStatus)}`}>
                    {`${h.holoGlyph || h.statusGlyph || '○'} ${h.holoLabel || h.statusLabel || 'Idle'}`}
                  </span>
                </td>
                <td>
                  <span className={`status-pill ${styles.statusPill} ${gatePillClass(gate.cls)}`}>
                    {`${gate.glyph} ${gate.label}`}
                  </span>
                </td>
                <td>{h.sampleTask || '—'}</td>
                <td className={`num-col ${styles.numCol}`}>
                  <span className={styles.ctxMeterWrap}>
                    <NotchMeter
                      pctInput={h.sampleContextPct}
                      holoStatus={h.holoStatus}
                      roleClass={h.roleClass}
                      harnessId={h.id}
                      variant="compact"
                    />
                    <span className={`dense-mono ${styles.denseMono}`}>{h.sampleContextPct || '0%'}</span>
                  </span>
                </td>
                <td className={`num-col dense-mono ${styles.numCol} ${styles.denseMono}`}>
                  {h.sampleLatency || '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
