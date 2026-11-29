#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const REPO = path.resolve(__dirname, '..');
const INDEX_HTML = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const PIPELINES_CSS = fs.readFileSync(path.join(REPO, 'styles/r18-engine-pipelines.css'), 'utf8');
const ENGINE_CSS = fs.readFileSync(path.join(REPO, 'styles/engine.css'), 'utf8');

function test(name, fn) {
  try {
    fn();
    console.log(`PASS [${name}]`);
  } catch (err) {
    console.error(`FAIL [${name}]`);
    console.error(err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}

// Reuse lightweight DOM harness pattern from test_engine_ui.cjs
const { createBrowserEnv, loadScripts, makeEvent } = (() => {
  const src = fs.readFileSync(path.join(__dirname, 'test_engine_ui.cjs'), 'utf8').replace(/^#![^\n]*\n/, '');
  const marker = "test('canonical harness names";
  const prefix = src.slice(0, src.indexOf(marker));
  const m = { exports: {} };
  const fn = new Function('require', '__dirname', '__filename', 'module', 'exports', `${prefix}\nreturn { createBrowserEnv, loadScripts, makeEvent };`);
  return fn(require, __dirname, path.join(__dirname, 'test_engine_ui.cjs'), m, m.exports);
})();

function createP9Env(options = {}) {
  const env = createBrowserEnv();
  const { document, window, context } = env;
  window.setInterval = () => 1;
  window.clearInterval = () => {};
  window.setTimeout = setTimeout;
  window.clearTimeout = clearTimeout;
  document.createDocumentFragment = () => {
    const frag = document.createElement('div');
    frag.nodeType = 11;
    return frag;
  };
  if (typeof options.innerWidth === 'number') {
    window.innerWidth = options.innerWidth;
  }
  const captureListeners = new Map();
  const bubbleListeners = new Map();
  const origAdd = document.addEventListener.bind(document);
  document.addEventListener = (type, fn, opts) => {
    const capture = Boolean(opts === true || (opts && opts.capture));
    const map = capture ? captureListeners : bubbleListeners;
    if (!map.has(type)) map.set(type, []);
    map.get(type).push(fn);
    origAdd(type, fn, opts);
  };
  document.dispatchEvent = (ev) => {
    let immediateStopped = false;
    const origImmediate = ev.stopImmediatePropagation;
    ev.stopImmediatePropagation = () => {
      immediateStopped = true;
      if (typeof origImmediate === 'function') origImmediate.call(ev);
    };
    for (const fn of (captureListeners.get(ev.type) || [])) {
      if (immediateStopped) break;
      fn(ev);
    }
    for (const fn of (bubbleListeners.get(ev.type) || [])) {
      if (immediateStopped) break;
      fn(ev);
    }
  };
  const loadWithNav = () => {
    const navSrc = fs.readFileSync(path.join(REPO, 'js/nav.js'), 'utf8');
    vm.runInContext(navSrc, context, { filename: 'js/nav.js' });
    loadScripts(context);
  };
  return { ...env, loadWithNav };
}

test('P9-01_no_hardcoded_capsule_or_frame_offsets_and_zoom_controls_exist', () => {
  assert.doesNotMatch(PIPELINES_CSS, /\bleft:\s*384px\b/, 'r18-engine-pipelines.css must not hardcode left: 384px');
  assert.doesNotMatch(PIPELINES_CSS, /\bright:\s*432px\b/, 'r18-engine-pipelines.css must not hardcode right: 432px');
  assert.doesNotMatch(PIPELINES_CSS, /\bright:\s*40px\b/, 'r18-engine-pipelines.css must not hardcode right: 40px');
  assert.doesNotMatch(PIPELINES_CSS, /\bleft:\s*392px\b/, 'r18-engine-pipelines.css must not hardcode left: 392px');
  assert.doesNotMatch(PIPELINES_CSS, /\bbottom:\s*88px\b/, 'r18-engine-pipelines.css must not hardcode bottom: 88px');

  const pipelineEngineSection = ENGINE_CSS.slice(ENGINE_CSS.indexOf('8. TAB 2: PIPELINES'));
  assert.doesNotMatch(pipelineEngineSection, /\bleft:\s*384px;\s*right:\s*368px\b/, 'engine.css must not hardcode DAG frame bounds');

  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const canvas = document.getElementById('pipeline-flow-canvas');
  const legend = document.getElementById('pipeline-stage-legend');
  const utilityBar = document.getElementById('pipeline-utility-bar');
  const zoomIn = document.getElementById('btn-pipeline-zoom-in');
  const zoomOut = document.getElementById('btn-pipeline-zoom-out');
  const fitBtn = document.getElementById('btn-pipeline-fit');
  const readout = document.getElementById('pipeline-zoom-readout');

  assert.ok(legend && canvas.querySelector('#pipeline-stage-legend'), 'Legend must live inside DAG frame');
  assert.ok(utilityBar && canvas.querySelector('#pipeline-utility-bar'), 'Zoom/center bar must live inside DAG frame');
  assert.ok(!utilityBar.querySelector('#pipeline-stage-legend'), 'Legend must be separate from bottom-right zoom bar');
  assert.ok(zoomIn && zoomIn.getAttribute('data-graph-action') === 'zoom-in', 'Zoom-in button required');
  assert.ok(zoomOut && zoomOut.getAttribute('data-graph-action') === 'zoom-out', 'Zoom-out button required');
  assert.ok(fitBtn && fitBtn.getAttribute('data-graph-action') === 'fit', 'Center button required');

  const initialScale = context.window.__vetaPipelines.getState().viewport.scale;
  const initialReadout = readout.textContent;
  zoomIn.click();
  const zoomedInScale = context.window.__vetaPipelines.getState().viewport.scale;
  assert.ok(zoomedInScale > initialScale, `zoom-in must increase scale (${zoomedInScale} > ${initialScale})`);
  assert.notEqual(readout.textContent, initialReadout, 'zoom readout must change on zoom-in');

  zoomOut.click();
  zoomOut.click();
  const zoomedOutScale = context.window.__vetaPipelines.getState().viewport.scale;
  assert.ok(zoomedOutScale < zoomedInScale, 'zoom-out must decrease scale');

  fitBtn.click();
  const refitScale = context.window.__vetaPipelines.getState().viewport.scale;
  assert.ok(Math.abs(refitScale - initialScale) < 0.01, `fit must restore initial scale (${refitScale} vs ${initialScale})`);
});

test('P9-02_workspace_row_wrap_no_ellipsis_and_preserved_selection', () => {
  assert.match(PIPELINES_CSS, /\.pipeline-ws-name[\s\S]*?white-space:\s*normal/, 'workspace names must wrap on natural spaces');
  assert.match(PIPELINES_CSS, /\.pipeline-ws-name[\s\S]*?text-overflow:\s*clip/, 'workspace names must not use ellipsis');
  assert.match(PIPELINES_CSS, /\.pipeline-ws-top[\s\S]*?gap:\s*8px/, 'workspace name-to-status gap must be 8px');

  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const api = context.window.__vetaPipelines;
  api.selectTask('demo-t05');
  assert.equal(api.getState().selectedTaskId, 'demo-t05');

  // Re-selecting the same workspace preserves unchanged selected task id
  api.selectWorkspace('demo-ws-observatory');
  assert.equal(api.getState().selectedTaskId, 'demo-t05', 'unchanged workspace must preserve selectedTaskId');

  // Switching mode to live and back preserves selectedTaskId
  document.getElementById('btn-mode-live').click();
  document.getElementById('btn-mode-demo').click();
  assert.equal(api.getState().selectedTaskId, 'demo-t05', 'Snapshot->Live->Snapshot must preserve selectedTaskId');
});

test('P9-03_compact_inspector_escape_capture_inert_and_keyboard_pulse', () => {
  const { window, document, context, loadWithNav } = createP9Env();
  loadWithNav();

  // Switch to Engine -> Pipelines
  document.getElementById('domain-btn-engine').click();
  document.getElementById('tab-btn-pipelines').click();

  const inspector = document.getElementById('pipeline-task-inspector');
  const body = document.getElementById('pipeline-inspector-body');
  const toggle = document.getElementById('btn-toggle-pipeline-inspector');

  assert.equal(toggle.getAttribute('aria-controls'), 'pipeline-inspector-body');
  assert.equal(inspector.getAttribute('data-collapsed'), 'true');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(body.hasAttribute('inert'), true, 'collapsed inspector body must be inert');
  assert.equal(body.hidden, true, 'collapsed inspector body must be hidden');

  // Keyboard Enter on right-hand node demo-t07 activates node, opens inspector, and pulses
  let pulseCount = 0;
  let focusedEl = null;
  toggle.focus = () => { focusedEl = toggle; };
  const t07 = document.querySelector('#pipeline-svg [data-task-node="demo-t07"]');
  const pulseEl = t07.querySelector('.pipeline-node-pulse');
  pulseEl.animate = () => { pulseCount += 1; return { cancel() {} }; };

  const enterEvt = makeEvent('keydown', { key: 'Enter', bubbles: true });
  let prevented = false;
  enterEvt.preventDefault = () => { prevented = true; };
  t07.dispatchEvent(enterEvt);
  assert.equal(prevented, true);
  assert.equal(inspector.getAttribute('data-collapsed'), 'false');
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(body.hasAttribute('inert'), false);
  assert.equal(document.getElementById('pipeline-task-title').textContent, 'phase: Release Signoff');
  assert.equal(pulseCount, 1, 'Enter on node must trigger selection pulse');

  // Escape once in compact mode (<1600) closes inspector, stays in Pipelines, focuses toggle
  const escEvt = makeEvent('keydown', { key: 'Escape', bubbles: true });
  let escStopped = false;
  let escImmediateStopped = false;
  escEvt.preventDefault = () => {};
  escEvt.stopPropagation = () => { escStopped = true; };
  escEvt.stopImmediatePropagation = () => { escImmediateStopped = true; };
  document.dispatchEvent(escEvt);

  assert.equal(inspector.getAttribute('data-collapsed'), 'true', 'Escape closes open compact inspector');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(body.hasAttribute('inert'), true, 'Escape collapse must make hidden controls inert');
  assert.equal(focusedEl, toggle, 'Escape must focus toggle');
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-domain'), 'engine', 'First Escape must stay in Engine/Pipelines');
  assert.equal(escStopped && escImmediateStopped, true, 'Escape must stop propagation before shell handler');

  // Second Escape when closed must NOT be consumed by Pipelines and must exit Engine
  const escEvt2 = makeEvent('keydown', { key: 'Escape', bubbles: true });
  let esc2Stopped = false;
  escEvt2.stopPropagation = () => { esc2Stopped = true; };
  escEvt2.stopImmediatePropagation = () => { esc2Stopped = true; };
  document.dispatchEvent(escEvt2);
  assert.equal(esc2Stopped, false, 'Closed inspector must not consume Escape');
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-domain'), 'life', 'Second Escape must hand off to shell');

  // Re-enter Pipelines, open inspector, verify zoom is not reset by selecting another node when inspector is already open
  document.getElementById('domain-btn-engine').click();
  document.getElementById('tab-btn-pipelines').click();
  toggle.click();
  document.getElementById('btn-pipeline-zoom-in').click();
  const zoomedScale = context.window.__vetaPipelines.getState().viewport.scale;
  document.querySelector('#pipeline-svg [data-task-node="demo-t02"]').click();
  assert.equal(context.window.__vetaPipelines.getState().viewport.scale, zoomedScale, 'Unrelated node click with open inspector must not reset zoom');
});

test('P9-04_coalesced_render_120ms_entrance_and_reduced_motion', () => {
  const { window, document, context } = createBrowserEnv();
  // Capture rAF callbacks instead of running synchronously so we can test coalescing
  const rafQueue = [];
  let rafId = 1;
  window.requestAnimationFrame = (fn) => { rafQueue.push({ id: rafId++, fn }); return rafId - 1; };
  context.requestAnimationFrame = window.requestAnimationFrame;
  window.cancelAnimationFrame = (id) => {
    const idx = rafQueue.findIndex((item) => item.id === id);
    if (idx !== -1) rafQueue.splice(idx, 1);
  };
  context.cancelAnimationFrame = window.cancelAnimationFrame;

  loadScripts(context);
  // Drain boot rAFs
  while (rafQueue.length) rafQueue.shift().fn(16);

  const svg = document.getElementById('pipeline-svg');
  const animCalls = [];
  let cancelledCount = 0;
  svg.animate = (keyframes, opts) => {
    animCalls.push({ keyframes, opts });
    return {
      cancel() { cancelledCount += 1; },
      onfinish: null,
      oncancel: null
    };
  };

  // Trigger 3 rapid workspace switches in the same frame -> coalesced into 1 render
  const api = context.window.__vetaPipelines;
  api.selectWorkspace('demo-ws-shader');
  api.selectWorkspace('demo-ws-observatory');
  api.selectWorkspace('demo-ws-shader');
  assert.equal(rafQueue.length, 1, 'Rapid changes in a frame must coalesce to one pending render');
  while (rafQueue.length) rafQueue.shift().fn(32);

  assert.equal(api.getState().selectedWorkspaceId, 'demo-ws-shader', 'Last selection wins');
  assert.equal(animCalls.length, 1, 'Coalesced render runs entrance animation once');
  assert.equal(animCalls[0].opts.duration, 120, 'Entrance duration must be 120ms');
  const vpGroup = document.getElementById('pipeline-svg-viewport');
  assert.match(vpGroup.getAttribute('transform'), /^translate\(/, 'SVG zoom coordinate layer keeps zoom transform');

  // Reduced motion: immediate set, no entrance or pulse
  document.documentElement.setAttribute('data-motion', 'reduced');
  const prevAnimCount = animCalls.length;
  api.selectWorkspace('demo-ws-observatory');
  while (rafQueue.length) rafQueue.shift().fn(48);
  assert.equal(animCalls.length, prevAnimCount, 'Reduced motion must skip entrance animation');
});
