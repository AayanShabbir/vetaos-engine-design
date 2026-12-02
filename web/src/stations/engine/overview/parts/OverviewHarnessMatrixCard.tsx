import { HarnessOrb } from '../../../../components/HarnessOrb';
import { type HarnessProvenance } from '../../../../data/engineProvenance';
import { HARNESS_SPECS, canonicalHarnessName } from '../../../../data/harnesses';
import { NotchMeter } from '../../fleet/parts/NotchMeter';
import styles from '../EngineOverviewView.module.css';

export interface OverviewHarnessMatrixCardProps {
  allHarnesses: HarnessProvenance[];
  onSelectHarnessInFleet: (harnessId: string) => void;
}

export function OverviewHarnessMatrixCard({
  allHarnesses,
  onSelectHarnessInFleet,
}: OverviewHarnessMatrixCardProps) {
  return (
    <section
      id="overview-harness-matrix"
      className={`v4-bento-card v4-liquid-glass hv-glass-island ${styles.bentoCard} ${styles.matrixCard}`}
      aria-label="Harness utilization matrix"
    >
      <header className={styles.cardHead}>
        <h2 className={`panel-title ${styles.panelTitle}`}>Harness matrix</h2>
        <span className={`v4-badge is-neutral ${styles.badge} ${styles.badgeNeutral}`}>
          {`${allHarnesses.length} configured`}
        </span>
      </header>
      <ul className={`bento-matrix-list ${styles.bentoMatrixList}`}>
        {allHarnesses.map((h) => {
          const spec = HARNESS_SPECS.find((item) => item.id === h.id);
          return (
            <li
              key={h.id}
              className={`dense-row overview-row ${styles.overviewRow} ${styles.matrixRow}`}
              data-harness={h.id}
              data-role={h.roleClass || undefined}
              onClick={() => onSelectHarnessInFleet(h.id)}
            >
              {spec ? <HarnessOrb harness={spec} status={h.holoStatus} size={16} /> : <span />}
              <span>{canonicalHarnessName(h.name)}</span>
              <span className={`dense-meta ${styles.denseMeta}`}>{h.locationChip}</span>
              <NotchMeter
                pctInput={h.sampleLoadPct || 0}
                holoStatus={h.holoStatus}
                roleClass={h.roleClass}
                harnessId={h.id}
                variant="matrix"
              />
              <span className={`dense-mono ${styles.denseMono}`}>{`${h.sampleLoadPct || 0}%`}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
