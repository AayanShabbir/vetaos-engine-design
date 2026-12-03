import { HarnessOrb } from '../../../../components/HarnessOrb';
import { HARNESS_SPECS } from '../../../../data/harnesses';
import { resolveHarness, useEngineMap } from '../../../../data/engineMapStore';
import { HARNESS_PROVENANCE, RIG_SNAPSHOT, buildSystemLoadSeries } from '../../../../data/engine';
import { HARNESS_TOTAL_COUNT } from '../../../../data/engineProvenance';
import styles from '../EngineSystemView.module.css';

const SERIES = [
  ['CPU', 1.7, 'isCpu', RIG_SNAPSHOT.usage.CPU[0]] as const,
  ['GPU', 2.9, 'isGpu', RIG_SNAPSHOT.usage.GPU[0]] as const,
  ['RAM', 0.6, 'isRam', RIG_SNAPSHOT.usage.RAM[0]] as const,
];

export function SystemRigCard() {
  return (
    <section id="system-rig" className={styles.card}>
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle}>Rig</h2>
        <span className={styles.badge}>{RIG_SNAPSHOT.host}</span>
      </div>
      <div id="system-rig-details" className={styles.rigDetails}>
        <dl className={styles.facts}>
          <div>
            <dt>Host</dt>
            <dd>{RIG_SNAPSHOT.host}</dd>
          </div>
          <div>
            <dt>Operating system</dt>
            <dd>{RIG_SNAPSHOT.os}</dd>
          </div>
          <div>
            <dt>Uptime</dt>
            <dd>{RIG_SNAPSHOT.uptime}</dd>
          </div>
          <div>
            <dt>Network link</dt>
            <dd>{RIG_SNAPSHOT.link}</dd>
          </div>
        </dl>
        {(['CPU', 'GPU', 'RAM'] as const).map((label) => {
          const [pct, detail] = RIG_SNAPSHOT.usage[label];
          return (
            <div key={label} className={styles.resource}>
              <span>{label}</span>
              <span className={styles.resourceTrack} role="img" aria-label={`${label} usage ${pct} percent`}>
                <svg viewBox="0 0 100 8" preserveAspectRatio="none" focusable="false">
                  <rect className={styles.resourceFill} x="0" y="0" height="8" width={String(pct)} />
                </svg>
              </span>
              <span>{detail}</span>
            </div>
          );
        })}
        <div className={styles.load}>
          <div className={styles.loadHead}>
            <span>Load · last 24 h</span>
            <span className={styles.loadLegend}>
              {SERIES.map(([label, , tone]) => (
                <span key={label} className={`${styles.loadKey} ${tone === 'isCpu' ? styles.isCpu : tone === 'isGpu' ? styles.isGpu : styles.isRam}`}>
                  {label}
                </span>
              ))}
            </span>
          </div>
          <div className={styles.loadPlot}>
            <div className={styles.yAxis}>
              <span>100%</span>
              <span>50%</span>
              <span>0%</span>
            </div>
            <div className={styles.loadChart}>
              <svg viewBox="0 0 240 100" preserveAspectRatio="none" role="img" aria-label="CPU, GPU and RAM load over the last 24 hours">
                {[20, 40, 60, 80].map((y) => (
                  <line key={y} className={styles.loadGrid} x1="0" x2="240" y1={y} y2={y} vectorEffect="non-scaling-stroke" />
                ))}
                {SERIES.map(([label, seed, tone, end]) => (
                  <polyline
                    key={label}
                    className={`${styles.loadLine} ${tone === 'isCpu' ? styles.isCpu : tone === 'isGpu' ? styles.isGpu : styles.isRam}`}
                    points={buildSystemLoadSeries(seed, end)}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
              <div className={styles.xAxis}>
                <span>24 h ago</span>
                <span>now</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SystemRuntimesCard() {
  const { overrides } = useEngineMap();
  return (
    <section id="system-runtimes" className={styles.card}>
      <div className={styles.cardHead}>
        <h2 className={styles.cardTitle}>Runtimes</h2>
        <span className={styles.badge}>{HARNESS_TOTAL_COUNT} harnesses</span>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Harness</th>
              <th>Runtime</th>
              <th>Location</th>
              <th>Status</th>
              <th>Heartbeat</th>
              <th>p50</th>
            </tr>
          </thead>
          <tbody id="system-runtime-rows">
            {HARNESS_SPECS.map((spec) => {
              const provenance = HARNESS_PROVENANCE.find((item) => item.id === spec.id);
              const harness = provenance ? resolveHarness(spec.id, overrides) : null;
              return (
                <tr key={spec.id}>
                  <td className={styles.runtimeName}>
                    <HarnessOrb harness={spec} status={harness?.holoStatus ?? spec.holoStatus} size={20} />
                    <span>{spec.name}</span>
                  </td>
                  <td>{spec.model || 'Unavailable'}</td>
                  <td>{harness?.cluster === 'local' ? 'Local' : 'Cloud'}</td>
                  <td>{harness?.holoLabel || 'Idle'}</td>
                  <td>{harness?.sampleHeartbeat || '—'}</td>
                  <td>{harness?.sampleLatency || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
