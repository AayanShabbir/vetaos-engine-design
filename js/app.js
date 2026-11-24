/**
 * VetaOS Spatial Engine — Interactive Controller
 * Wires EarthHologram + 6 Liquid Glass views + 60m Flight Recorder + Task Designer + Decisions + ⌘K palette.
 * All data is SIMULATED. Zero external URLs.
 */

import { EarthHologram } from './earth-hologram.js';
import {
  ENGINE_META,
  WORLD_TERRITORIES,
  COLLISION_ZONES,
  EARTH_ARCS,
  HARNESSES,
  INITIAL_DECISIONS,
  FLIGHT_RECORDER_TICKS,
  INITIAL_PIPELINES,
  PIPELINE_ANALYTICS,
  PIPELINE_RUN_HISTORY,
  AUTONOMY_DATA,
} from './data.js';

function cloneData(val) {
  return JSON.parse(JSON.stringify(val));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function statusCueSvg(status) {
  if (status === 'working') {
    return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="currentColor"/></svg>';
  }
  if (status === 'idle') {
    return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  }
  return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="2.2" y1="7.8" x2="7.8" y2="2.2" stroke="currentColor" stroke-width="1.4"/></svg>';
}

function statusLabel(status) {
  if (status === 'working') return 'Working';
  if (status === 'idle') return 'Idle';
  return 'Offline';
}

const state = {
  activeTab: 'engine',
  selectedHarnessId: 'claude',
  hoveredHarnessId: null,
  harnessQuery: '',
  earthPaused: false,
  reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false,
  flightIndex: FLIGHT_RECORDER_TICKS.length - 1,
  flightPlaying: false,
  flightTimer: null,
  decisions: cloneData(INITIAL_DECISIONS),
  decisionFilter: 'all',
  selectedDecisionId: INITIAL_DECISIONS[0].id,
  decisionEvidenceOpen: false,
  pipelines: cloneData(INITIAL_PIPELINES),
  activePlanId: INITIAL_PIPELINES[0].id,
  pipelineMode: 'hierarchy',
  isDraftNewPlan: false,
  designerDraft: null,
  harnessDetailRange: '7d',
  harnessDetailTab: 'overview',
  runLogQuery: '',
  runLogSelectedIdx: 0,
  telemetryQuery: '',
  telemetryStateFilter: 'all',
  telemetrySelectedId: 'xai',
  autonomyActiveStep: 'build',
  cmdQuery: '',
  cmdSelectedIndex: 0,
};

let earth = null;
let toastTimer = null;

function getHarness(id) {
  return HARNESSES.find((h) => h.id === id) || HARNESSES[0];
}

function getActivePlan() {
  return state.pipelines.find((p) => p.id === state.activePlanId) || state.pipelines[0];
}

function showToast(message) {
  const el = document.getElementById('hud-toast');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
    el.hidden = true;
  }, 3200);
}

/* =========================================================
   NAVIGATION & MOTION CONTROLS
   ========================================================= */

function syncMotionDom() {
  document.body.dataset.reducedMotion = String(state.reducedMotion);
  const btnMotion = document.getElementById('btn-reduced-motion');
  if (btnMotion) {
    btnMotion.setAttribute('aria-pressed', String(state.reducedMotion));
    btnMotion.classList.toggle('is-active', !state.reducedMotion);
    btnMotion.textContent = state.reducedMotion ? 'Motion: Off' : 'Motion: On';
  }
  const btnPause = document.getElementById('btn-pause-earth');
  if (btnPause) {
    btnPause.setAttribute('aria-pressed', String(state.earthPaused));
    btnPause.classList.toggle('is-active', state.earthPaused);
    btnPause.textContent = state.earthPaused ? 'Resume Earth' : 'Pause Earth';
  }
  earth?.setReducedMotion?.(state.reducedMotion);
  if (state.earthPaused) {
    earth?.pause?.();
  } else {
    earth?.start?.();
  }
}

export function switchTab(tab, options = {}) {
  const validTabs = ['engine', 'harnesses', 'pipelines', 'decisions', 'telemetry', 'autonomy'];
  if (!validTabs.includes(tab)) return;

  const previousTab = state.activeTab;
  state.activeTab = tab;
  document.body.dataset.tab = tab;

  document.querySelectorAll('[data-nav-tab]').forEach((btn) => {
    const isMatch = btn.dataset.navTab === tab;
    btn.classList.toggle('is-active', isMatch);
    if (isMatch) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });

  const targetSectionId = tab === 'pipelines' ? 'view-engine' : `view-${tab}`;
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('is-active', sec.id === targetSectionId);
  });

  if (tab === 'harnesses') renderHarnessesView();
  if (tab === 'decisions') renderDecisionsView();
  if (tab === 'telemetry') renderTelemetryView();
  if (tab === 'autonomy') renderAutonomyView();

  if (tab === 'pipelines') {
    const deck = document.getElementById('section-pipelines');
    if (deck) {
      requestAnimationFrame(() => {
        deck.scrollIntoView({
          behavior: state.reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    }
  } else if (tab === 'engine' && previousTab !== 'engine' && !options.preserveScroll) {
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
  } else if (tab !== 'engine') {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

/* =========================================================
   HARNESS SELECTION & LEFT ISLAND ROSTER
   ========================================================= */

export function selectHarness(id, { source = 'ui', openWorkspace = false } = {}) {
  const harness = getHarness(id);
  state.selectedHarnessId = harness.id;
  state.telemetrySelectedId = harness.id;

  renderRoster();
  renderEarthFocusBar();

  if (source !== 'earth') {
    earth?.focusHarness?.(harness.id);
  }
  earth?.setSelected?.(harness.id);

  if (openWorkspace) {
    switchTab('harnesses');
  } else if (state.activeTab === 'harnesses') {
    renderHarnessesView();
  } else if (state.activeTab === 'telemetry') {
    renderTelemetryView();
  }
}

function handleHoverHarness(id) {
  state.hoveredHarnessId = id || null;
  document.querySelectorAll('.harness-row').forEach((row) => {
    row.classList.toggle('is-hovered', Boolean(id && row.dataset.harnessId === id));
  });
}

function renderRoster() {
  const coreEl = document.getElementById('harness-roster-core');
  const expEl = document.getElementById('harness-roster-exp');
  const coreLabel = document.getElementById('roster-core-label');
  const expLabel = document.getElementById('roster-exp-label');
  if (!coreEl || !expEl) return;

  const q = state.harnessQuery.trim().toLowerCase();
  const matches = HARNESSES.filter((h) => {
    if (!q) return true;
    return (
      h.name.toLowerCase().includes(q) ||
      h.role.toLowerCase().includes(q) ||
      h.task.toLowerCase().includes(q) ||
      h.domain.toLowerCase().includes(q)
    );
  });

  const core = matches.filter((h) => h.group === 'core');
  const exp = matches.filter((h) => h.group === 'experimental');

  if (coreLabel) coreLabel.textContent = `CORE · ${core.length}`;
  if (expLabel) expLabel.textContent = `EXPERIMENTAL · ${exp.length}`;

  const renderRow = (h) => {
    const isSelected = h.id === state.selectedHarnessId;
    const ctxText = h.status === 'offline' ? 'No data' : `${h.ctxUsed}k / ${h.ctxMax}k`;
    return `
      <button
        type="button"
        class="harness-row status-${h.status} ${isSelected ? 'is-selected' : ''}"
        data-harness-id="${escapeHtml(h.id)}"
        role="option"
        aria-selected="${isSelected}"
      >
        <span class="harness-avatar" style="border-color:${escapeHtml(h.color)}" aria-hidden="true">
          ${escapeHtml(h.name.slice(0, 2).toUpperCase())}
        </span>
        <span class="harness-meta">
          <span class="harness-row-top">
            <span class="harness-name">${escapeHtml(h.name)}</span>
            <span class="status-pill status-${h.status}">
              ${statusCueSvg(h.status)}
              <span>${statusLabel(h.status)}</span>
            </span>
          </span>
          <span class="harness-row-sub">
            <span class="harness-task">${escapeHtml(h.role)} · ${escapeHtml(h.shortTask)}</span>
            <span class="harness-ctx">${escapeHtml(ctxText)}</span>
          </span>
        </span>
      </button>
    `;
  };

  coreEl.innerHTML = core.length
    ? core.map(renderRow).join('')
    : '<div class="empty-inline">No core harnesses match.</div>';
  expEl.innerHTML = exp.length
    ? exp.map(renderRow).join('')
    : `<div class="empty-inline">No experimental harnesses match.${q ? ' <button type="button" class="link-btn" data-action="clear-harness-search">Clear search</button>' : ''}</div>`;
}

function renderEarthFocusBar() {
  const bar = document.getElementById('earth-focus-bar');
  if (!bar) return;
  const h = getHarness(state.selectedHarnessId);
  const tick = FLIGHT_RECORDER_TICKS[state.flightIndex];
  const collision = COLLISION_ZONES[0];
  const ctxLine = h.status === 'offline' ? 'Offline · 0 tok/min' : `${h.ctxUsed}k / ${h.ctxMax}k ctx · ${h.burnRate}`;

  bar.innerHTML = `
    <div class="focus-bar-main">
      <div class="focus-bar-line1">
        <span class="status-pill status-${h.status}">
          ${statusCueSvg(h.status)}
          <span>${escapeHtml(h.name.toUpperCase())} · ${escapeHtml(h.role.toUpperCase())}</span>
        </span>
        <span class="popover-title">${escapeHtml(h.task)}</span>
      </div>
      <div class="popover-metrics">${escapeHtml(ctxLine)} · ${escapeHtml(h.domain)}</div>
    </div>
    <div class="nav-actions">
      ${
        tick.collisionActive
          ? `<button type="button" class="hud-btn earth-collision-badge" data-action="focus-collision" title="${escapeHtml(collision.detail)}">
              ⚠ Codex + OpenCode in checkout/
            </button>`
          : ''
      }
      <button type="button" class="btn-primary popover-btn" data-action="open-selected-workspace">
        Open workspace
      </button>
    </div>
  `;
}

/* =========================================================
   FLIGHT RECORDER & CORNER TELEMETRY
   ========================================================= */

export function setFlightTick(index, { rotate = true } = {}) {
  const clamped = Math.max(0, Math.min(FLIGHT_RECORDER_TICKS.length - 1, Number(index)));
  state.flightIndex = clamped;
  const tick = FLIGHT_RECORDER_TICKS[clamped];

  const testsVal = document.getElementById('readout-tests-val');
  const testsMeta = document.getElementById('readout-tests-meta');
  const diffVal = document.getElementById('readout-diff-val');
  const diffMeta = document.getElementById('readout-diff-meta');
  const burnVal = document.getElementById('readout-burn-val');
  const burnMeta = document.getElementById('readout-burn-meta');
  const gatesVal = document.getElementById('readout-gates-val');
  const gatesMeta = document.getElementById('readout-gates-meta');
  const gateTrack = document.getElementById('readout-gate-track');
  const arc = document.getElementById('jarvis-progress-arc');

  if (testsVal) testsVal.textContent = `${tick.testsPassed} / ${tick.testsTotal}`;
  if (testsMeta) testsMeta.textContent = tick.testsDelta;
  if (diffVal) diffVal.textContent = `+${tick.diffAdded.toLocaleString()} −${tick.diffRemoved}`;
  if (diffMeta) diffMeta.textContent = `${tick.diffFiles} files · checkout, sync, ui`;
  if (burnVal) burnVal.textContent = tick.burnRate;
  if (burnMeta) burnMeta.textContent = `${tick.budgetSpent} / $12 cap`;
  if (gatesVal) gatesVal.textContent = tick.nextGate;
  if (gatesMeta) gatesMeta.textContent = `${tick.gatesPassed} / 6 passed`;

  if (gateTrack) {
    const pips = gateTrack.querySelectorAll('.gate-pip');
    pips.forEach((pip, i) => {
      pip.classList.toggle('is-passed', i < tick.gatesPassed);
    });
  }

  if (arc) {
    const circumference = 1445.13;
    const filled = Math.round((tick.progressPct / 100) * circumference);
    arc.setAttribute('stroke-dasharray', `${filled} ${Math.round(circumference)}`);
  }

  renderFlightRecorder();
  renderEarthFocusBar();
  const fraction01 = FLIGHT_RECORDER_TICKS.length > 1 ? clamped / (FLIGHT_RECORDER_TICKS.length - 1) : 1;
  earth?.setTimeSlice?.(fraction01, { rotate });
}

function toggleFlightReplay() {
  if (state.flightPlaying) {
    state.flightPlaying = false;
    clearInterval(state.flightTimer);
    state.flightTimer = null;
    renderFlightRecorder();
    return;
  }
  state.flightPlaying = true;
  if (state.flightIndex >= FLIGHT_RECORDER_TICKS.length - 1) {
    state.flightIndex = 0;
    setFlightTick(0);
  }
  state.flightTimer = setInterval(() => {
    if (state.flightIndex >= FLIGHT_RECORDER_TICKS.length - 1) {
      state.flightPlaying = false;
      clearInterval(state.flightTimer);
      state.flightTimer = null;
      renderFlightRecorder();
      return;
    }
    setFlightTick(state.flightIndex + 1);
  }, 1100);
  renderFlightRecorder();
}

function renderFlightRecorder() {
  const el = document.getElementById('flight-recorder');
  if (!el) return;
  const current = FLIGHT_RECORDER_TICKS[state.flightIndex];

  el.innerHTML = `
    <div class="recorder-header">
      <div style="min-width:0">
        <span class="readout-kicker">FLIGHT RECORDER · 60 MIN</span>
        <div class="harness-task">${escapeHtml(current.clock)} · ${escapeHtml(current.event)}</div>
      </div>
      <div class="nav-actions">
        <button type="button" class="hud-btn" data-action="toggle-flight-play" aria-pressed="${state.flightPlaying}">
          ${state.flightPlaying ? 'Pause replay' : 'Replay 60m'}
        </button>
        <span class="sim-chip">SIM</span>
      </div>
    </div>
    <div class="recorder-scrubber-wrap">
      <input
        id="flight-range"
        class="recorder-scrubber"
        type="range"
        min="0"
        max="${FLIGHT_RECORDER_TICKS.length - 1}"
        step="1"
        value="${state.flightIndex}"
        aria-label="Scrub 60-minute flight recorder timeline"
      >
    </div>
    <div class="recorder-rail" role="group" aria-label="Flight recorder snapshots">
      ${FLIGHT_RECORDER_TICKS.map((t, i) => `
        <button
          type="button"
          class="recorder-tick-btn ${i === state.flightIndex ? 'is-active' : ''}"
          data-flight-idx="${i}"
          title="${escapeHtml(t.clock)} — ${escapeHtml(t.event)}"
          aria-pressed="${i === state.flightIndex}"
        >
          <span class="recorder-tick kind-${t.kind}" aria-hidden="true"></span>
          <span>${escapeHtml(t.offsetLabel)}</span>
        </button>
      `).join('')}
    </div>
  `;
}

/* =========================================================
   RIGHT ISLAND: DECISIONS QUEUE
   ========================================================= */

function getOpenDecisionCounts() {
  const open = state.decisions.filter((d) => d.status === 'open');
  return {
    total: open.length,
    blocking: open.filter((d) => d.priority === 'blocking').length,
    waiting: open.filter((d) => d.priority === 'waiting').length,
    fyi: open.filter((d) => d.priority === 'fyi').length,
  };
}

function syncDecisionBadges() {
  const counts = getOpenDecisionCounts();
  const navBadge = document.getElementById('nav-decisions-count');
  const ring = document.getElementById('decisions-ring');
  const summary = document.getElementById('decisions-summary');
  const pills = document.getElementById('decision-filter-pills');

  if (navBadge) navBadge.textContent = String(counts.total);
  if (ring) ring.textContent = String(counts.total);
  if (summary) summary.textContent = `${counts.blocking} blocking · ${counts.waiting} waiting · ${counts.fyi} FYI`;

  if (pills) {
    const labelMap = {
      all: `All ${counts.total}`,
      blocking: `Blocking ${counts.blocking}`,
      waiting: `Waiting ${counts.waiting}`,
      fyi: `FYI ${counts.fyi}`,
    };
    pills.querySelectorAll('[data-decision-filter]').forEach((btn) => {
      const key = btn.dataset.decisionFilter;
      btn.textContent = labelMap[key] || btn.textContent;
      const active = state.decisionFilter === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }
}

function renderDecisionsIsland() {
  syncDecisionBadges();
  const list = document.getElementById('decision-list');
  if (!list) return;

  const filtered = state.decisions.filter((d) => {
    if (state.decisionFilter === 'all') return true;
    return d.priority === state.decisionFilter;
  });

  if (!filtered.length) {
    list.innerHTML = '<div class="empty-inline">No decisions match this filter.</div>';
    return;
  }

  list.innerHTML = filtered
    .map((d) => {
      const isResolved = d.status !== 'open';
      const statusText = d.status === 'approved' ? 'Approved (simulated)' : d.status === 'changes' ? 'Changes requested' : '';
      return `
        <article class="decision-card severity-${d.priority} ${isResolved ? 'is-resolved' : ''}" data-decision-id="${escapeHtml(d.id)}">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="decision-badge">${escapeHtml(d.badge)}</span>
            <span class="harness-ctx">${escapeHtml(d.source)}</span>
            <span class="harness-ctx" style="margin-left:auto">${escapeHtml(d.age)}</span>
          </div>
          <h3 class="harness-name" style="margin:4px 0;">${escapeHtml(d.title)}</h3>
          <p class="decision-facts" style="margin:4px 0;">${escapeHtml(d.summary)}</p>
          <div class="decision-facts" style="display:grid;gap:2px;margin:8px 0;">
            <div><strong>Scope:</strong> ${escapeHtml(d.scope)}</div>
            <div><strong>Blocks:</strong> ${escapeHtml(d.blocks)}</div>
            <div><strong>Verifier:</strong> ${escapeHtml(d.verifier)}</div>
          </div>
          <div class="decision-actions">
            ${
              isResolved
                ? `<span class="harness-ctx">${escapeHtml(statusText)}</span>
                   <button type="button" class="btn-ghost" data-action="reset-decision" data-decision-id="${escapeHtml(d.id)}">Undo</button>`
                : `<button type="button" class="btn-primary" data-action="approve-decision" data-decision-id="${escapeHtml(d.id)}">${d.priority === 'fyi' ? 'Acknowledge' : 'Approve'}</button>
                   <button type="button" class="btn-ghost" data-action="inspect-decision" data-decision-id="${escapeHtml(d.id)}">Review scope</button>`
            }
          </div>
        </article>
      `;
    })
    .join('');
}

function mutateDecision(id, newStatus) {
  const dec = state.decisions.find((d) => d.id === id);
  if (!dec) return;
  dec.status = newStatus;
  renderDecisionsIsland();
  if (state.activeTab === 'decisions') renderDecisionsView();

  if (newStatus === 'approved') {
    showToast(`Simulated approval recorded: ${dec.title} (no live dispatch)`);
  } else if (newStatus === 'changes') {
    showToast(`Changes requested on ${dec.title} · worker remains gated`);
  } else {
    showToast(`Restored ${dec.title} to open queue`);
  }
}

export function selectDecision(id) {
  state.selectedDecisionId = id;
  switchTab('decisions');
}

/* =========================================================
   PIPELINES ORCHESTRATION DECK (oerZo)
   ========================================================= */

function syncDraftFromActivePlan() {
  const plan = getActivePlan();
  state.designerDraft = {
    name: plan.name,
    taskTitle: plan.taskTitle,
    goal: plan.goal,
    budget: plan.budget,
    timeBox: plan.timeBox,
    retries: plan.retries,
    phases: cloneData(plan.phases),
    acceptanceCriteria: [...plan.acceptanceCriteria],
  };
}

function renderPipelineRootTabs() {
  const el = document.getElementById('pipeline-root-tabs');
  if (!el) return;

  el.innerHTML = `
    ${state.pipelines
      .map((p) => {
        const active = !state.isDraftNewPlan && p.id === state.activePlanId;
        return `
          <button
            type="button"
            class="root-tab status-${p.statusTone} ${active ? 'is-active' : ''}"
            role="tab"
            aria-selected="${active}"
            data-plan-id="${escapeHtml(p.id)}"
          >
            <span class="root-tab-title">${escapeHtml(p.name)}</span>
            <span class="root-tab-meta">${escapeHtml(p.summary)} · <strong class="tone-${p.statusTone}">${escapeHtml(p.statusLabel)}</strong></span>
          </button>
        `;
      })
      .join('')}
    <button
      type="button"
      class="root-tab is-new ${state.isDraftNewPlan ? 'is-active' : ''}"
      data-action="new-root-plan"
    >
      + New root
    </button>
  `;
}

function renderPipelineCanvas() {
  const el = document.getElementById('pipeline-canvas');
  if (!el) return;
  const plan = getActivePlan();

  document.querySelectorAll('#pipeline-mode-switch [data-pipeline-mode]').forEach((btn) => {
    const active = btn.dataset.pipelineMode === state.pipelineMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if (state.pipelineMode === 'timeline') {
    el.innerHTML = `
      <div class="pipeline-root-banner">
        <div>
          <span class="banner-kicker">TIMELINE · ${escapeHtml(plan.rootHarness.toUpperCase())}</span>
          <h3>${escapeHtml(plan.name)} · Phase execution &amp; verifier locks</h3>
        </div>
        <span class="sim-chip">${escapeHtml(plan.progressPct)}% complete</span>
      </div>
      <div class="timeline-lanes">
        ${plan.phases
          .map(
            (ph, idx) => `
          <div class="timeline-lane">
            <div class="timeline-lane-head">
              <strong>${escapeHtml(ph.code)}</strong>
              <span>Architect: ${escapeHtml(ph.architect)}</span>
            </div>
            <div class="timeline-track">
              <div class="timeline-bar" style="margin-left: ${idx * 18}%; width: ${Math.max(28, 48 - idx * 6)}%;">
                <span>${escapeHtml(ph.title)} · ${ph.workers.length} worker(s) · ${ph.workers.length} verifier(s)</span>
              </div>
            </div>
            <div class="timeline-workers">
              ${ph.workers
                .map(
                  (w) => `
                <button type="button" class="timeline-chip status-${w.tone}" data-action="focus-harness" data-harness-id="${escapeHtml(w.harness.toLowerCase())}">
                  <span>${escapeHtml(w.harness)} (${escapeHtml(w.task)})</span>
                  <span class="verifier-tag">${escapeHtml(w.verifierId)}: ${escapeHtml(w.verifierName)}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
    return;
  }

  if (state.pipelineMode === 'history') {
    el.innerHTML = `
      <div class="pipeline-root-banner">
        <div>
          <span class="banner-kicker">RUN HISTORY · SIMULATED</span>
          <h3>Recent verified handoffs across root plans</h3>
        </div>
        <span class="sim-chip">${PIPELINE_RUN_HISTORY.length} runs</span>
      </div>
      <div class="table-wrap">
        <table class="hud-table">
          <thead>
            <tr>
              <th>Run</th>
              <th>Plan</th>
              <th>Phase</th>
              <th>Worker</th>
              <th>Verifier</th>
              <th>Outcome</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            ${PIPELINE_RUN_HISTORY.map(
              (r) => `
              <tr>
                <td class="mono">${escapeHtml(r.id)}</td>
                <td>${escapeHtml(r.plan)}</td>
                <td>${escapeHtml(r.phase)}</td>
                <td>${escapeHtml(r.owner)}</td>
                <td>${escapeHtml(r.verifier)}</td>
                <td>${escapeHtml(r.outcome)}</td>
                <td class="mono">${escapeHtml(r.duration)}</td>
              </tr>
            `
            ).join('')}
          </tbody>
        </table>
      </div>
    `;
    return;
  }

  // Default: Hierarchy
  const totalWorkers = plan.phases.reduce((sum, ph) => sum + ph.workers.length, 0);
  el.innerHTML = `
    <div class="hierarchy-tree">
      <div class="tier-root ${plan.phases.length > 0 ? 'has-phases' : ''}">
        <div class="node-card role-root" style="flex:1;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <div class="readout-kicker">ROOT · PLAN OWNER · ${escapeHtml(plan.rootHarness.toUpperCase())}</div>
            <h3 style="margin:4px 0;">${escapeHtml(plan.name)} · ${plan.phases.length} phases · ${totalWorkers} workers</h3>
            <div class="harness-task">${escapeHtml(plan.taskTitle)}</div>
          </div>
          <div class="nav-actions">
            <span class="sim-chip">${escapeHtml(plan.statusLabel)}</span>
            <button type="button" class="btn-ghost" data-action="focus-harness" data-harness-id="${escapeHtml(plan.rootHarness.toLowerCase())}">
              Focus ${escapeHtml(plan.rootHarness)}
            </button>
          </div>
        </div>
      </div>

      <div class="tier-phases ${plan.phases.length > 1 ? 'has-multi' : ''}">
        ${plan.phases
          .map(
            (ph) => `
          <section class="phase-column node-card role-architect" aria-label="${escapeHtml(ph.code)}">
            <div class="island-header" style="margin-bottom:8px;">
              <span class="readout-kicker">${escapeHtml(ph.code)}</span>
              <span class="sim-chip">ARCHITECT · ${escapeHtml(ph.architect)}</span>
            </div>
            <p class="harness-task" style="margin:0 0 8px;">${escapeHtml(ph.subtitle)}</p>

            <div class="harness-list">
              ${ph.workers
                .map(
                  (w) => `
                <div class="worker-pair">
                  <button
                    type="button"
                    class="node-card role-worker"
                    style="flex:1;text-align:left;"
                    data-action="focus-harness"
                    data-harness-id="${escapeHtml(w.harness.toLowerCase())}"
                    title="Click to focus ${escapeHtml(w.harness)} on Mission Earth"
                  >
                    <div class="readout-kicker">${escapeHtml(w.role)}</div>
                    <div class="harness-name">${escapeHtml(w.task)}</div>
                    <div class="harness-ctx">${escapeHtml(w.harness)}</div>
                  </button>
                  <span class="pair-connector" aria-hidden="true">→</span>
                  <div class="node-card role-verifier tone-${escapeHtml(w.tone)}">
                    <div class="readout-kicker">${escapeHtml(w.verifierId)}</div>
                    <div class="harness-name">${escapeHtml(w.verifierName)}</div>
                    <div class="verifier-status-badge tone-${escapeHtml(w.tone)}">
                      <span class="verifier-dot" aria-hidden="true"></span>
                      <span>${escapeHtml(w.verifierState)}</span>
                    </div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </section>
        `
          )
          .join('')}
      </div>
    </div>

    <div class="earth-legend-strip" style="margin-top:16px;">
      <span>1 Root · ${escapeHtml(plan.rootHarness)}</span>
      <span>1 Architect per plan phase</span>
      <span>1–3 workers per architect</span>
      <span>1 verifier behind every worker</span>
    </div>
  `;
}

function renderTaskDesigner() {
  const el = document.getElementById('task-designer');
  if (!el) return;
  if (!state.designerDraft) syncDraftFromActivePlan();
  const d = state.designerDraft;
  const totalWorkers = d.phases.reduce((sum, ph) => sum + ph.workers.length, 0);

  el.innerHTML = `
    <div class="island-header">
      <span class="readout-kicker">DESIGN A TASK</span>
      <span class="sim-chip">${state.isDraftNewPlan ? 'NEW ROOT DRAFT' : 'EDITING PLAN'}</span>
    </div>

    <label class="field-group">
      <span class="readout-kicker">Task</span>
      <input id="designer-task-input" type="text" value="${escapeHtml(d.taskTitle)}">
    </label>

    <label class="field-group">
      <span class="readout-kicker">Goal</span>
      <textarea id="designer-goal-input" rows="2">${escapeHtml(d.goal)}</textarea>
    </label>

    <div class="field-group">
      <div class="island-header">
        <span class="readout-kicker">Phases · each gets an architect</span>
        <strong>${d.phases.length}</strong>
      </div>
      <div class="phase-chip-list">
        ${d.phases
          .map(
            (ph, idx) => `
          <div class="node-card designer-phase-row">
            <div class="designer-phase-info">
              <strong>${escapeHtml(ph.title)}</strong>
              <span class="harness-ctx"> · ${escapeHtml(ph.workers.map((w) => w.role.toLowerCase()).join(' · '))}</span>
            </div>
            <div class="designer-phase-actions">
              <span class="harness-ctx">${ph.workers.length}/3 · ${ph.workers.length} V</span>
              ${
                d.phases.length > 1
                  ? `<button type="button" class="btn-ghost designer-phase-remove" data-action="remove-phase" data-phase-idx="${idx}" aria-label="Remove phase ${escapeHtml(ph.title)}">×</button>`
                  : ''
              }
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <button type="button" class="btn-ghost" data-action="add-phase">
        + Add phase · adds an architect
      </button>
    </div>

    <div class="field-group">
      <span class="readout-kicker">Acceptance criteria · verifiers check these</span>
      <ul class="criteria-list" style="margin:0;padding-left:18px;">
        ${d.acceptanceCriteria.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
      </ul>
      <div class="criterion-add-row">
        <input id="designer-new-criterion" type="text" placeholder="Add acceptance check...">
        <button type="button" class="btn-ghost" data-action="add-criterion">Add</button>
      </div>
    </div>

    <div class="budget-grid field-group">
      <div class="node-card"><span class="readout-kicker">Budget</span><div><strong>${escapeHtml(d.budget)}</strong></div></div>
      <div class="node-card"><span class="readout-kicker">Time box</span><div><strong>${escapeHtml(d.timeBox)}</strong></div></div>
      <div class="node-card"><span class="readout-kicker">Retries</span><div><strong>${escapeHtml(d.retries)}</strong></div></div>
    </div>

    <div class="designer-summary harness-ctx">
      1 root · ${d.phases.length} architects · ${totalWorkers} workers · ${totalWorkers} verifiers · ${escapeHtml(getActivePlan().estCost)}
    </div>

    <div class="decision-actions">
      <button type="button" class="btn-primary" data-action="dispatch-plan">Dispatch (simulated)</button>
      <button type="button" class="btn-ghost" data-action="save-plan">Save</button>
    </div>
  `;
}

function renderPipelineAnalytics() {
  const el = document.getElementById('pipeline-analytics');
  if (!el) return;
  const a = PIPELINE_ANALYTICS;

  el.innerHTML = `
    <article class="analytics-card">
      <div class="readout-kicker">VERIFIED HANDOFFS · LAST 12H</div>
      <div class="metric-big">${a.handoffs.total}</div>
      <div class="harness-ctx" style="color:var(--working)">${escapeHtml(a.handoffs.delta)}</div>
      <div class="mini-bars" style="margin:12px 0;justify-content:space-between;" aria-label="Handoffs over 12 hours">
        ${a.handoffs.series
          .map(
            (s) => `
          <div style="display:grid;justify-items:center;gap:4px;" title="${s.time}: ${s.accepted} accepted, ${s.rejected} rejected">
            <div style="display:grid;gap:2px;align-content:end;height:56px;">
              <span style="width:12px;height:${s.rejected * 5}px;background:var(--idle);display:block;"></span>
              <span style="width:12px;height:${s.accepted * 5}px;background:var(--working);display:block;"></span>
            </div>
            <span class="harness-ctx">${escapeHtml(s.time)}</span>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="harness-ctx">accepted · rejected → revise</div>
    </article>

    <article class="analytics-card">
      <div class="readout-kicker">FIRST-PASS VERIFIER ACCEPT</div>
      <div class="metric-big">${escapeHtml(a.firstPass.rate)}</div>
      <div class="harness-ctx">${escapeHtml(a.firstPass.caption)}</div>
      <div style="display:grid;gap:6px;margin:12px 0;">
        ${a.firstPass.tiers
          .map(
            (t) => `
          <div class="bar-row">
            <span>${escapeHtml(t.label)}</span>
            <strong class="harness-ctx">${t.pct}%</strong>
          </div>
        `
          )
          .join('')}
      </div>
      <p class="harness-ctx">${escapeHtml(a.firstPass.callout)}</p>
    </article>

    <article class="analytics-card">
      <div class="readout-kicker">TOKENS BY TIER · RELEASE 0.9</div>
      <div class="metric-big">${escapeHtml(a.tokensByTier.total)}</div>
      <div class="harness-ctx">${escapeHtml(a.tokensByTier.costSummary)} (${escapeHtml(a.tokensByTier.budgetPct)} of budget)</div>
      <div style="display:grid;gap:6px;margin:12px 0;">
        ${a.tokensByTier.tiers
          .map(
            (t) => `
          <div class="bar-row">
            <span>${escapeHtml(t.label)}</span>
            <strong class="harness-ctx">${escapeHtml(t.tokens)} (${t.pct}%)</strong>
          </div>
        `
          )
          .join('')}
      </div>
    </article>

    <article class="analytics-card">
      <div class="island-header">
        <div>
          <div class="readout-kicker">${escapeHtml(a.verifierReport.title)}</div>
          <div class="harness-ctx">${escapeHtml(a.verifierReport.subtitle)}</div>
        </div>
        <span class="decision-badge" style="color:var(--offline);">${escapeHtml(a.verifierReport.verdict)}</span>
      </div>
      <div class="filter-pills" style="margin:8px 0;">
        ${a.verifierReport.checks
          .map((c) => `<span class="sim-chip">${escapeHtml(c.label)} · ${escapeHtml(c.value)}</span>`)
          .join('')}
      </div>
      <div class="gate-findings-list">
        ${a.verifierReport.findings
          .map(
            (f) => `
          <div class="finding-row">
            <span class="sev-${f.severity.toLowerCase()}">${escapeHtml(f.severity)}</span>
            <span class="harness-ctx">${escapeHtml(f.loc)}</span>
            <span>${escapeHtml(f.msg)}</span>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="harness-ctx" style="margin-top:8px;">${escapeHtml(a.verifierReport.footer)}</div>
      <div class="harness-ctx">${escapeHtml(a.verifierReport.verifiedLine)}</div>
    </article>
  `;
}

/* =========================================================
   TAB 2: HARNESS DETAIL WORKSPACE (wbeS9)
   ========================================================= */

function renderHarnessesView() {
  const container = document.getElementById('view-harnesses');
  if (!container) return;
  const h = getHarness(state.selectedHarnessId);
  const d = h.detail;
  const rangeData = d.ranges[state.harnessDetailRange];
  const knownOutcomes = rangeData.total - rangeData.unknown;
  const failurePct = knownOutcomes ? ((rangeData.failed / knownOutcomes) * 100).toFixed(1) : '0.0';

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'activity', label: 'Activity' },
    { id: 'performance', label: 'Performance' },
    { id: 'usage', label: 'Usage & cost' },
    { id: 'quality', label: 'Quality' },
    { id: 'runlog', label: 'Run log' },
  ];

  let bodyHtml = '';
  if (state.harnessDetailTab === 'overview') {
    const maxBlock = Math.max(1, ...rangeData.blocks);
    bodyHtml = `
      <div class="detail-body harnesses-full-grid">
        <article class="harness-detail-panel">
          <h3>Outcomes and current work</h3>
          <p class="harness-task">Outcome of ${rangeData.total} runs in ${escapeHtml(rangeData.label.toLowerCase())}. Unknown outcomes are shown separately.</p>
          <div class="filter-pills" style="margin:12px 0;">
            <span class="sim-chip" style="color:var(--working)">Completed ${rangeData.completed}</span>
            <span class="sim-chip" style="color:var(--offline)">Failed ${rangeData.failed}</span>
            <span class="sim-chip">Cancelled ${rangeData.cancelled}</span>
            <span class="sim-chip">In progress ${rangeData.inProgress}</span>
            <span class="sim-chip">Unknown ${rangeData.unknown}</span>
          </div>
          <p class="harness-ctx">Run failure rate: ${rangeData.failed} failed of ${knownOutcomes} runs with a known outcome (${failurePct}%). Cancelled runs are counted as known and not as failures.</p>
          <div class="readout-kicker" style="margin:16px 0 8px;">CURRENT WORK</div>
          <div class="harness-list">
            ${d.currentWork
              .map(
                (w) => `
              <div class="node-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <strong>${escapeHtml(w.title)}</strong>
                  <div class="harness-ctx">${escapeHtml(w.meta)}</div>
                </div>
                <span class="sim-chip">${escapeHtml(w.state)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </article>

        <article class="harness-detail-panel">
          <h3>Activity over time</h3>
          <p class="harness-task">Runs started in each block, ${escapeHtml(rangeData.label.toLowerCase())}. Gaps mean no runs started, not that the harness was unavailable.</p>
          <div class="mini-bars" style="height:88px;margin:12px 0;justify-content:space-between;align-items:end;">
            ${rangeData.blocks
              .map(
                (val, idx) => `
              <div title="Block ${idx + 1}: ${val} runs" style="flex:1;height:${Math.max(12, Math.round((val / maxBlock) * 100))}%;background:var(--cyan);opacity:0.75;border-radius:3px;"></div>
            `
              )
              .join('')}
          </div>
          <div class="bar-row harness-ctx"><span>${escapeHtml(rangeData.label)}</span><span>Now</span></div>

          <div class="readout-kicker" style="margin:16px 0 8px;">RECENT RUNS</div>
          <div class="history-table">
            <table class="telemetry-table" style="border-collapse:collapse;">
              <thead><tr style="text-align:left;border-bottom:1px solid var(--line-dim);"><th>Run</th><th>Task</th><th>Outcome</th><th>Time</th></tr></thead>
              <tbody>
                ${d.recentRuns
                  .map(
                    (r) => `
                  <tr style="border-bottom:1px solid var(--line-dim);">
                    <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(r.id)}</td>
                    <td style="padding:8px 4px;">${escapeHtml(r.task)}</td>
                    <td style="padding:8px 4px;">${escapeHtml(r.outcome)}</td>
                    <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(r.time)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    `;
  } else if (state.harnessDetailTab === 'activity') {
    bodyHtml = `
      <div class="detail-body harnesses-full-grid">
        <article class="harness-detail-panel">
          <h3>Selected run · ${escapeHtml(d.selectedRun.id)}</h3>
          <p class="harness-task">Started ${escapeHtml(d.selectedRun.startedAt)} · Elapsed ${escapeHtml(d.selectedRun.elapsed)} · last event ${escapeHtml(d.selectedRun.lastEvent)}.</p>
          <div class="filter-pills" style="margin:12px 0;">
            ${d.selectedRun.stages
              .map(
                (s) => `
              <span class="node-card" style="${s.status === 'active' ? 'border-color:var(--cyan);' : ''}">
                <span class="readout-kicker">${escapeHtml(s.status)}</span>
                <div>${escapeHtml(s.name)}</div>
              </span>
            `
              )
              .join('')}
          </div>
          <p class="harness-ctx">Concurrent active runs now: ${d.concurrent.now}. Peak (last 24 h): ${d.concurrent.peak}.</p>
        </article>

        <article class="harness-detail-panel">
          <h3>Tools and links</h3>
          <p class="harness-task">Tool calls by category, recorded for ${escapeHtml(d.toolsAndLinks.coverage)}.</p>
          <div style="display:grid;gap:8px;margin:12px 0;">
            ${d.toolsAndLinks.categories
              .map(
                (c) => `
              <div class="bar-row">
                <span>${escapeHtml(c.label)}</span>
                <strong class="harness-ctx">${c.count}</strong>
              </div>
            `
              )
              .join('')}
          </div>
          <p class="harness-ctx">Parent run: ${escapeHtml(d.toolsAndLinks.parentRun)} · Child runs: ${escapeHtml(d.toolsAndLinks.childRuns)}</p>
        </article>
      </div>
    `;
  } else if (state.harnessDetailTab === 'performance') {
    bodyHtml = `
      <div class="detail-body harnesses-full-grid">
        <article class="harness-detail-panel">
          <h3>Duration by comparable task type</h3>
          <p class="harness-task">Median and p90 only within the same task type. Sample count always shown.</p>
          <table class="telemetry-table" style="border-collapse:collapse;">
            <thead><tr style="text-align:left;border-bottom:1px solid var(--line-dim);"><th>Task type</th><th>Median</th><th>p90</th><th>Runs</th></tr></thead>
            <tbody>
              ${d.performance.comparableTypes
                .map(
                  (row) => `
                <tr style="border-bottom:1px solid var(--line-dim);">
                  <td style="padding:8px 4px;">${escapeHtml(row.type)}</td>
                  <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(row.median)}</td>
                  <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(row.p90)}</td>
                  <td class="harness-ctx" style="padding:8px 4px;">${row.runs}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
          <div class="readout-kicker" style="margin:16px 0 8px;">QUEUED, ACTIVE AND WAITING (%)</div>
          <div style="display:grid;gap:8px;">
            ${d.performance.stateBreakdown
              .map(
                (st) => `
              <div class="bar-row">
                <span>${escapeHtml(st.type)}</span>
                <span class="harness-ctx">Q ${st.queued}% · A ${st.active}% · W ${st.waiting}%</span>
              </div>
            `
              )
              .join('')}
          </div>
        </article>

        <article class="harness-detail-panel">
          <h3>Duration distribution &amp; slowest recent runs</h3>
          <p class="harness-task">Typical duration ${escapeHtml(rangeData.median)} median, ${escapeHtml(rangeData.p90)} p90 (n = ${rangeData.coverageRuns}).</p>
          <div style="display:grid;gap:8px;margin:12px 0;">
            ${d.performance.buckets
              .map(
                (b) => `
              <div class="bar-row">
                <span>${escapeHtml(b.label)}</span>
                <strong class="harness-ctx">${b.count}</strong>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="readout-kicker" style="margin:16px 0 8px;">SLOWEST RECENT RUNS</div>
          <table class="telemetry-table" style="border-collapse:collapse;">
            <thead><tr style="text-align:left;border-bottom:1px solid var(--line-dim);"><th>Run</th><th>Task</th><th>Duration</th><th>Retries</th></tr></thead>
            <tbody>
              ${d.performance.slowestRuns
                .map(
                  (r) => `
                <tr style="border-bottom:1px solid var(--line-dim);">
                  <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(r.id)}</td>
                  <td style="padding:8px 4px;">${escapeHtml(r.task)}</td>
                  <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(r.duration)}</td>
                  <td class="harness-ctx" style="padding:8px 4px;">${r.retries}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </article>
      </div>
    `;
  } else if (state.harnessDetailTab === 'usage') {
    bodyHtml = `
      <div class="detail-body harnesses-full-grid">
        <article class="harness-detail-panel">
          <h3>Input and output tokens (${escapeHtml(rangeData.label)})</h3>
          <p class="harness-task">Runs without reported usage are excluded, not counted as zero.</p>
          <div class="detail-stats-grid" style="margin:12px 0;">
            <div class="node-card"><span class="readout-kicker">Input tokens</span><div class="metric-big">${rangeData.tokensInK}k</div></div>
            <div class="node-card"><span class="readout-kicker">Output tokens</span><div class="metric-big">${rangeData.tokensOutK}k</div></div>
          </div>
          <p class="harness-ctx">${escapeHtml(d.technical.coverageNote)}. Failed-run and retry usage is attributed for 4 of 6 retried runs.</p>
        </article>

        <article class="harness-detail-panel">
          <h3>Model attribution &amp; billing status</h3>
          <p class="harness-task">Actual provider and model were not observed in this data, so tokens cannot be attributed to a live billing meter.</p>
          <div class="detail-stats-grid" style="margin-top:12px;">
            <div class="node-card"><span class="readout-kicker">Configured route (sim)</span><div>${escapeHtml(h.route)}</div></div>
            <div class="node-card"><span class="readout-kicker">Actual provider &amp; model</span><div>${escapeHtml(d.actualModelObserved)}</div></div>
            <div class="node-card"><span class="readout-kicker">Actual charges</span><div>Unavailable (no billing source)</div></div>
            <div class="node-card"><span class="readout-kicker">Subscription</span><div>${escapeHtml(d.usageBilling)} · marginal unknown</div></div>
          </div>
        </article>
      </div>
    `;
  } else if (state.harnessDetailTab === 'quality') {
    bodyHtml = `
      <div class="detail-body harnesses-full-grid">
        <article class="harness-detail-panel">
          <h3>Four separate answers</h3>
          <p class="harness-task">Kept apart on purpose. There is no blended quality score.</p>
          <div class="detail-stats-grid" style="margin:12px 0;">
            <div class="node-card"><span class="readout-kicker">Run completed</span><div class="metric-big">${escapeHtml(d.quality.runCompleted)}</div></div>
            <div class="node-card"><span class="readout-kicker">Auto test passed</span><div class="metric-big">${escapeHtml(d.quality.autoTestsPassed)}</div></div>
            <div class="node-card"><span class="readout-kicker">Reviewer accepted</span><div class="metric-big">${escapeHtml(d.quality.reviewerAccepted)}</div></div>
            <div class="node-card"><span class="readout-kicker">Human accepted</span><div class="metric-big">${escapeHtml(d.quality.humanAccepted)}</div></div>
          </div>
          <p class="harness-ctx">${escapeHtml(d.quality.evidenceCoverage)} · First-pass rate: ${escapeHtml(d.quality.firstPassRate)}</p>
        </article>

        <article class="harness-detail-panel">
          <h3>Named checks and evidence</h3>
          <table class="telemetry-table" style="border-collapse:collapse;">
            <thead><tr style="text-align:left;border-bottom:1px solid var(--line-dim);"><th>Check</th><th>Criteria</th><th>Evaluated</th><th>Latest outcome</th></tr></thead>
            <tbody>
              ${d.quality.namedChecks
                .map(
                  (c) => `
                <tr style="border-bottom:1px solid var(--line-dim);">
                  <td style="padding:8px 4px;">${escapeHtml(c.check)}</td>
                  <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(c.version)}</td>
                  <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(c.evaluated)}</td>
                  <td style="padding:8px 4px;">${escapeHtml(c.outcome)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </article>
      </div>
    `;
  } else {
    const q = state.runLogQuery.trim().toLowerCase();
    const events = d.events.filter(
      (ev) => !q || ev.type.toLowerCase().includes(q) || ev.result.toLowerCase().includes(q) || ev.state.toLowerCase().includes(q)
    );
    bodyHtml = `
      <div class="detail-body">
        <article class="harness-detail-panel">
          <div class="island-header" style="margin-bottom:12px;">
            <div>
              <h3>Events</h3>
              <p class="harness-task">Searchable and filterable. Showing ${events.length} of ${d.eventsTotalCount} simulated events.</p>
            </div>
            <input id="runlog-search" style="max-width:280px;" type="search" placeholder="Search events" value="${escapeHtml(state.runLogQuery)}" aria-label="Search run log events">
          </div>
          <div class="history-table">
            <table class="telemetry-table" style="border-collapse:collapse;">
              <thead><tr style="text-align:left;border-bottom:1px solid var(--line-dim);"><th>Time</th><th>Elapsed</th><th>Event</th><th>State</th><th>Result</th><th>Link</th></tr></thead>
              <tbody>
                ${
                  events.length
                    ? events
                        .map(
                          (ev, i) => `
                      <tr style="border-bottom:1px solid var(--line-dim);${i === state.runLogSelectedIdx ? 'background:var(--raised);' : ''}">
                        <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(ev.time)}</td>
                        <td class="harness-ctx" style="padding:8px 4px;">${escapeHtml(ev.elapsed)}</td>
                        <td style="padding:8px 4px;">${escapeHtml(ev.type)}</td>
                        <td style="padding:8px 4px;">${escapeHtml(ev.state)}</td>
                        <td style="padding:8px 4px;">${escapeHtml(ev.result)}</td>
                        <td style="padding:8px 4px;"><button type="button" class="btn-ghost" data-action="toast-trace" data-trace-label="${escapeHtml(ev.link)} · ${escapeHtml(ev.time)}">${escapeHtml(ev.link)} →</button></td>
                      </tr>
                    `
                        )
                        .join('')
                    : '<tr><td colspan="6" style="padding:12px;">No events match your filter.</td></tr>'
                }
              </tbody>
            </table>
          </div>
        </article>
      </div>
    `;
  }

  container.innerHTML = `
    <div style="padding:16px;display:grid;gap:16px;">
      <div class="island-header" style="flex-wrap:wrap;">
        <div class="nav-actions" style="flex-wrap:wrap;">
          <button type="button" class="btn-ghost" data-action="back-to-engine">← Back to Engine</button>
          <span>Engine › Harnesses › <strong>${escapeHtml(h.name)}</strong></span>
          <span class="sim-pill"><span class="sim-dot" aria-hidden="true"></span>Simulated data · not live telemetry</span>
        </div>

        <div class="segmented-switch" role="group" aria-label="Time range">
          ${['24h', '7d', '30d']
            .map(
              (r) => `
            <button type="button" class="seg-btn ${state.harnessDetailRange === r ? 'is-active' : ''}" data-harness-range="${r}" aria-pressed="${state.harnessDetailRange === r}">
              ${r === '24h' ? '24 h' : r === '7d' ? '7 d' : '30 d'}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="root-tabs" role="tablist" aria-label="Switch harness">
        ${HARNESSES.map(
          (item) => `
          <button type="button" class="root-tab ${item.id === h.id ? 'is-active' : ''}" style="flex-direction:row;align-items:center;gap:6px;" data-action="select-harness-detail" data-harness-id="${escapeHtml(item.id)}">
            <span class="status-pill status-${item.status}">
              ${statusCueSvg(item.status)}
              <span>${escapeHtml(item.name)}</span>
            </span>
          </button>
        `
        ).join('')}
      </div>

      <section class="harness-detail-panel">
        <div class="detail-hero" style="flex-wrap:wrap;">
          <div class="nav-actions">
            <span class="harness-avatar" style="width:44px;height:44px;border-color:${escapeHtml(h.color)}" aria-hidden="true">${escapeHtml(h.name.slice(0, 2).toUpperCase())}</span>
            <div>
              <h2 style="margin:0;">${escapeHtml(h.name)} <span class="sim-chip">Simulated</span></h2>
              <p class="harness-task" style="margin:2px 0 0;">${escapeHtml(h.role)} · ${escapeHtml(h.domain)}</p>
            </div>
          </div>
          <span class="sim-chip status-pill status-${h.status}">
            ${statusCueSvg(h.status)}
            <span>${statusLabel(h.status)} · ${escapeHtml(d.connectionText)}</span>
          </span>
        </div>

        <div class="detail-stats-grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));margin:16px 0;">
          <div class="node-card"><span class="readout-kicker">Actual provider &amp; model</span><div>${escapeHtml(d.actualModelObserved)}</div></div>
          <div class="node-card"><span class="readout-kicker">Configured route (sim)</span><div>${escapeHtml(h.route)}</div></div>
          <div class="node-card"><span class="readout-kicker">Runs now</span><div>${h.runsActive} active · ${h.runsQueued} queued</div></div>
          <div class="node-card"><span class="readout-kicker">Current task &amp; stage</span><div>${escapeHtml(h.task)}</div></div>
          <div class="node-card"><span class="readout-kicker">Recent blocker or error</span><div>${escapeHtml(d.recentBlocker)}</div></div>
          <div class="node-card"><span class="readout-kicker">Time range</span><div>${escapeHtml(rangeData.label)}</div></div>
        </div>

        <div class="detail-stats-grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));">
          <div class="node-card"><span class="readout-kicker">Completed</span><div class="metric-big">${rangeData.completed} runs</div><div class="harness-ctx">of ${rangeData.total} with known outcome</div></div>
          <div class="node-card"><span class="readout-kicker">Failed</span><div class="metric-big">${rangeData.failed} runs</div><div class="harness-ctx">${rangeData.failed} of ${rangeData.total} · ${failurePct}%</div></div>
          <div class="node-card"><span class="readout-kicker">Typical duration</span><div class="metric-big">${escapeHtml(rangeData.median)}</div><div class="harness-ctx">n = ${rangeData.coverageRuns} completed runs</div></div>
          <div class="node-card"><span class="readout-kicker">Usage and cost</span><div class="metric-big" style="font-size:18px;">${escapeHtml(d.usageBilling)}</div><div class="harness-ctx">${escapeHtml(d.usageBillingNote)}</div></div>
        </div>
      </section>

      <div class="detail-tabs" role="tablist" aria-label="Harness detail sections">
        ${tabs
          .map(
            (t) => `
          <button type="button" class="seg-btn ${state.harnessDetailTab === t.id ? 'is-active' : ''}" role="tab" aria-selected="${state.harnessDetailTab === t.id}" data-harness-tab="${t.id}">
            ${escapeHtml(t.label)}
          </button>
        `
          )
          .join('')}
      </div>

      ${bodyHtml}

      <details class="harness-detail-panel">
        <summary style="cursor:pointer;">Technical details · version, route vs actual, capabilities, telemetry source &amp; coverage</summary>
        <div class="detail-stats-grid" style="margin-top:12px;">
          <div class="node-card"><span class="readout-kicker">Version</span><div class="harness-ctx">${escapeHtml(d.technical.version)}</div></div>
          <div class="node-card"><span class="readout-kicker">Observed capabilities</span><div>${escapeHtml(d.technical.capabilities)}</div></div>
          <div class="node-card"><span class="readout-kicker">Last heartbeat</span><div>${escapeHtml(d.technical.heartbeat)}</div></div>
          <div class="node-card"><span class="readout-kicker">Error &amp; fallback history</span><div>${escapeHtml(d.technical.errorHistory)}</div></div>
          <div class="node-card"><span class="readout-kicker">Telemetry source</span><div>${escapeHtml(d.technical.telemetrySource)}</div></div>
          <div class="node-card"><span class="readout-kicker">Coverage</span><div>${escapeHtml(d.technical.coverageNote)}</div></div>
        </div>
      </details>
    </div>
  `;
}

/* =========================================================
   TAB 4: DECISIONS & WARNINGS WORKSPACE (SCMlS)
   ========================================================= */

function renderDecisionsView() {
  const container = document.getElementById('view-decisions');
  if (!container) return;
  const counts = getOpenDecisionCounts();
  const active = state.decisions.find((d) => d.id === state.selectedDecisionId) || state.decisions[0];

  container.innerHTML = `
    <div style="padding:16px;display:grid;gap:16px;">
      <div class="island-header">
        <div>
          <h1 style="margin:0;">Decisions &amp; warnings</h1>
          <p class="harness-task" style="margin:4px 0 0;">${counts.total} items need attention · no live approvals are dispatched</p>
        </div>
        <div class="sim-pill"><span class="sim-dot" aria-hidden="true"></span><span>Preview · simulated</span></div>
      </div>

      <div class="decisions-split">
        <aside class="decisions-queue-pane" aria-label="Needs your decision">
          <h3 style="margin-top:0;">Needs your decision</h3>
          <div class="harness-list">
            ${state.decisions
              .map(
                (d) => `
              <button
                type="button"
                class="node-card decision-card severity-${d.priority} ${d.status !== 'open' ? 'is-resolved' : ''}"
                style="text-align:left;${d.id === active.id ? 'border-color:var(--cyan);background:var(--raised);' : ''}"
                data-action="pick-decision-detail"
                data-decision-id="${escapeHtml(d.id)}"
              >
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <span class="decision-badge severity-${d.priority}">${escapeHtml(d.badge)}</span>
                  <span class="harness-ctx">${escapeHtml(d.age)}</span>
                </div>
                <strong style="display:block;margin-top:6px;">${escapeHtml(d.title)}</strong>
                <span class="harness-ctx">${escapeHtml(d.source)} · ${d.status === 'open' ? 'Open' : d.status}</span>
              </button>
            `
              )
              .join('')}
          </div>
          <p class="harness-ctx" style="margin-top:12px;">Governing connection unconfirmed. Examples for operator review.</p>
        </aside>

        <section class="decisions-evidence-pane severity-${active.priority}" aria-label="Selected decision detail">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="decision-badge severity-${active.priority}">${escapeHtml(active.badge)}</span>
            <span class="harness-ctx">${escapeHtml(active.source)}</span>
            <span class="sim-chip">${active.status === 'open' ? 'Pending review' : active.status}</span>
          </div>
          <h2 style="margin:8px 0;">${escapeHtml(active.title)}</h2>
          <p>${escapeHtml(active.summary)}</p>

          <div class="decision-meta-grid">
            <div class="node-card"><span class="readout-kicker">Scope</span><div>${escapeHtml(active.scope)}</div></div>
            <div class="node-card"><span class="readout-kicker">Blocks</span><div>${escapeHtml(active.blocks)}</div></div>
            <div class="node-card"><span class="readout-kicker">Verifier state</span><div>${escapeHtml(active.verifier)}</div></div>
          </div>

          <div class="node-card" style="margin:12px 0;">
            <div class="readout-kicker">EVIDENCE</div>
            <ul style="margin:8px 0 0;padding-left:18px;">
              ${active.evidence.map((ev) => `<li>${escapeHtml(ev)}</li>`).join('')}
            </ul>
          </div>

          <div class="node-card" style="margin:12px 0;border-color:var(--idle);">
            <strong>Consequence:</strong> ${escapeHtml(active.consequence)}
          </div>

          <div class="decision-actions" style="flex-wrap:wrap;">
            ${
              active.status === 'open'
                ? `
                  <button type="button" class="btn-primary" data-action="approve-decision" data-decision-id="${escapeHtml(active.id)}">
                    ${escapeHtml(active.actionLabel || active.title)}
                  </button>
                  <button type="button" class="btn-warn-outline" data-action="request-changes-decision" data-decision-id="${escapeHtml(active.id)}">
                    Request changes
                  </button>
                `
                : `
                  <button type="button" class="btn-ghost" data-action="reset-decision" data-decision-id="${escapeHtml(active.id)}">
                    Re-open decision
                  </button>
                `
            }
            <button type="button" class="btn-ghost" data-action="focus-harness-from-view" data-harness-id="${escapeHtml(active.targetHarness)}">
              Focus ${escapeHtml(getHarness(active.targetHarness).name)} on Earth
            </button>
          </div>

          <p class="harness-ctx" style="margin-top:12px;">Preview mode · no live project state changes.</p>
        </section>
      </div>
    </div>
  `;
}

/* =========================================================
   TAB 5: FLEET TELEMETRY TABLE (t93AX)
   ========================================================= */

function renderTelemetryView() {
  const container = document.getElementById('view-telemetry');
  if (!container) return;

  const q = state.telemetryQuery.trim().toLowerCase();
  const rows = HARNESSES.filter((h) => {
    const matchesState = state.telemetryStateFilter === 'all' || h.status === state.telemetryStateFilter;
    const matchesQuery =
      !q ||
      h.name.toLowerCase().includes(q) ||
      h.task.toLowerCase().includes(q) ||
      h.role.toLowerCase().includes(q);
    return matchesState && matchesQuery;
  });

  const inspected = HARNESSES.find((h) => h.id === state.telemetrySelectedId) || rows[0] || HARNESSES[0];

  container.innerHTML = `
    <div style="padding:16px;display:grid;gap:16px;">
      <div class="island-header">
        <div>
          <h1 style="margin:0;">Fleet telemetry</h1>
          <p class="harness-task" style="margin:4px 0 0;">Simulated · example roster · example update 14 min ago</p>
        </div>
        <div class="sim-pill"><span class="sim-dot" aria-hidden="true"></span>Preview · simulated</div>
      </div>

      <div class="telemetry-toolbar hud-island" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
        <input
          id="telemetry-search"
          style="max-width:280px;"
          type="search"
          placeholder="Search harnesses"
          value="${escapeHtml(state.telemetryQuery)}"
          aria-label="Search fleet telemetry"
        >
        <div class="filter-pills" role="group" aria-label="Filter telemetry by state">
          ${[
            { id: 'all', label: 'All states' },
            { id: 'working', label: 'Working' },
            { id: 'idle', label: 'Idle' },
            { id: 'offline', label: 'Offline' },
          ]
            .map(
              (f) => `
            <button type="button" class="filter-pill ${state.telemetryStateFilter === f.id ? 'is-active' : ''}" data-telemetry-state="${f.id}" aria-pressed="${state.telemetryStateFilter === f.id}">
              ${escapeHtml(f.label)}
            </button>
          `
            )
            .join('')}
        </div>
        <button type="button" class="btn-ghost" data-action="clear-telemetry-filters">Clear filters</button>
      </div>

      <div class="decisions-split" style="padding:0;">
        <section class="hud-island">
          <div class="history-table">
            <table class="telemetry-table" style="border-collapse:collapse;">
              <thead>
                <tr style="text-align:left;border-bottom:1px solid var(--line);">
                  <th style="padding:8px;">Harness</th>
                  <th style="padding:8px;">State / current work</th>
                  <th style="padding:8px;">Elapsed</th>
                  <th style="padding:8px;">Context</th>
                </tr>
              </thead>
              <tbody>
                ${
                  rows.length
                    ? rows
                        .map(
                          (h) => `
                      <tr style="cursor:pointer;border-bottom:1px solid var(--line-dim);${h.id === inspected.id ? 'background:var(--raised);' : ''}" data-action="select-telemetry-row" data-harness-id="${escapeHtml(h.id)}" tabindex="0">
                        <td style="padding:8px;">
                          <strong>${escapeHtml(h.name)}</strong>
                          <div class="harness-ctx">${escapeHtml(h.role)}</div>
                        </td>
                        <td style="padding:8px;">
                          <div class="status-pill status-${h.status}">
                            ${statusCueSvg(h.status)}
                            <span>${statusLabel(h.status)}</span>
                          </div>
                          <div class="harness-ctx">${escapeHtml(h.shortTask)}</div>
                        </td>
                        <td class="harness-ctx" style="padding:8px;">${escapeHtml(h.elapsed)}</td>
                        <td class="harness-ctx" style="padding:8px;">${h.status === 'offline' ? 'No data' : `${h.ctxUsed}k tokens`}</td>
                      </tr>
                    `
                        )
                        .join('')
                    : '<tr><td colspan="4" style="padding:12px;">No harnesses match the active filter.</td></tr>'
                }
              </tbody>
            </table>
          </div>
          <p class="harness-ctx" style="margin-top:12px;">8 harnesses · profiles, providers and MCP sources are separate entities.</p>
        </section>

        <aside class="hud-island" aria-label="Selected harness telemetry">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
            <span class="sim-chip status-pill status-${inspected.status}">
              ${statusCueSvg(inspected.status)}
              <span>${statusLabel(inspected.status)}</span>
            </span>
            <span class="sim-chip">SIMULATED</span>
          </div>
          <h2 style="margin:4px 0;">${escapeHtml(inspected.name)} · ${escapeHtml(inspected.shortTask)}</h2>
          <p class="harness-task">${escapeHtml(inspected.domain)}</p>
          <div class="detail-stats-grid" style="margin:12px 0;">
            <div class="node-card"><span class="readout-kicker">Elapsed</span><div>${escapeHtml(inspected.elapsed)}</div></div>
            <div class="node-card"><span class="readout-kicker">Context</span><div>${inspected.status === 'offline' ? 'No data' : `${inspected.ctxUsed}k / ${inspected.ctxMax}k`}</div></div>
            <div class="node-card"><span class="readout-kicker">Queued work</span><div>${inspected.runsQueued} task(s)</div></div>
            <div class="node-card"><span class="readout-kicker">Paired verifier</span><div>${escapeHtml(inspected.verifier)}</div></div>
          </div>
          <div class="decision-actions">
            <button type="button" class="btn-primary" data-action="open-harness-detail" data-harness-id="${escapeHtml(inspected.id)}">
              Open harness detail
            </button>
            <button type="button" class="btn-ghost" data-action="focus-harness-from-view" data-harness-id="${escapeHtml(inspected.id)}">
              Focus on Earth
            </button>
          </div>
          <p class="harness-ctx" style="margin-top:12px;">Simulated · provider and model association not verified.</p>
        </aside>
      </div>
    </div>
  `;
}

/* =========================================================
   TAB 6: 2-LAYER AUTONOMY GOVERNANCE (MFjP1)
   ========================================================= */

function renderAutonomyView() {
  const container = document.getElementById('view-autonomy');
  if (!container) return;
  const activeStep = AUTONOMY_DATA.handoffStates.find((s) => s.id === state.autonomyActiveStep) || AUTONOMY_DATA.handoffStates[0];

  container.innerHTML = `
    <div style="padding:16px;display:grid;gap:16px;">
      <div class="island-header">
        <div>
          <h1 style="margin:0;">2-layer autonomy</h1>
          <p class="harness-task" style="margin:4px 0 0;">Simulated · ownership and execution are separate</p>
        </div>
        <div class="sim-pill"><span class="sim-dot" aria-hidden="true"></span>Governance contract</div>
      </div>

      <div class="autonomy-grid" style="padding:0;">
        ${AUTONOMY_DATA.layers
          .map(
            (l) => `
          <article class="hud-island">
            <div class="island-header">
              <span class="readout-kicker">${escapeHtml(l.tier)}</span>
              <span class="sim-chip">${escapeHtml(l.badge)}</span>
            </div>
            <h3>${escapeHtml(l.title)}</h3>
            <p class="harness-task">${escapeHtml(l.body)}</p>
          </article>
        `
          )
          .join('')}
      </div>

      <section class="handoff-flow">
        <div class="island-header" style="flex-wrap:wrap;">
          <div>
            <h2 style="margin:0;">Only one side executes at a time</h2>
            <p class="harness-task" style="margin:4px 0 0;">Click a handoff phase to inspect mutually-exclusive Worker vs Verifier ownership.</p>
          </div>
          <div class="segmented-switch" role="tablist" aria-label="Handoff state">
            ${AUTONOMY_DATA.handoffStates
              .map(
                (s) => `
              <button type="button" class="seg-btn ${s.id === activeStep.id ? 'is-active' : ''}" role="tab" aria-selected="${s.id === activeStep.id}" data-autonomy-step="${s.id}">
                ${escapeHtml(s.label)}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="decisions-split" style="padding:16px 0 0;">
          <div class="node-card" style="${activeStep.id === 'build' ? 'border-color:var(--cyan);background:var(--raised);' : ''}">
            <span class="readout-kicker">WORKER (ENGINEER / DESIGNER)</span>
            <div style="margin-top:6px;"><strong>${escapeHtml(activeStep.workerState)}</strong></div>
          </div>
          <div class="node-card" style="${activeStep.id === 'verify' ? 'border-color:var(--cyan);background:var(--raised);' : ''}">
            <span class="readout-kicker">PAIRED VERIFIER</span>
            <div style="margin-top:6px;"><strong>${escapeHtml(activeStep.verifierState)}</strong></div>
          </div>
        </div>
        <div class="handoff-step" style="margin-top:12px;">
          <strong>Rule:</strong> ${escapeHtml(activeStep.rule)}
        </div>
      </section>

      <div class="decisions-split" style="padding:0;">
        <article class="safeguards-bar">
          <h3 style="margin-top:0;">Hard safeguards</h3>
          <ul style="margin:0;padding-left:18px;">
            ${AUTONOMY_DATA.safeguards.map((s) => `<li style="margin:6px 0;">${escapeHtml(s)}</li>`).join('')}
          </ul>
        </article>
        <article class="safeguards-bar">
          <h3 style="margin-top:0;">Reduced motion &amp; ambient pause</h3>
          <p class="harness-task">${escapeHtml(AUTONOMY_DATA.motionNote)}</p>
          <div class="decision-actions">
            <button type="button" class="btn-ghost" data-action="toggle-pause-earth-inline">
              ${state.earthPaused ? 'Resume ambient Earth motion' : 'Pause ambient motion'}
            </button>
            <button type="button" class="btn-ghost" data-action="toggle-reduced-motion-inline">
              ${state.reducedMotion ? 'Disable reduced motion' : 'Enable reduced motion'}
            </button>
          </div>
        </article>
      </div>
    </div>
  `;
}

/* =========================================================
   COMMAND PALETTE (⌘K)
   ========================================================= */

function getCommandItems() {
  const q = state.cmdQuery.trim().toLowerCase();
  const items = [
    { kind: 'Tab', label: 'Core · Spatial Earth & Pipelines', meta: '3-column Earth hero + Pipelines', run: () => switchTab('engine') },
    { kind: 'Tab', label: 'Harnesses · Detail Workspace', meta: '6 tabs · 24h / 7d / 30d', run: () => switchTab('harnesses') },
    { kind: 'Tab', label: 'Pipelines · Orchestration Deck', meta: 'Scroll to Pipelines deck', run: () => switchTab('pipelines') },
    { kind: 'Tab', label: 'Decisions & Warnings', meta: `${getOpenDecisionCounts().total} open items`, run: () => switchTab('decisions') },
    { kind: 'Tab', label: 'Fleet Telemetry', meta: 'Searchable 8-harness table', run: () => switchTab('telemetry') },
    { kind: 'Tab', label: '2-Layer Autonomy', meta: 'Build → Verify → Accept', run: () => switchTab('autonomy') },
    ...HARNESSES.map((h) => ({
      kind: 'Harness',
      label: `${h.name} · ${h.role}`,
      meta: `${statusLabel(h.status)} · ${h.shortTask}`,
      run: () => {
        switchTab('engine');
        selectHarness(h.id, { source: 'palette' });
      },
    })),
    ...state.pipelines.map((p) => ({
      kind: 'Plan',
      label: p.name,
      meta: `${p.summary} · ${p.statusLabel}`,
      run: () => {
        state.isDraftNewPlan = false;
        state.activePlanId = p.id;
        syncDraftFromActivePlan();
        renderPipelineRootTabs();
        renderPipelineCanvas();
        renderTaskDesigner();
        switchTab('pipelines');
      },
    })),
    ...state.decisions.map((d) => ({
      kind: 'Decision',
      label: d.title,
      meta: `${d.badge} · ${d.source}`,
      run: () => selectDecision(d.id),
    })),
  ];

  return items.filter(
    (item) => !q || item.label.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q) || item.kind.toLowerCase().includes(q)
  );
}

function renderCommandResults() {
  const list = document.getElementById('cmd-results');
  if (!list) return;
  const items = getCommandItems();
  if (state.cmdSelectedIndex >= items.length) state.cmdSelectedIndex = 0;

  if (!items.length) {
    list.innerHTML = '<div class="empty-inline">No matching commands, harnesses, or plans.</div>';
    return;
  }

  list.innerHTML = items
    .map(
      (item, idx) => `
    <button
      type="button"
      class="palette-item ${idx === state.cmdSelectedIndex ? 'is-selected' : ''}"
      role="option"
      aria-selected="${idx === state.cmdSelectedIndex}"
      data-cmd-idx="${idx}"
      style="display:flex;align-items:center;gap:12px;width:100%;border-radius:8px;${idx === state.cmdSelectedIndex ? 'background:var(--raised);' : ''}"
    >
      <span class="sim-chip">${escapeHtml(item.kind)}</span>
      <span style="display:grid;text-align:left;">
        <strong>${escapeHtml(item.label)}</strong>
        <span class="harness-ctx">${escapeHtml(item.meta)}</span>
      </span>
    </button>
  `
    )
    .join('');
}

function openCommandPalette() {
  const dlg = document.getElementById('cmd-palette');
  const input = document.getElementById('cmd-input');
  if (!dlg) return;
  state.cmdQuery = '';
  state.cmdSelectedIndex = 0;
  if (input) input.value = '';
  renderCommandResults();
  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', 'open');
  }
  requestAnimationFrame(() => input?.focus());
}

function closeCommandPalette() {
  const dlg = document.getElementById('cmd-palette');
  if (!dlg) return;
  if (typeof dlg.close === 'function' && dlg.open) {
    dlg.close();
  } else {
    dlg.removeAttribute('open');
  }
}

/* =========================================================
   EVENT WIRING
   ========================================================= */

function wireGlobalEvents() {
  // Top nav tabs
  document.querySelectorAll('[data-nav-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.navTab));
  });

  // Top nav utility buttons
  document.getElementById('btn-search-trigger')?.addEventListener('click', openCommandPalette);
  document.getElementById('btn-pause-earth')?.addEventListener('click', () => {
    state.earthPaused = !state.earthPaused;
    syncMotionDom();
    if (state.activeTab === 'autonomy') renderAutonomyView();
  });
  document.getElementById('btn-reduced-motion')?.addEventListener('click', () => {
    state.reducedMotion = !state.reducedMotion;
    syncMotionDom();
    if (state.activeTab === 'autonomy') renderAutonomyView();
  });

  // Quick island actions
  document.getElementById('btn-open-telemetry')?.addEventListener('click', () => switchTab('telemetry'));
  document.getElementById('btn-open-decisions')?.addEventListener('click', () => switchTab('decisions'));
  document.getElementById('btn-scroll-pipelines')?.addEventListener('click', () => switchTab('pipelines'));

  // Left island search
  document.getElementById('harness-search')?.addEventListener('input', (e) => {
    state.harnessQuery = e.target.value;
    renderRoster();
  });

  // Decisions filter pills
  document.getElementById('decision-filter-pills')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-decision-filter]');
    if (!btn) return;
    state.decisionFilter = btn.dataset.decisionFilter;
    renderDecisionsIsland();
  });

  // Pipeline mode switch
  document.getElementById('pipeline-mode-switch')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pipeline-mode]');
    if (!btn) return;
    state.pipelineMode = btn.dataset.pipelineMode;
    renderPipelineCanvas();
  });

  // Command palette input & keys
  document.getElementById('cmd-close')?.addEventListener('click', closeCommandPalette);
  document.getElementById('cmd-input')?.addEventListener('input', (e) => {
    state.cmdQuery = e.target.value;
    state.cmdSelectedIndex = 0;
    renderCommandResults();
  });
  document.getElementById('cmd-input')?.addEventListener('keydown', (e) => {
    const items = getCommandItems();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.cmdSelectedIndex = items.length ? (state.cmdSelectedIndex + 1) % items.length : 0;
      renderCommandResults();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.cmdSelectedIndex = items.length ? (state.cmdSelectedIndex - 1 + items.length) % items.length : 0;
      renderCommandResults();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = items[state.cmdSelectedIndex];
      if (target) {
        closeCommandPalette();
        target.run();
      }
    }
  });
  document.getElementById('cmd-results')?.addEventListener('click', (e) => {
    const row = e.target.closest('[data-cmd-idx]');
    if (!row) return;
    const items = getCommandItems();
    const target = items[Number(row.dataset.cmdIdx)];
    if (target) {
      closeCommandPalette();
      target.run();
    }
  });

  // Global ⌘K / Ctrl+K shortcut
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const dlg = document.getElementById('cmd-palette');
      if (dlg?.open) {
        closeCommandPalette();
      } else {
        openCommandPalette();
      }
    }
  });

  // Delegated click handlers inside main
  const main = document.getElementById('engine-main');
  main?.addEventListener('click', (e) => {
    const harnessRow = e.target.closest('.harness-row[data-harness-id]');
    if (harnessRow) {
      selectHarness(harnessRow.dataset.harnessId, { source: 'roster' });
      return;
    }

    const flightBtn = e.target.closest('[data-flight-idx]');
    if (flightBtn) {
      setFlightTick(Number(flightBtn.dataset.flightIdx));
      return;
    }

    const planBtn = e.target.closest('[data-plan-id]');
    if (planBtn) {
      state.isDraftNewPlan = false;
      state.activePlanId = planBtn.dataset.planId;
      syncDraftFromActivePlan();
      renderPipelineRootTabs();
      renderPipelineCanvas();
      renderTaskDesigner();
      return;
    }

    const rangeBtn = e.target.closest('[data-harness-range]');
    if (rangeBtn) {
      state.harnessDetailRange = rangeBtn.dataset.harnessRange;
      renderHarnessesView();
      return;
    }

    const hTabBtn = e.target.closest('[data-harness-tab]');
    if (hTabBtn) {
      state.harnessDetailTab = hTabBtn.dataset.harnessTab;
      renderHarnessesView();
      return;
    }

    const telFilterBtn = e.target.closest('[data-telemetry-state]');
    if (telFilterBtn) {
      state.telemetryStateFilter = telFilterBtn.dataset.telemetryState;
      renderTelemetryView();
      return;
    }

    const autBtn = e.target.closest('[data-autonomy-step]');
    if (autBtn) {
      state.autonomyActiveStep = autBtn.dataset.autonomyStep;
      renderAutonomyView();
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    if (action === 'clear-harness-search') {
      state.harnessQuery = '';
      const input = document.getElementById('harness-search');
      if (input) input.value = '';
      renderRoster();
    } else if (action === 'open-selected-workspace') {
      switchTab('harnesses');
    } else if (action === 'focus-collision') {
      selectHarness('codex', { source: 'ui' });
      showToast('Collision watch: Codex + OpenCode both editing src/checkout/CheckoutPage.tsx');
    } else if (action === 'toggle-flight-play') {
      toggleFlightReplay();
    } else if (action === 'approve-decision') {
      mutateDecision(actionEl.dataset.decisionId, 'approved');
    } else if (action === 'request-changes-decision') {
      mutateDecision(actionEl.dataset.decisionId, 'changes');
    } else if (action === 'reset-decision') {
      mutateDecision(actionEl.dataset.decisionId, 'open');
    } else if (action === 'inspect-decision') {
      selectDecision(actionEl.dataset.decisionId);
    } else if (action === 'pick-decision-detail') {
      state.selectedDecisionId = actionEl.dataset.decisionId;
      renderDecisionsView();
    } else if (action === 'focus-harness') {
      selectHarness(actionEl.dataset.harnessId, { source: 'pipeline' });
      window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
    } else if (action === 'focus-harness-from-view') {
      switchTab('engine');
      selectHarness(actionEl.dataset.harnessId, { source: 'view' });
    } else if (action === 'new-root-plan') {
      state.isDraftNewPlan = true;
      state.designerDraft = {
        name: 'New root plan',
        taskTitle: 'New root orchestration plan',
        goal: 'Define phases, worker pairs, and verifier criteria.',
        budget: '$10',
        timeBox: '2h',
        retries: '2 / tier',
        phases: [
          {
            id: 'p1',
            code: 'PHASE 1 · BUILD',
            title: 'Build',
            subtitle: 'Initial implementation · 1 worker',
            architect: 'Gemini',
            workers: [
              { role: 'ENGINEER', harness: 'Codex', task: 'Core module', verifierId: 'V-1', verifierName: 'Pending', verifierState: 'Awaiting dispatch', tone: 'idle' },
            ],
          },
        ],
        acceptanceCriteria: ['All tests green, evidence attached'],
      };
      renderPipelineRootTabs();
      renderTaskDesigner();
    } else if (action === 'add-phase') {
      const idx = state.designerDraft.phases.length + 1;
      state.designerDraft.phases.push({
        id: `p${idx}`,
        code: `PHASE ${idx} · VERIFY`,
        title: `Phase ${idx}`,
        subtitle: `Architect phase ${idx} · 1 worker`,
        architect: idx % 2 === 0 ? 'Codex' : 'Gemini',
        workers: [
          { role: 'ENGINEER', harness: 'xAI', task: `Deliverable ${idx}`, verifierId: `V-${idx + 3}`, verifierName: 'Queued', verifierState: 'Pending', tone: 'muted' },
        ],
      });
      renderTaskDesigner();
    } else if (action === 'remove-phase') {
      const idx = Number(actionEl.dataset.phaseIdx);
      if (state.designerDraft.phases.length > 1) {
        state.designerDraft.phases.splice(idx, 1);
        renderTaskDesigner();
      }
    } else if (action === 'add-criterion') {
      const input = document.getElementById('designer-new-criterion');
      const val = input?.value.trim();
      if (val) {
        state.designerDraft.acceptanceCriteria.push(val);
        renderTaskDesigner();
      }
    } else if (action === 'save-plan' || action === 'dispatch-plan') {
      const taskInput = document.getElementById('designer-task-input');
      const goalInput = document.getElementById('designer-goal-input');
      if (taskInput) state.designerDraft.taskTitle = taskInput.value.trim() || state.designerDraft.taskTitle;
      if (goalInput) state.designerDraft.goal = goalInput.value.trim() || state.designerDraft.goal;

      const totalWorkers = state.designerDraft.phases.reduce((sum, ph) => sum + ph.workers.length, 0);
      if (state.isDraftNewPlan) {
        const newId = `plan-sim-${Date.now().toString(36)}`;
        const shortName = state.designerDraft.taskTitle.slice(0, 26);
        state.pipelines.unshift({
          id: newId,
          name: shortName,
          summary: `${state.designerDraft.phases.length} phases · ${totalWorkers} workers`,
          statusLabel: action === 'dispatch-plan' ? 'Dispatched (sim)' : 'Draft saved',
          statusTone: 'working',
          rootHarness: 'Claude',
          taskTitle: state.designerDraft.taskTitle,
          goal: state.designerDraft.goal,
          budget: state.designerDraft.budget,
          estCost: '~$4.20',
          timeBox: state.designerDraft.timeBox,
          retries: state.designerDraft.retries,
          progressPct: 10,
          acceptanceCriteria: [...state.designerDraft.acceptanceCriteria],
          phases: cloneData(state.designerDraft.phases),
        });
        state.activePlanId = newId;
        state.isDraftNewPlan = false;
      } else {
        const plan = getActivePlan();
        plan.taskTitle = state.designerDraft.taskTitle;
        plan.goal = state.designerDraft.goal;
        plan.phases = cloneData(state.designerDraft.phases);
        plan.acceptanceCriteria = [...state.designerDraft.acceptanceCriteria];
        plan.summary = `${plan.phases.length} phases · ${totalWorkers} workers`;
        if (action === 'dispatch-plan') {
          plan.statusLabel = 'Dispatched (sim)';
          plan.statusTone = 'working';
        }
      }
      renderPipelineRootTabs();
      renderPipelineCanvas();
      renderTaskDesigner();
      showToast(action === 'dispatch-plan' ? 'Simulated plan dispatched to root (no live execution)' : 'Plan configuration saved locally');
    } else if (action === 'back-to-engine') {
      switchTab('engine');
    } else if (action === 'select-harness-detail') {
      selectHarness(actionEl.dataset.harnessId, { source: 'detail', openWorkspace: true });
    } else if (action === 'toast-trace') {
      showToast(`Simulated trace preview: ${actionEl.dataset.traceLabel}`);
    } else if (action === 'clear-telemetry-filters') {
      state.telemetryQuery = '';
      state.telemetryStateFilter = 'all';
      renderTelemetryView();
    } else if (action === 'select-telemetry-row') {
      state.telemetrySelectedId = actionEl.dataset.harnessId;
      renderTelemetryView();
    } else if (action === 'open-harness-detail') {
      selectHarness(actionEl.dataset.harnessId, { source: 'telemetry', openWorkspace: true });
    } else if (action === 'toggle-pause-earth-inline') {
      state.earthPaused = !state.earthPaused;
      syncMotionDom();
      renderAutonomyView();
    } else if (action === 'toggle-reduced-motion-inline') {
      state.reducedMotion = !state.reducedMotion;
      syncMotionDom();
      renderAutonomyView();
    }
  });

  // Delegated input listeners for dynamic views (range scrubber, run log search, telemetry search)
  main?.addEventListener('input', (e) => {
    if (e.target.id === 'flight-range') {
      setFlightTick(Number(e.target.value));
    } else if (e.target.id === 'runlog-search') {
      state.runLogQuery = e.target.value;
      renderHarnessesView();
      const input = document.getElementById('runlog-search');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    } else if (e.target.id === 'telemetry-search') {
      state.telemetryQuery = e.target.value;
      renderTelemetryView();
      const input = document.getElementById('telemetry-search');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  });
}

/* =========================================================
   BOOT
   ========================================================= */

function init() {
  syncMotionDom();
  renderRoster();
  renderEarthFocusBar();
  renderFlightRecorder();
  setFlightTick(state.flightIndex, { rotate: false });
  renderDecisionsIsland();
  renderPipelineRootTabs();
  renderPipelineCanvas();
  syncDraftFromActivePlan();
  renderTaskDesigner();
  renderPipelineAnalytics();
  wireGlobalEvents();

  const canvas = document.getElementById('earth-canvas');
  const overlayEl = document.getElementById('earth-overlay');
  if (canvas && overlayEl && typeof EarthHologram === 'function') {
    try {
      earth = new EarthHologram({
        canvas,
        overlayEl,
        harnesses: HARNESSES,
        arcs: EARTH_ARCS,
        onSelectHarness: (id) => selectHarness(id, { source: 'earth' }),
        onHoverHarness: (id) => handleHoverHarness(id),
      });
      earth.start();
      earth?.setSelected?.(state.selectedHarnessId);
      earth?.setTimeSlice?.(1, { rotate: false });
      earth?.setReducedMotion?.(state.reducedMotion);
      if (state.earthPaused) earth?.pause?.();
    } catch (err) {
      // Keep UI interactive even if WebGL context is unavailable in headless environments
      console.warn('[VetaOS Engine] EarthHologram init fallback:', err);
    }
  }

  window.__vetaEngine = {
    earth,
    state,
    meta: ENGINE_META,
    territories: WORLD_TERRITORIES,
    switchTab,
    selectHarness,
    selectDecision,
    setFlightTick,
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
