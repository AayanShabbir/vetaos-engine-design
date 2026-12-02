import { HarnessOrb } from '../../../../components/HarnessOrb';
import { getGateMeta } from '../../../../data/engine';
import { resolveHarness, useEngineMap } from '../../../../data/engineMapStore';
import { RECENT_RUNS } from '../../../../data/engineProvenance';
import { HARNESS_SPECS } from '../../../../data/harnesses';
import styles from '../EngineFleetView.module.css';

export function FleetInspector() {
  const map = useEngineMap();
  const harness = resolveHarness(map.selectedHarnessId, map.overrides);
  const spec = HARNESS_SPECS.find((item) => item.id === harness.id);
  const gate = getGateMeta(harness.gateState);
  const contextPct = Math.max(
    0,
    Math.min(100, Number.parseInt(harness.sampleContextPct, 10) || 0),
  );
  const location = !harness.location || /unavail/i.test(harness.location) ? '—' : harness.location;

  return (
    <aside
      id="fleet-inspector"
      className={`v4-inspector v4-liquid-glass hv-glass-island hv-wing-right hv-lock-brackets fleet-inspector ${styles.fleetInspector} ${styles.glassIsland}`}
      data-collapsed={map.fleetInspectorCollapsed ? 'true' : 'false'}
      aria-label="Fleet harness detail inspector"
    >
      <header className={styles.panelHeader}>
        <div className={styles.panelHeadingGroup}>
          <h2 className={`panel-title ${styles.panelTitle}`}>Harness inspector</h2>
        </div>
        <button
          id="btn-toggle-fleet-inspector"
          className={`obs-btn obs-btn-ghost panel-toggle-btn ${styles.ghostBtn} ${styles.toggleBtn}`}
          type="button"
          aria-expanded={!map.fleetInspectorCollapsed}
          aria-controls="fleet-inspector-body"
          aria-label={
            map.fleetInspectorCollapsed ? 'Expand fleet inspector' : 'Collapse fleet inspector'
          }
          title={map.fleetInspectorCollapsed ? 'Expand inspector' : 'Collapse inspector'}
          onClick={map.toggleFleetInspector}
        >
          {map.fleetInspectorCollapsed ? 'Show' : 'Hide'}
        </button>
      </header>

      <div id="fleet-inspector-body" className={styles.panelBody}>
        <div className={styles.inspectorScroll}>
          <div id="fleet-insp-state-notice" className={styles.stateNotice} hidden />
          <section className={styles.identity} aria-label="Selected harness identity">
            <div id="fleet-insp-orb-wrap">
              {spec ? <HarnessOrb harness={spec} status={harness.holoStatus} size={64} /> : null}
            </div>
            <div className={styles.identityText}>
              <h3 id="fleet-insp-name">{harness.name}</h3>
              <p id="fleet-insp-role">{harness.role}</p>
              <span id="fleet-insp-gate-badge" className={`${styles.engineStatus} ${gate.cls}`}>
                {`${gate.glyph} ${gate.label}`}
              </span>
            </div>
          </section>

          <dl className={styles.facts}>
            <div>
              <dt>Model</dt>
              <dd id="fleet-insp-model" className={!spec?.model ? styles.isEmpty : undefined}>
                {spec?.model || '—'}
              </dd>
            </div>
            <div>
              <dt>Region</dt>
              <dd
                id="fleet-insp-location"
                className={location === '—' ? styles.isEmpty : undefined}
              >
                {location}
              </dd>
            </div>
            <div>
              <dt>Latency</dt>
              <dd id="fleet-insp-latency">{harness.sampleLatency || '—'}</dd>
            </div>
            <div>
              <dt>Repair budget</dt>
              <dd id="fleet-insp-repair-count">{harness.repairCount || '0/3'}</dd>
            </div>
            <div>
              <dt>Verifier</dt>
              <dd id="fleet-insp-verifier">{harness.verifierName || 'Codex'}</dd>
            </div>
            <div>
              <dt>Workspace</dt>
              <dd id="fleet-insp-workspace-mode">{harness.workspaceMode || 'inherit'}</dd>
            </div>
          </dl>

          <section className={styles.usage} aria-label="Demo usage">
            <div className={styles.usageHeading}>
              <span>Quota today</span>
              <span>120k / 200k tokens · 60%</span>
            </div>
            <div className={styles.meter}>
              <span style={{ width: '60%' }} />
            </div>
            <div className={styles.usageHeading}>
              <span>Context window</span>
              <span id="fleet-insp-context-value">{`${contextPct}k / 100k tokens · ${contextPct}%`}</span>
            </div>
            <div className={styles.meter}>
              <span id="fleet-insp-context-fill" style={{ width: `${contextPct}%` }} />
            </div>
          </section>

          <section className={styles.runs} aria-label="Recent runs">
            <h3>Recent runs</h3>
            {RECENT_RUNS.map((run) => (
              <div key={`${run.time}-${run.title}`} className={styles.run}>
                <span>{run.time}</span>
                <span title={run.title}>{run.title}</span>
                <span
                  className={`${styles.runResult} ${run.result === 'fail' ? styles.fail : styles.pass}`}
                  aria-label={run.result}
                >
                  ●
                </span>
                <span>{run.dur}</span>
              </div>
            ))}
          </section>
        </div>

        <div className={styles.inspectorBottom}>
          <footer className={styles.actionFooter}>
            <div className={styles.actionGrid}>
              <button
                id="btn-fleet-approve"
                className={`obs-btn obs-btn-pill ${styles.actionBtn}`}
                type="button"
                data-sim-action="approve"
                title="Approve epistemic gate"
                onClick={() => map.applyHarnessAction('approve')}
              >
                Approve
              </button>
              <button
                id="btn-fleet-reject"
                className={`obs-btn obs-btn-pill ${styles.actionBtn}`}
                type="button"
                data-sim-action="reject"
                title="Block epistemic gate"
                onClick={() => map.applyHarnessAction('reject')}
              >
                Reject
              </button>
              <button
                id="btn-fleet-pause"
                className={`obs-btn obs-btn-pill ${styles.actionBtn}`}
                type="button"
                data-sim-action="pause"
                title="Pause harness"
                onClick={() => map.applyHarnessAction('pause')}
              >
                Pause
              </button>
              <button
                id="btn-fleet-dispatch"
                className={`obs-btn obs-btn-pill is-primary ${styles.actionBtn} ${styles.isPrimary}`}
                type="button"
                data-sim-action="dispatch"
                title="Dispatch workflow"
                onClick={() => map.applyHarnessAction('dispatch')}
              >
                Dispatch
              </button>
            </div>
          </footer>
        </div>
      </div>
    </aside>
  );
}
