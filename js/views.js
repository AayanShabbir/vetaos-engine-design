/**
 * VetaOS Engine — Companion Views Workspace
 * Full implementations of:
 *   1. #view-harnesses  (wbeS9 — Harness Workspace Detail + 24h/7d/30d switcher + honesty route box)
 *   2. #view-decisions  (SCMlS — Decisions & Warnings Queue synced live with Mission Core & DAG)
 *   3. #view-telemetry  (t93AX — Fleet Telemetry sortable/filterable 8-harness table)
 *   4. #view-autonomy   (MFjP1 — Interactive 2-Layer Autonomy Build vs Verify Mutual Exclusion diagram)
 * All data is explicitly SIMULATED.
 */

import { HARNESSES, AUTONOMY_MODEL, META } from './data.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function statusCueSvg(status) {
  if (status === 'working' || status === 'passed' || status === 'active') {
    return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="currentColor"/></svg>';
  }
  if (status === 'idle' || status === 'waiting' || status === 'queued' || status === 'standby') {
    return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  }
  return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.4" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="2.2" y1="7.8" x2="7.8" y2="2.2" stroke="currentColor" stroke-width="1.4"/></svg>';
}

function statusLabel(status) {
  if (status === 'working') return 'Working';
  if (status === 'idle') return 'Idle';
  return 'Offline';
}

function getToneKey(colorToken, id) {
  if (id === 'opencode') return 'alert';
  if (!colorToken) return 'signal';
  if (colorToken.includes('hold')) return 'hold';
  if (colorToken.includes('pulse')) return 'pulse';
  if (colorToken.includes('go')) return 'go';
  if (colorToken.includes('alert')) return 'alert';
  if (colorToken.includes('down')) return 'down';
  if (colorToken.includes('text')) return 'muted';
  return 'signal';
}

export function initCompanionViews({
  state,
  onSwitchView,
  onSelectHarness,
  onApproveDecision,
  onReopenDecision,
  onResetSimulation,
  onFocusCore,
  onInspectDagNode,
}) {
  const viewUi = {
    timeframe: '7d', // '24h' | '7d' | '30d'
    decisionsFilter: 'all', // 'all' | 'blocking' | 'waiting' | 'fyi' | 'resolved'
    telemetryQuery: '',
    telemetryGroup: 'all', // 'all' | 'core' | 'experimental'
    telemetryStatus: 'all', // 'all' | 'working' | 'idle' | 'offline'
    telemetrySort: 'status', // 'status' | 'ctx' | 'tok' | 'name'
    telemetrySortAsc: false,
    autonomyPhaseId: 'build', // 'build' | 'verify' | 'revision' | 'accept'
  };

  /* ========================================================================
     1. HARNESSES WORKSPACE DETAIL (wbeS9)
     ======================================================================== */
  function renderHarnessesView() {
    const el = document.getElementById('view-harnesses');
    if (!el) return;

    const h = HARNESSES.find((x) => x.id === state.selectedHarnessId) || HARNESSES[0];
    const range = h.detail.ranges[viewUi.timeframe] || h.detail.ranges['7d'];
    const ctxPct = h.contextMax > 0 ? Math.min(100, Math.round((h.contextUsed / h.contextMax) * 100)) : 0;
    const maxBlock = Math.max(...range.blocks, 1);
    const linkedDecisions = state.decisions.filter((d) => h.linkedDecisionIds.includes(d.id));

    el.innerHTML = `
      <div class="companion-shell">
        <div class="companion-top-bar">
          <div>
            <h1 class="deck-title">Harnesses workspace</h1>
            <p class="deck-subtitle">${escapeHtml(META.detailBanner)} · ${escapeHtml(h.name)} (${escapeHtml(h.role)})</p>
          </div>
          <div class="companion-top-actions">
            <span class="sim-pill"><span class="sim-dot" aria-hidden="true"></span><span>SIMULATED · ${escapeHtml(h.detail.connectionText)}</span></span>
            <button type="button" class="btn-primary hud-btn-xs" data-focus-core="${escapeHtml(h.id)}">Focus in Mission Core</button>
            <button type="button" class="btn-ghost" data-back-engine>← Back to Engine</button>
          </div>
        </div>

        <div class="workspace-split">
          <!-- Left 8-Harness Selector Rail -->
          <aside class="companion-panel workspace-rail" aria-label="Select harness">
            <div class="readout-kicker">FLEET ROSTER · 8 HARNESSES</div>
            <div class="workspace-rail-list" role="listbox" aria-label="Harnesses">
              ${HARNESSES.map((item) => {
                const selected = item.id === h.id;
                const itemCtx = item.contextMax > 0 ? Math.round((item.contextUsed / item.contextMax) * 100) : 0;
                return `
                  <button
                    type="button"
                    class="harness-row status-${escapeHtml(item.status)} ${selected ? 'is-selected' : ''}"
                    data-pick-harness="${escapeHtml(item.id)}"
                    role="option"
                    aria-selected="${selected}"
                  >
                    <span class="harness-avatar" data-tone="${getToneKey(item.orbitParams?.colorToken, item.id)}" aria-hidden="true">${escapeHtml(item.name.slice(0, 2).toUpperCase())}</span>
                    <span class="harness-meta">
                      <span class="harness-row-top">
                        <span class="harness-name">${escapeHtml(item.name)}</span>
                        <span class="status-pill status-${escapeHtml(item.status)}">
                          ${statusCueSvg(item.status)}
                          <span>${statusLabel(item.status)}</span>
                        </span>
                      </span>
                      <span class="harness-row-sub">
                        <span class="harness-task">${escapeHtml(item.role)}</span>
                        <span class="harness-ctx">${itemCtx}% ctx</span>
                      </span>
                    </span>
                  </button>
                `;
              }).join('')}
            </div>
          </aside>

          <!-- Main Detail Workspace -->
          <div class="workspace-main">
            <!-- Identity + Timeframe Switcher -->
            <section class="companion-panel">
              <div class="island-header">
                <div class="ws-identity">
                  <span class="harness-avatar ws-avatar" data-tone="${getToneKey(h.orbitParams?.colorToken, h.id)}" aria-hidden="true">${escapeHtml(h.name.slice(0, 2).toUpperCase())}</span>
                  <div>
                    <div class="ws-title-row">
                      <h2 class="island-title">${escapeHtml(h.name)}</h2>
                      <span class="status-pill status-${escapeHtml(h.status)}">${statusCueSvg(h.status)}<span>${statusLabel(h.status)}</span></span>
                      <span class="sim-chip">${escapeHtml(h.group.toUpperCase())}</span>
                    </div>
                    <p class="island-subtitle">${escapeHtml(h.role)} · ${escapeHtml(h.domain)} · Active ${escapeHtml(h.elapsed)}</p>
                  </div>
                </div>

                <div class="segmented-switch" role="group" aria-label="Telemetry timeframe">
                  ${['24h', '7d', '30d']
                    .map(
                      (tf) => `
                    <button
                      type="button"
                      class="seg-btn ${viewUi.timeframe === tf ? 'is-active' : ''}"
                      data-timeframe="${tf}"
                      aria-pressed="${viewUi.timeframe === tf}"
                    >${tf}</button>
                  `
                    )
                    .join('')}
                </div>
              </div>

              <!-- 4 KPI Cards for selected timeframe -->
              <div class="ws-kpi-grid">
                <div class="ws-kpi-card">
                  <div class="readout-kicker">RUNS (${escapeHtml(range.label.toUpperCase())})</div>
                  <div class="readout-val">${range.total}</div>
                  <div class="readout-sub">${range.completed} completed · ${range.failed} failed</div>
                </div>
                <div class="ws-kpi-card">
                  <div class="readout-kicker">LATENCY MEDIAN / P90</div>
                  <div class="readout-val">${escapeHtml(range.median)}</div>
                  <div class="readout-sub">p90 ${escapeHtml(range.p90)}</div>
                </div>
                <div class="ws-kpi-card">
                  <div class="readout-kicker">CONTEXT PRESSURE</div>
                  <div class="readout-val">${h.contextUsed}k / ${h.contextMax}k (${ctxPct}%)</div>
                  <div class="harness-ctx-bar"><div class="harness-ctx-fill" style="width:${ctxPct}%"></div></div>
                </div>
                <div class="ws-kpi-card">
                  <div class="readout-kicker">SIMULATED TOKENS</div>
                  <div class="readout-val">${range.tokensInK}k in · ${range.tokensOutK}k out</div>
                  <div class="readout-sub">Current rate: ${h.tokPerMin} tok/min</div>
                </div>
              </div>

              <!-- Honesty Box: Configured Route vs Observed Route -->
              <div class="honesty-box">
                <div>
                  <div class="readout-kicker">CONFIGURED ROUTE VS OBSERVED ROUTE (HONESTY CHECK)</div>
                  <div class="honesty-grid">
                    <div><strong>Configured route:</strong> ${escapeHtml(h.configuredRoute)}</div>
                    <div><strong>Observed route:</strong> ${escapeHtml(h.observedRoute)}</div>
                    <div><strong>Billing:</strong> ${escapeHtml(h.detail.usageBilling)} (${escapeHtml(h.detail.usageBillingNote)})</div>
                    <div><strong>Source:</strong> ${escapeHtml(h.detail.technical.telemetrySource)}</div>
                  </div>
                </div>
                <span class="sim-chip">SIMULATED</span>
              </div>
            </section>

            <!-- Run Stages + Activity Spark Bars -->
            <section class="companion-panel ws-two-col">
              <div>
                <div class="readout-kicker">ACTIVE RUN · ${escapeHtml(h.detail.selectedRun.id.toUpperCase())} (${escapeHtml(h.detail.selectedRun.elapsed)})</div>
                <p class="decision-summary">${escapeHtml(h.currentStep)} · File: <code>${escapeHtml(h.activeFile)}</code></p>
                <div class="stage-stepper" aria-label="Run stages">
                  ${h.detail.selectedRun.stages
                    .map(
                      (st) => `
                    <span class="stage-step status-${escapeHtml(st.status)}">${escapeHtml(st.name)}</span>
                  `
                    )
                    .join('')}
                </div>
                <div class="readout-kicker ws-sub-kicker">RECENT BLOCKER</div>
                <p class="policy-note">${escapeHtml(h.detail.recentBlocker)}</p>
              </div>

              <div>
                <div class="readout-kicker">RUN VOLUME (${escapeHtml(viewUi.timeframe.toUpperCase())})</div>
                <div class="ws-bar-chart" aria-hidden="true">
                  ${range.blocks
                    .map((val) => {
                      const pct = Math.max(12, Math.round((val / maxBlock) * 100));
                      return `<span class="ws-bar" style="height:${pct}%" title="${val} runs"></span>`;
                    })
                    .join('')}
                </div>
                <div class="readout-sub">Coverage: ${escapeHtml(h.detail.technical.coverageNote)}</div>
              </div>
            </section>

            <!-- Active File & Simulated Diff Preview + Linked Decisions -->
            <section class="companion-panel ws-two-col">
              <div>
                <div class="readout-kicker">ACTIVE FILE &amp; SIMULATED DIFF PREVIEW</div>
                <div class="diff-list">
                  ${h.detail.diffSnippets
                    .map(
                      (df) => `
                    <div class="diff-card">
                      <div class="diff-card-head">
                        <code>${escapeHtml(df.file)}</code>
                        <span class="sim-chip">${escapeHtml(df.summary)}</span>
                      </div>
                      <pre class="diff-pre">${df.hunk
                        .split('\n')
                        .map((line) => {
                          const cls = line.startsWith('+')
                            ? 'diff-add'
                            : line.startsWith('-')
                            ? 'diff-del'
                            : 'diff-ctx';
                          return `<span class="${cls}">${escapeHtml(line)}</span>`;
                        })
                        .join('\n')}</pre>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>

              <div>
                <div class="readout-kicker">LINKED DECISIONS &amp; DAG NODES</div>
                <div class="ws-linked-stack">
                  ${
                    linkedDecisions.length
                      ? linkedDecisions
                          .map(
                            (d) => `
                        <div class="ws-linked-card ${d.resolved ? 'is-resolved' : ''}">
                          <div class="decision-card-head">
                            <span class="decision-badge">${escapeHtml(d.badge)}</span>
                            <strong>${escapeHtml(d.title)}</strong>
                          </div>
                          <p class="decision-summary">${escapeHtml(d.summary)}</p>
                          <div class="decision-actions">
                            ${
                              d.resolved
                                ? `<span class="decision-resolved-pill">✓ Approved</span>
                                   <button type="button" class="btn-ghost hud-btn-xs" data-ws-reopen="${escapeHtml(d.id)}">Undo</button>`
                                : `<button type="button" class="btn-primary hud-btn-xs" data-ws-approve="${escapeHtml(d.id)}">${escapeHtml(d.actionLabels?.primary || 'Approve')}</button>`
                            }
                          </div>
                        </div>
                      `
                          )
                          .join('')
                      : '<div class="empty-inline">No pending decisions linked to this harness.</div>'
                  }
                  <div class="dag-chain-links">
                    ${h.linkedDagNodeIds
                      .map(
                        (nid) => `
                      <button type="button" class="hud-btn hud-btn-xs" data-inspect-dag="${escapeHtml(nid)}">Inspect ${escapeHtml(nid)} in DAG →</button>
                    `
                      )
                      .join('')}
                  </div>
                </div>
              </div>
            </section>

            <!-- Simulated Execution Log Stream -->
            <section class="companion-panel">
              <div class="island-header">
                <div class="readout-kicker">SIMULATED EXECUTION LOG STREAM</div>
                <span class="policy-note">${h.detail.eventsTotalCount} total simulated events</span>
              </div>
              <div class="history-table-wrap">
                <table class="telemetry-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Elapsed</th>
                      <th>Type</th>
                      <th>State</th>
                      <th>Simulated result</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${h.detail.recentLogs
                      .map(
                        (log) => `
                      <tr>
                        <td class="mono-cell">${escapeHtml(log.time)}</td>
                        <td class="mono-cell">${escapeHtml(log.elapsed)}</td>
                        <td><strong>${escapeHtml(log.type)}</strong></td>
                        <td><span class="sim-chip">${escapeHtml(log.state)}</span></td>
                        <td>${escapeHtml(log.result)}</td>
                      </tr>
                    `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     2. DECISIONS & WARNINGS QUEUE (SCMlS)
     ======================================================================== */
  function renderDecisionsView() {
    const el = document.getElementById('view-decisions');
    if (!el) return;

    const open = state.decisions.filter((d) => !d.resolved);
    const blocking = open.filter((d) => d.severity === 'blocking').length;
    const waiting = open.filter((d) => d.severity === 'waiting').length;
    const fyi = open.filter((d) => d.severity === 'fyi').length;
    const resolved = state.decisions.filter((d) => d.resolved).length;

    const filtered = state.decisions.filter((d) => {
      if (viewUi.decisionsFilter === 'resolved') return d.resolved;
      if (viewUi.decisionsFilter === 'all') return true;
      return !d.resolved && d.severity === viewUi.decisionsFilter;
    });

    el.innerHTML = `
      <div class="companion-shell">
        <div class="companion-top-bar">
          <div>
            <h1 class="deck-title">Decisions &amp; warnings</h1>
            <p class="deck-subtitle">${open.length} open · ${blocking} blocking · Root owns the plan, verifiers gate every merge · SIMULATED</p>
          </div>
          <div class="companion-top-actions">
            <span class="sim-pill"><span class="sim-dot" aria-hidden="true"></span><span>SIMULATED · live-synced with Mission Core</span></span>
            <button type="button" class="hud-btn hud-btn-xs" data-reset-sim>Reset simulation</button>
            <button type="button" class="btn-ghost" data-back-engine>← Back to Engine</button>
          </div>
        </div>

        <div class="ws-kpi-grid">
          <div class="companion-panel ws-kpi-card">
            <div class="readout-kicker">OPEN QUEUE</div>
            <div class="readout-val">${open.length}</div>
            <div class="readout-sub">Pending operator action</div>
          </div>
          <div class="companion-panel ws-kpi-card">
            <div class="readout-kicker">BLOCKING</div>
            <div class="readout-val">${blocking}</div>
            <div class="readout-sub">${blocking > 0 ? 'Ultron iris alert active' : 'Release path clear'}</div>
          </div>
          <div class="companion-panel ws-kpi-card">
            <div class="readout-kicker">WAITING EVIDENCE</div>
            <div class="readout-val">${waiting}</div>
            <div class="readout-sub">2-layer lock holds worker</div>
          </div>
          <div class="companion-panel ws-kpi-card">
            <div class="readout-kicker">RESOLVED (SIM)</div>
            <div class="readout-val">${resolved}</div>
            <div class="readout-sub">Reversible simulated sign-off</div>
          </div>
        </div>

        <div class="companion-panel">
          <div class="dag-toolbar">
            <div class="filter-pills" role="group" aria-label="Filter decision log">
              ${[
                { id: 'all', label: `All (${state.decisions.length})` },
                { id: 'blocking', label: `Blocking (${blocking})` },
                { id: 'waiting', label: `Waiting (${waiting})` },
                { id: 'fyi', label: `FYI (${fyi})` },
                { id: 'resolved', label: `Resolved (${resolved})` },
              ]
                .map(
                  (f) => `
                <button
                  type="button"
                  class="filter-pill ${viewUi.decisionsFilter === f.id ? 'is-active' : ''}"
                  data-dec-view-filter="${f.id}"
                >${f.label}</button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="decisions-full-grid">
            ${
              filtered.length
                ? filtered
                    .map(
                      (d) => `
                  <article class="decision-card severity-${escapeHtml(d.severity)} ${d.resolved ? 'is-resolved' : ''}">
                    <div class="decision-card-head">
                      <span class="decision-badge">${escapeHtml(d.badge)}</span>
                      <span class="decision-source">${escapeHtml(d.source)}</span>
                      <span class="decision-age">${escapeHtml(d.age)}</span>
                    </div>
                    <h2 class="decision-title">${escapeHtml(d.title)}</h2>
                    <p class="decision-summary">${escapeHtml(d.summary)}</p>
                    <div class="decision-meta-rows">
                      <div><strong>Scope:</strong> ${escapeHtml(d.scope)}</div>
                      <div><strong>Blocks:</strong> ${escapeHtml(d.blocks)}</div>
                      <div><strong>Verifier:</strong> ${escapeHtml(d.verifier)}</div>
                      <div><strong>Consequence:</strong> ${escapeHtml(d.consequence)}</div>
                    </div>
                    <ul class="evidence-list">
                      ${(d.evidence || []).map((ev) => `<li>${escapeHtml(ev)}</li>`).join('')}
                    </ul>
                    <div class="dag-chain-links">
                      ${(d.linkedHarnessIds || [])
                        .map(
                          (hid) => `
                        <button type="button" class="hud-btn hud-btn-xs" data-open-harness="${escapeHtml(hid)}">${escapeHtml(hid)} workspace</button>
                      `
                        )
                        .join('')}
                    </div>
                    <div class="decision-actions">
                      ${
                        d.resolved
                          ? `<span class="decision-resolved-pill">✓ Approved (simulated)</span>
                             <button type="button" class="btn-ghost hud-btn-xs" data-ws-reopen="${escapeHtml(d.id)}">Undo</button>`
                          : `<button type="button" class="btn-primary hud-btn-xs" data-ws-approve="${escapeHtml(d.id)}">${escapeHtml(d.actionLabels?.primary || 'Approve')}</button>`
                      }
                      <button type="button" class="btn-ghost hud-btn-xs" data-inspect-dag="${escapeHtml(d.linkedDagNodeId)}">Review in Pipelines DAG →</button>
                    </div>
                  </article>
                `
                    )
                    .join('')
                : `
                <div class="empty-inline">
                  <span>No decisions match this filter.</span>
                  <button type="button" class="btn-ghost hud-btn-xs" data-dec-view-filter="all">Show all decisions</button>
                </div>
              `
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     3. FLEET TELEMETRY (t93AX)
     ======================================================================== */
  function renderTelemetryView() {
    const el = document.getElementById('view-telemetry');
    if (!el) return;

    const totalTokPerMin = HARNESSES.reduce((sum, h) => sum + h.tokPerMin, 0);
    const workingCount = HARNESSES.filter((h) => h.status === 'working').length;
    const peakCtx = Math.max(
      ...HARNESSES.map((h) => (h.contextMax > 0 ? Math.round((h.contextUsed / h.contextMax) * 100) : 0))
    );
    const openBlocks = state.decisions.filter((d) => !d.resolved && d.severity !== 'fyi').length;

    const q = viewUi.telemetryQuery.trim().toLowerCase();
    let rows = HARNESSES.filter((h) => {
      if (viewUi.telemetryGroup !== 'all' && h.group !== viewUi.telemetryGroup) return false;
      if (viewUi.telemetryStatus !== 'all' && h.status !== viewUi.telemetryStatus) return false;
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.role.toLowerCase().includes(q) ||
        h.activeFile.toLowerCase().includes(q) ||
        h.currentStep.toLowerCase().includes(q)
      );
    });

    const statusOrder = { working: 0, idle: 1, offline: 2 };
    rows = rows.slice().sort((a, b) => {
      let cmp = 0;
      if (viewUi.telemetrySort === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (viewUi.telemetrySort === 'tok') {
        cmp = b.tokPerMin - a.tokPerMin;
      } else if (viewUi.telemetrySort === 'ctx') {
        const ap = a.contextMax > 0 ? a.contextUsed / a.contextMax : 0;
        const bp = b.contextMax > 0 ? b.contextUsed / b.contextMax : 0;
        cmp = bp - ap;
      } else {
        cmp = (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9);
      }
      return viewUi.telemetrySortAsc ? -cmp : cmp;
    });

    el.innerHTML = `
      <div class="companion-shell">
        <div class="companion-top-bar">
          <div>
            <h1 class="deck-title">Fleet telemetry</h1>
            <p class="deck-subtitle">8 canonical oerZo harnesses · ${escapeHtml(META.banner)}</p>
          </div>
          <div class="companion-top-actions">
            <span class="sim-pill"><span class="sim-dot" aria-hidden="true"></span><span>SIMULATED · no live collector</span></span>
            <button type="button" class="btn-ghost" data-back-engine>← Back to Engine</button>
          </div>
        </div>

        <div class="ws-kpi-grid">
          <div class="companion-panel ws-kpi-card">
            <div class="readout-kicker">ACTIVE HARNESSES</div>
            <div class="readout-val">${workingCount} / ${HARNESSES.length}</div>
            <div class="readout-sub">5 working · 2 idle · 1 offline</div>
          </div>
          <div class="companion-panel ws-kpi-card">
            <div class="readout-kicker">FLEET TOKEN BURN</div>
            <div class="readout-val">${totalTokPerMin.toLocaleString()} tok/min</div>
            <div class="readout-sub">$8.40 / $12 simulated cap</div>
          </div>
          <div class="companion-panel ws-kpi-card">
            <div class="readout-kicker">PEAK CONTEXT FILL</div>
            <div class="readout-val">${peakCtx}%</div>
            <div class="readout-sub">OpenCode · 59k / 200k</div>
          </div>
          <div class="companion-panel ws-kpi-card">
            <div class="readout-kicker">OPEN GATE HOLDS</div>
            <div class="readout-val">${openBlocks}</div>
            <div class="readout-sub">${openBlocks > 0 ? 'V-2 & V-3 holding merge' : 'All gates clear'}</div>
          </div>
        </div>

        <div class="companion-panel">
          <div class="telemetry-controls">
            <div class="search-box telemetry-search">
              <input
                id="telemetry-search-input"
                class="search-input"
                type="search"
                value="${escapeHtml(viewUi.telemetryQuery)}"
                placeholder="Search harness, role, or file..."
                aria-label="Filter telemetry table"
              >
            </div>

            <div class="filter-pills" role="group" aria-label="Filter by group">
              ${['all', 'core', 'experimental']
                .map(
                  (g) => `
                <button type="button" class="filter-pill ${viewUi.telemetryGroup === g ? 'is-active' : ''}" data-tel-group="${g}">${g === 'all' ? 'All groups' : g}</button>
              `
                )
                .join('')}
            </div>

            <div class="filter-pills" role="group" aria-label="Filter by status">
              ${['all', 'working', 'idle', 'offline']
                .map(
                  (st) => `
                <button type="button" class="filter-pill ${viewUi.telemetryStatus === st ? 'is-active' : ''}" data-tel-status="${st}">${st === 'all' ? 'All status' : st}</button>
              `
                )
                .join('')}
            </div>

            <label class="composer-mini-select">
              <span>Sort</span>
              <select id="telemetry-sort-select" aria-label="Sort telemetry rows">
                <option value="status" ${viewUi.telemetrySort === 'status' ? 'selected' : ''}>Status</option>
                <option value="ctx" ${viewUi.telemetrySort === 'ctx' ? 'selected' : ''}>Context %</option>
                <option value="tok" ${viewUi.telemetrySort === 'tok' ? 'selected' : ''}>Tok/min</option>
                <option value="name" ${viewUi.telemetrySort === 'name' ? 'selected' : ''}>Name</option>
              </select>
            </label>
          </div>

          ${
            rows.length
              ? `
              <div class="history-table-wrap">
                <table class="telemetry-table">
                  <thead>
                    <tr>
                      <th>Harness</th>
                      <th>Group</th>
                      <th>Status</th>
                      <th>Context</th>
                      <th>Tok/min</th>
                      <th>Observed route</th>
                      <th>Active file</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rows
                      .map((h) => {
                        const pct = h.contextMax > 0 ? Math.round((h.contextUsed / h.contextMax) * 100) : 0;
                        return `
                          <tr class="telemetry-row-clickable" data-open-harness="${escapeHtml(h.id)}">
                            <td>
                              <div class="tel-harness-cell">
                                <span class="harness-avatar" data-tone="${getToneKey(h.orbitParams?.colorToken, h.id)}" aria-hidden="true">${escapeHtml(h.name.slice(0, 2).toUpperCase())}</span>
                                <div>
                                  <strong>${escapeHtml(h.name)}</strong>
                                  <div class="harness-ctx">${escapeHtml(h.role)}</div>
                                </div>
                              </div>
                            </td>
                            <td><span class="sim-chip">${escapeHtml(h.group)}</span></td>
                            <td>
                              <span class="status-pill status-${escapeHtml(h.status)}">
                                ${statusCueSvg(h.status)}
                                <span>${statusLabel(h.status)}</span>
                              </span>
                            </td>
                            <td>
                              <div class="tel-ctx-cell">
                                <span class="mono-cell">${h.contextUsed}k/${h.contextMax}k (${pct}%)</span>
                                <span class="harness-ctx-bar"><span class="harness-ctx-fill" style="width:${pct}%"></span></span>
                              </div>
                            </td>
                            <td class="mono-cell">${h.tokPerMin}</td>
                            <td class="harness-ctx">${escapeHtml(h.observedRoute)}</td>
                            <td class="mono-cell">${escapeHtml(h.activeFile)}</td>
                            <td>
                              <div class="decision-actions">
                                <button type="button" class="btn-primary hud-btn-xs" data-open-harness="${escapeHtml(h.id)}">Workspace →</button>
                                <button type="button" class="btn-ghost hud-btn-xs" data-focus-core="${escapeHtml(h.id)}">Core</button>
                              </div>
                            </td>
                          </tr>
                        `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>
            `
              : `
              <div class="empty-inline">
                <span>No harnesses match the active search or filters.</span>
                <button type="button" class="btn-ghost hud-btn-xs" data-tel-clear>Clear filters</button>
              </div>
            `
          }
        </div>
      </div>
    `;
  }

  /* ========================================================================
     4. 2-LAYER AUTONOMY GOVERNANCE (MFjP1)
     ======================================================================== */
  function renderAutonomyView() {
    const el = document.getElementById('view-autonomy');
    if (!el) return;

    const activeState =
      AUTONOMY_MODEL.phaseStates.find((s) => s.id === viewUi.autonomyPhaseId) ||
      AUTONOMY_MODEL.phaseStates[0];

    const buildActive = activeState.id === 'build' || activeState.id === 'revision';
    const verifyActive = activeState.id === 'verify' || activeState.id === 'accept';

    el.innerHTML = `
      <div class="companion-shell">
        <div class="companion-top-bar">
          <div>
            <h1 class="deck-title">${escapeHtml(AUTONOMY_MODEL.title)}</h1>
            <p class="deck-subtitle">${escapeHtml(AUTONOMY_MODEL.disclosure)}</p>
          </div>
          <div class="companion-top-actions">
            <span class="sim-pill"><span class="sim-dot" aria-hidden="true"></span><span>SIMULATED · governance model</span></span>
            <button type="button" class="btn-ghost" data-back-engine>← Back to Engine</button>
          </div>
        </div>

        <section class="companion-panel">
          <div class="autonomy-toolbar">
            <div>
              <div class="readout-kicker">BUILD LAYER VS VERIFY LAYER MUTUAL EXCLUSION</div>
              <p class="decision-summary">${escapeHtml(AUTONOMY_MODEL.contractSummary)}</p>
            </div>
            <div class="segmented-switch" role="tablist" aria-label="Autonomy mutual exclusion state">
              ${AUTONOMY_MODEL.phaseStates
                .map(
                  (ps) => `
                <button
                  type="button"
                  role="tab"
                  class="seg-btn ${ps.id === activeState.id ? 'is-active' : ''}"
                  aria-selected="${ps.id === activeState.id}"
                  data-autonomy-phase="${escapeHtml(ps.id)}"
                >${escapeHtml(ps.label)}</button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="autonomy-quick-toggle">
            <button type="button" class="hud-btn hud-btn-xs ${buildActive ? 'is-active' : ''}" data-autonomy-phase="build">Build Layer Active</button>
            <button type="button" class="hud-btn hud-btn-xs ${verifyActive ? 'is-active' : ''}" data-autonomy-phase="verify">Verify Gate Active</button>
            <span class="sim-chip">LOCK TOKEN: ${escapeHtml(activeState.lockToken)}</span>
          </div>

          <!-- Interactive SVG Mutual Exclusion Diagram -->
          <div class="autonomy-diagram-wrap">
            <svg class="autonomy-svg" viewBox="0 0 1120 380" role="img" aria-label="2-Layer Autonomy Build vs Verify mutual exclusion diagram">
              <defs>
                <marker id="auto-arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="dag-arrow-signal"/>
                </marker>
                <marker id="auto-arrow-hold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="dag-arrow-hold"/>
                </marker>
              </defs>

              <!-- Root Layer Box -->
              <rect class="auto-box tone-signal" x="380" y="18" width="360" height="66" rx="14"/>
              <text class="dag-node-role" x="400" y="39">ROOT LAYER · CLAUDE</text>
              <text class="dag-node-title" x="400" y="61">Owns plan scope, budget, and final acceptance</text>

              <!-- Connectors Root -> Build & Verify -->
              <path class="auto-conn ${buildActive ? 'is-hot tone-go' : 'is-muted'}" d="M 480 84 L 480 112 L 260 112 L 260 144" marker-end="url(#auto-arrow-cyan)"/>
              <path class="auto-conn ${verifyActive ? 'is-hot tone-hold' : 'is-muted'}" d="M 640 84 L 640 112 L 860 112 L 860 144" marker-end="url(#auto-arrow-hold)"/>

              <!-- Mutual Exclusion Interlock Center -->
              <rect class="auto-interlock ${buildActive ? 'tone-go' : 'tone-hold'}" x="448" y="196" width="224" height="84" rx="14"/>
              <text class="dag-node-role" x="560" y="219" text-anchor="middle">MUTUAL EXCLUSION LOCK</text>
              <text class="dag-node-title" x="560" y="242" text-anchor="middle">${escapeHtml(activeState.lockToken)}</text>
              <text class="dag-node-sub" x="560" y="263" text-anchor="middle">${buildActive ? 'Build owns lock · Verify standby' : 'Verify owns lock · Build off'}</text>

              <!-- Horizontal Lock Links -->
              <line class="auto-lock-line ${buildActive ? 'is-hot tone-go' : 'is-locked'}" x1="420" y1="238" x2="448" y2="238"/>
              <line class="auto-lock-line ${verifyActive ? 'is-hot tone-hold' : 'is-locked'}" x1="672" y1="238" x2="700" y2="238"/>

              <!-- Left: Build Layer -->
              <g class="auto-lane ${buildActive ? 'is-lane-active tone-go' : 'is-lane-locked'}">
                <rect class="auto-lane-bg" x="32" y="144" width="388" height="200" rx="18"/>
                <text class="dag-boundary-code" x="54" y="170">LAYER 1 · BUILD EXECUTION</text>
                <text class="dag-node-title" x="54" y="194">Workers (Codex, Gemini, xAI, OpenCode)</text>
                <text class="dag-node-sub" x="54" y="216">${escapeHtml(activeState.buildLayerState)}</text>
                <rect class="auto-inner-pill" x="54" y="236" width="344" height="44" rx="10"/>
                <text class="dag-node-sub" x="68" y="262">${escapeHtml(activeState.workerState)}</text>
                <text class="dag-node-sub" x="54" y="314">Writes scoped files &amp; prepares immutable artifact</text>
              </g>

              <!-- Right: Verify Layer -->
              <g class="auto-lane ${verifyActive ? 'is-lane-active tone-hold' : 'is-lane-locked'}">
                <rect class="auto-lane-bg" x="700" y="144" width="388" height="200" rx="18"/>
                <text class="dag-boundary-code" x="722" y="170">LAYER 2 · VERIFY GATES (V-1..V-6)</text>
                <text class="dag-node-title" x="722" y="194">Paired Verifiers (better-interface, Sync, Release)</text>
                <text class="dag-node-sub" x="722" y="216">${escapeHtml(activeState.verifyLayerState)}</text>
                <rect class="auto-inner-pill" x="722" y="236" width="344" height="44" rx="10"/>
                <text class="dag-node-sub" x="736" y="262">${escapeHtml(activeState.verifierState)}</text>
                <text class="dag-node-sub" x="722" y="314">Evaluates evidence read-only; never mutates code</text>
              </g>
            </svg>
          </div>

          <div class="autonomy-rule-banner">
            <strong>Active phase rule (${escapeHtml(activeState.label)}):</strong> ${escapeHtml(activeState.rule)}
          </div>
        </section>

        <div class="autonomy-bottom-grid">
          <section class="companion-panel">
            <div class="readout-kicker">THREE-TIER OWNERSHIP HIERARCHY</div>
            <div class="autonomy-tier-list">
              ${AUTONOMY_MODEL.layers
                .map(
                  (ly) => `
                <div class="autonomy-tier-item">
                  <div class="decision-card-head">
                    <span class="sim-chip">${escapeHtml(ly.tier)}</span>
                    <span class="readout-pill">${escapeHtml(ly.badge)}</span>
                  </div>
                  <h3 class="decision-title">${escapeHtml(ly.title)}</h3>
                  <p class="decision-summary">${escapeHtml(ly.body)}</p>
                </div>
              `
                )
                .join('')}
            </div>
          </section>

          <section class="companion-panel">
            <div class="readout-kicker">ENFORCED MUTUAL-EXCLUSION SAFEGUARDS</div>
            <ul class="evidence-list autonomy-rules">
              ${AUTONOMY_MODEL.mutualExclusionRules.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
            </ul>
            <div class="honesty-box">
              <div>
                <div class="readout-kicker">ACCESSIBILITY &amp; MOTION CONTRACT</div>
                <div class="policy-note">${escapeHtml(AUTONOMY_MODEL.motionNote)}</div>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  function renderView(viewName) {
    if (viewName === 'harnesses') renderHarnessesView();
    else if (viewName === 'decisions') renderDecisionsView();
    else if (viewName === 'telemetry') renderTelemetryView();
    else if (viewName === 'autonomy') renderAutonomyView();
  }

  // Shared delegated click handlers across all 4 companion sections
  ['view-harnesses', 'view-decisions', 'view-telemetry', 'view-autonomy'].forEach((secId) => {
    const sec = document.getElementById(secId);
    if (!sec) return;

    sec.addEventListener('click', (e) => {
      if (e.target.closest('[data-back-engine]')) {
        onSwitchView?.('engine');
        return;
      }

      const pickHarness = e.target.closest('[data-pick-harness]');
      if (pickHarness) {
        onSelectHarness?.(pickHarness.dataset.pickHarness);
        return;
      }

      const openHarness = e.target.closest('[data-open-harness]');
      if (openHarness) {
        onSelectHarness?.(openHarness.dataset.openHarness);
        onSwitchView?.('harnesses');
        return;
      }

      const focusCore = e.target.closest('[data-focus-core]');
      if (focusCore) {
        onFocusCore?.(focusCore.dataset.focusCore);
        return;
      }

      const inspectDag = e.target.closest('[data-inspect-dag]');
      if (inspectDag) {
        onInspectDagNode?.(inspectDag.dataset.inspectDag);
        return;
      }

      const tfBtn = e.target.closest('[data-timeframe]');
      if (tfBtn) {
        viewUi.timeframe = tfBtn.dataset.timeframe;
        renderHarnessesView();
        return;
      }

      const approveBtn = e.target.closest('[data-ws-approve]');
      if (approveBtn) {
        onApproveDecision?.(approveBtn.dataset.wsApprove);
        return;
      }

      const reopenBtn = e.target.closest('[data-ws-reopen]');
      if (reopenBtn) {
        onReopenDecision?.(reopenBtn.dataset.wsReopen);
        return;
      }

      if (e.target.closest('[data-reset-sim]')) {
        onResetSimulation?.();
        return;
      }

      const decFilter = e.target.closest('[data-dec-view-filter]');
      if (decFilter) {
        viewUi.decisionsFilter = decFilter.dataset.decViewFilter;
        renderDecisionsView();
        return;
      }

      const telGroup = e.target.closest('[data-tel-group]');
      if (telGroup) {
        viewUi.telemetryGroup = telGroup.dataset.telGroup;
        renderTelemetryView();
        return;
      }

      const telStatus = e.target.closest('[data-tel-status]');
      if (telStatus) {
        viewUi.telemetryStatus = telStatus.dataset.telStatus;
        renderTelemetryView();
        return;
      }

      if (e.target.closest('[data-tel-clear]')) {
        viewUi.telemetryQuery = '';
        viewUi.telemetryGroup = 'all';
        viewUi.telemetryStatus = 'all';
        renderTelemetryView();
        return;
      }

      const autoPhase = e.target.closest('[data-autonomy-phase]');
      if (autoPhase) {
        viewUi.autonomyPhaseId = autoPhase.dataset.autonomyPhase;
        renderAutonomyView();
      }
    });

    sec.addEventListener('input', (e) => {
      if (e.target.id === 'telemetry-search-input') {
        viewUi.telemetryQuery = e.target.value;
        const selStart = e.target.selectionStart;
        renderTelemetryView();
        const fresh = document.getElementById('telemetry-search-input');
        if (fresh) {
          fresh.focus();
          if (typeof selStart === 'number') fresh.setSelectionRange(selStart, selStart);
        }
      }
    });

    sec.addEventListener('change', (e) => {
      if (e.target.id === 'telemetry-sort-select') {
        viewUi.telemetrySort = e.target.value;
        renderTelemetryView();
      }
    });
  });

  return { renderView };
}
