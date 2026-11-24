/**
 * VetaOS Engine — Unified Interactive State Controller
 * Wires Left Harnesses wing, Unified 3D + JARVIS Mission Core, Right Decisions wing,
 * Bi-Directional SVG Tethers, 90-tick Flight Recorder, ⌘K Palette, and A11y Modes.
 * All data is SIMULATED.
 */

import {
  META,
  HARNESSES,
  DECISIONS,
  REPO_CONSTELLATION,
  FLIGHT_RECORDER_TICKS,
  ROOT_PLANS,
} from './data.js';
import { createMissionCore } from './mission-core.js';
import { createTetherLayer } from './tethers.js';
import { initArchifyPipelines } from './archify-pipelines.js';
import { initCompanionViews } from './views.js';

function clone(val) {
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
    return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  }
  return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.4" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="2.2" y1="7.8" x2="7.8" y2="2.2" stroke="currentColor" stroke-width="1.4"/></svg>';
}

function statusLabel(status) {
  if (status === 'working') return 'Working';
  if (status === 'idle') return 'Idle';
  return 'Offline';
}

function getToneKey(colorToken) {
  if (!colorToken) return 'signal';
  if (colorToken.includes('hold')) return 'hold';
  if (colorToken.includes('pulse')) return 'pulse';
  if (colorToken.includes('go')) return 'go';
  if (colorToken.includes('alert')) return 'alert';
  if (colorToken.includes('down')) return 'down';
  if (colorToken.includes('text')) return 'muted';
  return 'signal';
}

const state = {
  activeView: 'engine',
  selectedHarnessId: 'claude',
  hoveredHarnessId: null,
  pinnedPopoverHarnessId: null,
  harnessQuery: '',
  selectedDecisionId: DECISIONS[0]?.id || 'dec-release-gate',
  hoveredDecisionId: null,
  decisionFilter: 'all',
  decisions: clone(DECISIONS),
  activeTick: FLIGHT_RECORDER_TICKS.length - 1,
  isPlaying: false,
  playTimer: null,
  activePlanId: META.activePlanId || ROOT_PLANS[0].id,
  reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false,
  highContrast: false,
  ultronResolved: false,
  hoveredStarHarnesses: null,
  cmdQuery: '',
  cmdSelectedIndex: 0,
};

let missionCore = null;
let tetherLayer = null;
let archifyPipelines = null;
let companionViews = null;
let hoverIntentTimer = null;
let toastTimer = null;

function getHarness(id) {
  return HARNESSES.find((h) => h.id === id) || HARNESSES[0];
}

function showToast(message) {
  const el = document.getElementById('hud-toast');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 3400);
}

/* ==========================================================================
   ACCESSIBILITY & THEME MODES
   ========================================================================== */

function syncA11yModes() {
  document.documentElement.dataset.motion = state.reducedMotion ? 'reduced' : 'normal';
  document.documentElement.dataset.contrast = state.highContrast ? 'more' : 'normal';
  document.body.dataset.reducedMotion = String(state.reducedMotion);

  const btnMotion = document.getElementById('btn-reduced-motion');
  if (btnMotion) {
    btnMotion.setAttribute('aria-pressed', String(state.reducedMotion));
    btnMotion.classList.toggle('is-active', state.reducedMotion);
  }

  const btnContrast = document.getElementById('btn-high-contrast');
  if (btnContrast) {
    btnContrast.setAttribute('aria-pressed', String(state.highContrast));
    btnContrast.classList.toggle('is-active', state.highContrast);
  }

  missionCore?.setReducedMotion?.(state.reducedMotion);
  archifyPipelines?.syncMotion?.();
  tetherLayer?.update?.();
}

/* ==========================================================================
   TOP CAPSULE VIEW NAVIGATION
   ========================================================================== */

function switchView(viewName) {
  const valid = ['engine', 'harnesses', 'decisions', 'pipelines', 'telemetry', 'autonomy'];
  if (!valid.includes(viewName)) return;

  state.activeView = viewName === 'pipelines' ? 'engine' : viewName;
  document.body.dataset.tab = viewName;

  document.querySelectorAll('.nav-tab[data-nav-tab]').forEach((btn) => {
    const match = btn.dataset.navTab === viewName;
    btn.classList.toggle('is-active', match);
    if (match) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  const targetSec = viewName === 'pipelines' ? 'view-engine' : `view-${viewName}`;
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('is-active', sec.id === targetSec);
  });

  if (viewName === 'pipelines') {
    document.getElementById('section-pipelines')?.scrollIntoView({
      behavior: state.reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  } else if (viewName === 'engine') {
    window.scrollTo({ top: 0, behavior: state.reducedMotion ? 'auto' : 'smooth' });
  } else {
    companionViews?.renderView?.(viewName);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  requestAnimationFrame(() => tetherLayer?.update?.());
}

/* ==========================================================================
   LEFT WING: HARNESSES ROSTER + 80ms HOVER-INTENT POPOVER
   ========================================================================== */

function renderHarnessPopover() {
  const pop = document.getElementById('harness-hover-popover');
  if (!pop) return;
  const activeId = state.pinnedPopoverHarnessId || state.hoveredHarnessId;
  if (!activeId) {
    pop.hidden = true;
    return;
  }
  const h = getHarness(activeId);
  const ctxPct = h.contextMax > 0 ? Math.round((h.contextUsed / h.contextMax) * 100) : 0;
  pop.hidden = false;
  pop.innerHTML = `
    <div class="island-header">
      <div>
        <div class="readout-kicker">${escapeHtml(h.group.toUpperCase())} · ${escapeHtml(h.role)}</div>
        <strong class="decision-title">${escapeHtml(h.name)}</strong>
      </div>
      <span class="status-pill status-${h.status}">
        ${statusCueSvg(h.status)}
        <span>${statusLabel(h.status)}</span>
      </span>
    </div>
    <div class="decision-summary">${escapeHtml(h.currentStep)}</div>
    <div class="popover-code">${escapeHtml(h.activeFile)}</div>
    <div class="popover-row-meta">
      <span>Context ${h.contextUsed}k / ${h.contextMax}k (${ctxPct}%)</span>
      <span>${h.tokPerMin} tok/min</span>
    </div>
    <div class="decision-actions">
      <button type="button" class="btn-primary hud-btn-xs" data-action="open-workspace" data-harness-id="${escapeHtml(h.id)}">Open workspace →</button>
      <button type="button" class="btn-ghost hud-btn-xs" data-action="close-popover">Esc</button>
    </div>
  `;

  pop.querySelector('[data-action="open-workspace"]')?.addEventListener('click', () => {
    selectHarness(h.id);
    switchView('harnesses');
  });
  pop.querySelector('[data-action="close-popover"]')?.addEventListener('click', () => {
    state.pinnedPopoverHarnessId = null;
    state.hoveredHarnessId = null;
    renderHarnessPopover();
  });
}

function renderHarnessesRoster() {
  const coreEl = document.getElementById('harness-roster-core');
  const expEl = document.getElementById('harness-roster-exp');
  const coreLabel = document.getElementById('roster-core-label');
  const expLabel = document.getElementById('roster-exp-label');
  if (!coreEl || !expEl) return;

  const q = state.harnessQuery.trim().toLowerCase();
  const filtered = HARNESSES.filter((h) => {
    if (!q) return true;
    return (
      h.name.toLowerCase().includes(q) ||
      h.role.toLowerCase().includes(q) ||
      h.currentStep.toLowerCase().includes(q) ||
      h.activeFile.toLowerCase().includes(q)
    );
  });

  const core = filtered.filter((h) => h.group === 'core');
  const exp = filtered.filter((h) => h.group === 'experimental');

  if (coreLabel) coreLabel.textContent = `CORE · ${core.length}`;
  if (expLabel) expLabel.textContent = `EXPERIMENTAL · ${exp.length}`;

  const renderRow = (h) => {
    const selected = h.id === state.selectedHarnessId;
    const hovered = h.id === state.hoveredHarnessId;
    const ctxPct = h.contextMax > 0 ? Math.min(100, Math.round((h.contextUsed / h.contextMax) * 100)) : 0;
    const ctxText = h.status === 'offline' ? 'Offline' : `${h.contextUsed}k/${h.contextMax}k`;
    const toneKey = h.id === 'opencode' ? 'alert' : getToneKey(h.orbitParams?.colorToken);

    return `
      <button
        type="button"
        class="harness-row status-${h.status} ${selected ? 'is-selected' : ''} ${hovered ? 'is-hovered' : ''}"
        data-harness-id="${escapeHtml(h.id)}"
        role="option"
        aria-selected="${selected}"
      >
        <span class="harness-avatar" data-tone="${toneKey}" aria-hidden="true">${escapeHtml(h.name.slice(0, 2).toUpperCase())}</span>
        <span class="harness-meta">
          <span class="harness-row-top">
            <span class="harness-name">${escapeHtml(h.name)}</span>
            <span class="status-pill status-${h.status}">
              ${statusCueSvg(h.status)}
              <span>${statusLabel(h.status)}</span>
            </span>
          </span>
          <span class="harness-row-sub">
            <span class="harness-task">${escapeHtml(h.currentStep)}</span>
            <span class="harness-ctx">${escapeHtml(ctxText)}</span>
          </span>
          <span class="harness-ctx-bar" aria-hidden="true">
            <span class="harness-ctx-fill" style="width:${ctxPct}%"></span>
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
    : `<div class="empty-inline">No experimental harnesses match.${
        q ? ' <button type="button" class="btn-ghost hud-btn-xs" data-action="clear-harness-search">Clear filter</button>' : ''
      }</div>`;
}

function renderFocusBar() {
  const el = document.getElementById('core-focus-popover');
  if (!el) return;
  const h = getHarness(state.selectedHarnessId);
  const tick = FLIGHT_RECORDER_TICKS[state.activeTick];
  const collisionLive = Boolean(tick?.collisionActive) && !state.ultronResolved;

  el.innerHTML = `
    <div class="focus-bar-main">
      <div class="focus-bar-line1">
        <span class="status-pill status-${h.status}">
          ${statusCueSvg(h.status)}
          <span>${escapeHtml(h.name)} · ${escapeHtml(h.role)}</span>
        </span>
        <span class="focus-bar-step">${escapeHtml(h.currentStep)}</span>
      </div>
      <div class="focus-bar-metrics">
        ${h.status === 'offline' ? '0 tok/min · offline' : `${h.contextUsed}k / ${h.contextMax}k ctx · ${h.tokPerMin} tok/min`} · ${escapeHtml(h.activeFile)}
      </div>
    </div>
    <div class="focus-bar-actions">
      ${
        collisionLive
          ? `<button type="button" class="hud-btn hud-btn-xs collision-watch-btn" data-action="focus-collision">⚠ Codex + OpenCode in checkout/</button>`
          : ''
      }
      <button type="button" class="btn-primary hud-btn-xs" data-action="open-selected-workspace">Open workspace →</button>
    </div>
  `;
}

function selectHarness(id) {
  const h = getHarness(id);
  state.selectedHarnessId = h.id;
  renderHarnessesRoster();
  renderFocusBar();
  renderHarnessPopover();
  missionCore?.setSelectedHarness?.(h.id);
  archifyPipelines?.highlightHarness?.(h.id);
  if (state.activeView === 'harnesses') {
    companionViews?.renderView?.('harnesses');
  }
  tetherLayer?.update?.();
}

function setHoveredHarness(id) {
  clearTimeout(hoverIntentTimer);
  if (!id) {
    hoverIntentTimer = setTimeout(() => {
      state.hoveredHarnessId = null;
      renderHarnessesRoster();
      renderHarnessPopover();
      missionCore?.setHoveredHarness?.(null);
      tetherLayer?.update?.();
    }, 80);
    return;
  }
  hoverIntentTimer = setTimeout(() => {
    state.hoveredHarnessId = id;
    renderHarnessesRoster();
    renderHarnessPopover();
    missionCore?.setHoveredHarness?.(id);
    tetherLayer?.update?.();
  }, 80);
}

/* ==========================================================================
   RIGHT WING: DECISIONS QUEUE & ULTRON ALERT RESOLUTION
   ========================================================================== */

function getDecisionCounts() {
  const open = state.decisions.filter((d) => !d.resolved);
  return {
    total: open.length,
    blocking: open.filter((d) => d.severity === 'blocking').length,
    waiting: open.filter((d) => d.severity === 'waiting').length,
    fyi: open.filter((d) => d.severity === 'fyi').length,
  };
}

function syncUltronState() {
  const releaseGate = state.decisions.find((d) => d.id === 'dec-release-gate');
  state.ultronResolved = Boolean(releaseGate?.resolved);
  missionCore?.setUltronResolved?.(state.ultronResolved);

  const wing = document.getElementById('panel-decisions');
  wing?.classList.toggle('has-blocking', !state.ultronResolved && getDecisionCounts().blocking > 0);
}

function renderDecisionsWing() {
  const counts = getDecisionCounts();
  const navBadge = document.getElementById('nav-decisions-count');
  const ringText = document.querySelector('#decisions-ring .ring-meter-text');
  const ringArc = document.querySelector('#decisions-ring .ring-arc');
  const summary = document.getElementById('decisions-summary');
  const pills = document.getElementById('decision-filter-pills');
  const list = document.getElementById('decision-list');

  if (navBadge) {
    navBadge.textContent = String(counts.total);
    navBadge.classList.toggle('is-clear', counts.total === 0);
  }
  if (ringText) ringText.textContent = String(counts.total);
  if (ringArc) {
    const dash = Math.round((counts.total / state.decisions.length) * 125.66);
    ringArc.setAttribute('stroke-dasharray', `${dash} 125.66`);
    ringArc.classList.toggle('ring-arc-alert', counts.blocking > 0);
    ringArc.classList.toggle('ring-arc-go', counts.blocking === 0);
  }
  if (summary) summary.textContent = `${counts.blocking}\u00A0blocking · ${counts.waiting}\u00A0waiting · ${counts.fyi}\u00A0FYI`;

  if (pills) {
    const labels = {
      all: `All ${counts.total}`,
      blocking: `Blocking ${counts.blocking}`,
      waiting: `Waiting ${counts.waiting}`,
      fyi: `FYI ${counts.fyi}`,
    };
    pills.querySelectorAll('[data-decision-filter]').forEach((btn) => {
      const key = btn.dataset.decisionFilter;
      btn.textContent = labels[key] || btn.textContent;
      const active = state.decisionFilter === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  if (!list) return;
  const filtered = state.decisions.filter((d) =>
    state.decisionFilter === 'all' ? true : d.severity === state.decisionFilter
  );

  if (!filtered.length) {
    list.innerHTML = `
      <div class="empty-inline">
        <span>No decisions in this filter.</span>
        <button type="button" class="btn-ghost hud-btn-xs" data-action="reset-decision-filter">Show all decisions</button>
      </div>
    `;
    return;
  }

  list.innerHTML = filtered
    .map((d) => {
      const isExpanded = d.severity === 'blocking' || d.id === state.selectedDecisionId;
      return `
        <article
          class="decision-card severity-${escapeHtml(d.severity)} ${d.resolved ? 'is-resolved' : ''} ${d.id === state.selectedDecisionId ? 'is-highlighted' : ''}"
          data-decision-id="${escapeHtml(d.id)}"
        >
          <div class="decision-card-head">
            <span class="decision-badge">${escapeHtml(d.badge)}</span>
            <span class="decision-source">${escapeHtml(d.source)}</span>
            <span class="decision-age">${escapeHtml(d.age)}</span>
          </div>
          <h3 class="decision-title">${escapeHtml(d.title)}</h3>
          <p class="decision-summary">${escapeHtml(d.summary)}</p>
          ${
            isExpanded
              ? `<div class="decision-meta-rows">
                  <div><strong>Scope:</strong> ${escapeHtml(d.scope)}</div>
                  <div><strong>Blocks:</strong> ${escapeHtml(d.blocks)}</div>
                  <div><strong>Verifier:</strong> ${escapeHtml(d.verifier)}</div>
                </div>`
              : ''
          }
          <div class="decision-actions">
            ${
              d.resolved
                ? `<span class="decision-resolved-pill">✓ Approved (simulated)</span>
                   <button type="button" class="btn-ghost hud-btn-xs" data-action="reopen-decision" data-decision-id="${escapeHtml(d.id)}">Undo</button>`
                : `<button type="button" class="${
                    d.severity === 'blocking'
                      ? 'btn-primary'
                      : d.severity === 'waiting'
                      ? 'btn-glass-secondary'
                      : 'btn-ghost'
                  } hud-btn-xs" data-action="approve-decision" data-decision-id="${escapeHtml(d.id)}">${escapeHtml(d.actionLabels?.primary || 'Approve')}</button>
                   <button type="button" class="btn-ghost hud-btn-xs" data-action="review-scope" data-decision-id="${escapeHtml(d.id)}">${escapeHtml(d.actionLabels?.secondary || 'Review scope')}</button>`
            }
          </div>
        </article>
      `;
    })
    .join('');

  tetherLayer?.update?.();
}

function approveDecision(id) {
  const dec = state.decisions.find((d) => d.id === id);
  if (!dec) return;
  dec.resolved = true;
  syncUltronState();
  renderDecisionsWing();
  renderFocusBar();
  archifyPipelines?.render?.();
  if (state.activeView !== 'engine') {
    companionViews?.renderView?.(state.activeView);
  }

  if (id === 'dec-release-gate') {
    showToast('Simulated approval applied — V-3 cleared');
  } else {
    showToast(`Simulated action applied: ${dec.title}`);
  }
}

function reopenDecision(id) {
  const dec = state.decisions.find((d) => d.id === id);
  if (!dec) return;
  dec.resolved = false;
  syncUltronState();
  renderDecisionsWing();
  renderFocusBar();
  archifyPipelines?.render?.();
  if (state.activeView !== 'engine') {
    companionViews?.renderView?.(state.activeView);
  }
  showToast(`Restored ${dec.title} to pending queue`);
}

function resetSimulation() {
  state.decisions = clone(DECISIONS);
  state.decisionFilter = 'all';
  state.selectedDecisionId = DECISIONS[0]?.id || 'dec-release-gate';
  state.activeTick = FLIGHT_RECORDER_TICKS.length - 1;
  stopFlightPlayback();
  syncUltronState();
  renderDecisionsWing();
  missionCore?.setTickIndex?.(state.activeTick, { playing: false });
  renderFocusBar();
  archifyPipelines?.render?.();
  if (state.activeView !== 'engine') {
    companionViews?.renderView?.(state.activeView);
  }
  tetherLayer?.update?.();
  showToast('Simulation reset to initial Release 0.9 alert state');
}

/* ==========================================================================
   FLIGHT RECORDER SCRUB & PLAYBACK
   ========================================================================== */

function stopFlightPlayback() {
  state.isPlaying = false;
  clearInterval(state.playTimer);
  state.playTimer = null;
  missionCore?.setPlaying?.(false);
}

function toggleFlightPlayback() {
  if (state.isPlaying) {
    stopFlightPlayback();
    return;
  }
  state.isPlaying = true;
  if (state.activeTick >= FLIGHT_RECORDER_TICKS.length - 1) {
    state.activeTick = 0;
  }
  missionCore?.setTickIndex?.(state.activeTick, { playing: true });
  renderFocusBar();

  state.playTimer = setInterval(() => {
    if (state.activeTick >= FLIGHT_RECORDER_TICKS.length - 1) {
      stopFlightPlayback();
      return;
    }
    state.activeTick += 1;
    missionCore?.setTickIndex?.(state.activeTick, { playing: true });
    renderFocusBar();
  }, 240);
}

function scrubFlightTick(idx) {
  stopFlightPlayback();
  state.activeTick = Math.max(0, Math.min(FLIGHT_RECORDER_TICKS.length - 1, idx));
  missionCore?.setTickIndex?.(state.activeTick, { playing: false });
  renderFocusBar();
  tetherLayer?.update?.();
}

/* ==========================================================================
   COMMAND PALETTE (⌘K)
   ========================================================================== */

function getCommandItems() {
  const q = state.cmdQuery.trim().toLowerCase();
  const items = [
    { kind: 'View', label: 'Mission Core · Spatial Engine', meta: '3D core, tethers & wings', run: () => switchView('engine') },
    { kind: 'View', label: 'Pipelines · Archify DAG', meta: 'Scroll to Pipelines deck', run: () => switchView('pipelines') },
    { kind: 'View', label: 'Harnesses · Workspace', meta: '8 canonical harnesses', run: () => switchView('harnesses') },
    { kind: 'View', label: 'Decisions & warnings', meta: `${getDecisionCounts().total} pending`, run: () => switchView('decisions') },
    { kind: 'View', label: 'Fleet telemetry', meta: 'All harnesses table', run: () => switchView('telemetry') },
    { kind: 'View', label: '2-layer autonomy', meta: 'Build vs Verify governance', run: () => switchView('autonomy') },
    ...HARNESSES.map((h) => ({
      kind: 'Harness',
      label: `${h.name} · ${h.role}`,
      meta: `${statusLabel(h.status)} · ${h.activeFile}`,
      run: () => {
        switchView('engine');
        selectHarness(h.id);
      },
    })),
    ...ROOT_PLANS.map((p) => ({
      kind: 'Plan',
      label: p.name,
      meta: `${p.summary} · ${p.statusLabel}`,
      run: () => {
        state.activePlanId = p.id;
        archifyPipelines?.render?.();
        switchView('pipelines');
      },
    })),
  ];

  return items.filter(
    (item) =>
      !q ||
      item.label.toLowerCase().includes(q) ||
      item.meta.toLowerCase().includes(q) ||
      item.kind.toLowerCase().includes(q)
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
      >
        <span class="sim-chip">${escapeHtml(item.kind)}</span>
        <span>
          <div><strong>${escapeHtml(item.label)}</strong></div>
          <div class="harness-ctx">${escapeHtml(item.meta)}</div>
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
  if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
  else dlg.setAttribute('open', 'open');
  requestAnimationFrame(() => input?.focus());
}

function closeCommandPalette() {
  const dlg = document.getElementById('cmd-palette');
  if (!dlg) return;
  if (typeof dlg.close === 'function' && dlg.open) dlg.close();
  else dlg.removeAttribute('open');
}

/* ==========================================================================
   WIRE EVENTS & BOOTSTRAP
   ========================================================================== */

function wireEvents() {
  document.querySelectorAll('.nav-tab[data-nav-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.navTab));
  });

  document.getElementById('btn-reduced-motion')?.addEventListener('click', () => {
    state.reducedMotion = !state.reducedMotion;
    syncA11yModes();
    showToast(state.reducedMotion ? 'Reduced motion enabled' : 'Reduced motion disabled');
  });

  document.getElementById('btn-high-contrast')?.addEventListener('click', () => {
    state.highContrast = !state.highContrast;
    syncA11yModes();
    showToast(state.highContrast ? 'High contrast enabled' : 'High contrast disabled');
  });

  document.getElementById('btn-search-trigger')?.addEventListener('click', openCommandPalette);
  document.getElementById('btn-open-telemetry')?.addEventListener('click', () => switchView('telemetry'));
  document.getElementById('btn-open-decisions')?.addEventListener('click', () => switchView('decisions'));
  document.getElementById('btn-scroll-pipelines')?.addEventListener('click', () => switchView('pipelines'));
  document.getElementById('btn-reset-sim')?.addEventListener('click', resetSimulation);

  document.getElementById('harness-search')?.addEventListener('input', (e) => {
    state.harnessQuery = e.target.value;
    renderHarnessesRoster();
    tetherLayer?.update?.();
  });

  const rosterScroll = document.querySelector('.roster-scroll');
  rosterScroll?.addEventListener('click', (e) => {
    const clearBtn = e.target.closest('[data-action="clear-harness-search"]');
    if (clearBtn) {
      state.harnessQuery = '';
      const input = document.getElementById('harness-search');
      if (input) input.value = '';
      renderHarnessesRoster();
      return;
    }
    const row = e.target.closest('.harness-row[data-harness-id]');
    if (row) {
      const id = row.dataset.harnessId;
      state.pinnedPopoverHarnessId = state.pinnedPopoverHarnessId === id ? null : id;
      selectHarness(id);
    }
  });
  rosterScroll?.addEventListener('mouseover', (e) => {
    const row = e.target.closest('.harness-row[data-harness-id]');
    setHoveredHarness(row ? row.dataset.harnessId : null);
  });
  rosterScroll?.addEventListener('mouseleave', () => setHoveredHarness(null));

  document.getElementById('decision-filter-pills')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-decision-filter]');
    if (!btn) return;
    state.decisionFilter = btn.dataset.decisionFilter;
    renderDecisionsWing();
  });

  const decisionList = document.getElementById('decision-list');
  decisionList?.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      const action = actionBtn.dataset.action;
      const decId = actionBtn.dataset.decisionId;
      if (action === 'approve-decision') approveDecision(decId);
      else if (action === 'reopen-decision') reopenDecision(decId);
      else if (action === 'reset-decision-filter') {
        state.decisionFilter = 'all';
        renderDecisionsWing();
      } else if (action === 'review-scope') {
        const dec = state.decisions.find((d) => d.id === decId);
        state.selectedDecisionId = decId;
        renderDecisionsWing();
        if (dec?.linkedDagNodeId) archifyPipelines?.highlightNode?.(dec.linkedDagNodeId);
        switchView('pipelines');
        showToast(`Highlighting ${dec?.linkedDagNodeId || 'gate'} in Pipelines`);
      }
      return;
    }
    const card = e.target.closest('.decision-card[data-decision-id]');
    if (card) {
      state.selectedDecisionId = card.dataset.decisionId;
      renderDecisionsWing();
    }
  });

  decisionList?.addEventListener('mouseover', (e) => {
    const card = e.target.closest('.decision-card[data-decision-id]');
    state.hoveredDecisionId = card ? card.dataset.decisionId : null;
    tetherLayer?.update?.();
  });
  decisionList?.addEventListener('mouseleave', () => {
    state.hoveredDecisionId = null;
    tetherLayer?.update?.();
  });

  document.getElementById('core-focus-popover')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'open-selected-workspace') switchView('harnesses');
    else if (btn.dataset.action === 'focus-collision') {
      selectHarness('codex');
      showToast('Collision watch: Codex + OpenCode in src/checkout/CheckoutPage.tsx');
    }
  });

  // Command palette keys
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
    const target = getCommandItems()[Number(row.dataset.cmdIdx)];
    if (target) {
      closeCommandPalette();
      target.run();
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (e.shiftKey) {
        document.getElementById('harness-search')?.focus();
      } else {
        openCommandPalette();
      }
    } else if (
      e.key === '/' &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '')
    ) {
      e.preventDefault();
      switchView('engine');
      document.getElementById('harness-search')?.focus();
    } else if (e.key === 'Escape') {
      if (state.pinnedPopoverHarnessId || state.hoveredHarnessId) {
        state.pinnedPopoverHarnessId = null;
        state.hoveredHarnessId = null;
        renderHarnessPopover();
        tetherLayer?.update?.();
      }
      closeCommandPalette();
    }
  });

  // Scroll-spy for top Liquid Glass nav between Engine and Pipelines
  const syncScrollSpy = () => {
    if (state.activeView !== 'engine') return;
    const pipeSec = document.getElementById('section-pipelines');
    if (!pipeSec) return;
    const rect = pipeSec.getBoundingClientRect();
    const inPipelines = rect.top <= window.innerHeight * 0.48;
    const activeTab = inPipelines ? 'pipelines' : 'engine';
    document.body.dataset.tab = activeTab;
    document.querySelectorAll('.nav-tab[data-nav-tab]').forEach((btn) => {
      const match = btn.dataset.navTab === activeTab;
      btn.classList.toggle('is-active', match);
      if (match) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', syncScrollSpy, { passive: true });
}

function init() {
  missionCore = createMissionCore({
    viewportEl: document.getElementById('core-viewport'),
    canvas3d: document.getElementById('core-3d-canvas'),
    canvasShader: document.getElementById('jarvis-shader-canvas'),
    constellationEl: document.getElementById('repo-constellation'),
    overlayEl: document.getElementById('core-orbit-overlay'),
    fallbackEl: document.getElementById('core-webgl-fallback'),
    harnesses: HARNESSES,
    constellation: REPO_CONSTELLATION,
    ticks: FLIGHT_RECORDER_TICKS,
    onSelectHarness: (id) => selectHarness(id),
    onHoverHarness: (id) => setHoveredHarness(id),
    onSelectStar: (starId) => {
      const star = REPO_CONSTELLATION.clusters.flatMap((c) => c.stars).find((s) => s.id === starId);
      if (star) {
        state.hoveredStarHarnesses = star.activeHarnesses;
        if (star.activeHarnesses[0]) selectHarness(star.activeHarnesses[0]);
        showToast(`${star.path} · active: ${star.activeHarnesses.join(', ')}`);
      }
    },
    onSelectGate: (gateId) => {
      const activePlan = ROOT_PLANS.find((p) => p.id === state.activePlanId) || ROOT_PLANS[0];
      let matchedNodeId = null;
      for (const ph of activePlan?.dag?.phases || []) {
        for (const w of ph.workers || []) {
          if (w.verifier?.gateCode === gateId) matchedNodeId = w.verifier.id;
        }
      }
      if (matchedNodeId) archifyPipelines?.highlightNode?.(matchedNodeId);
      showToast(`Gate ${gateId} selected — inspect paired verifier in Pipelines`);
      switchView('pipelines');
    },
    onScrubTick: scrubFlightTick,
    onTogglePlay: toggleFlightPlayback,
    onFrame: () => tetherLayer?.update?.(),
  });

  tetherLayer = createTetherLayer(document.getElementById('tether-layer'), {
    getProjectedNodes: () => missionCore?.getProjectedNodes?.() || new Map(),
    getState: () => state,
  });

  archifyPipelines = initArchifyPipelines({
    state,
    onSelectHarness: (id) => selectHarness(id),
    onSelectPlan: (planId) => {
      state.activePlanId = planId;
      archifyPipelines?.render?.();
    },
    onApproveDecision: approveDecision,
    onReopenDecision: reopenDecision,
    onSwitchView: switchView,
    onFocusCore: (harnessId) => {
      if (harnessId) selectHarness(harnessId);
      switchView('engine');
    },
    onToast: showToast,
  });

  companionViews = initCompanionViews({
    state,
    onSwitchView: switchView,
    onSelectHarness: (id) => selectHarness(id),
    onApproveDecision: approveDecision,
    onReopenDecision: reopenDecision,
    onResetSimulation: resetSimulation,
    onFocusCore: (harnessId) => {
      if (harnessId) selectHarness(harnessId);
      switchView('engine');
    },
    onInspectDagNode: (nodeId) => {
      if (nodeId) archifyPipelines?.highlightNode?.(nodeId);
      switchView('pipelines');
    },
    onToast: showToast,
  });

  renderHarnessesRoster();
  renderDecisionsWing();
  renderFocusBar();
  syncUltronState();
  syncA11yModes();
  wireEvents();
  requestAnimationFrame(() => tetherLayer?.update?.());

  window.__VETAOS_ENGINE__ = {
    state,
    selectHarness,
    switchView,
    approveDecision,
    reopenDecision,
    resetSimulation,
    scrubFlightTick,
    missionCore,
    archifyPipelines,
    companionViews,
  };
}

init();
