/* Harness orb. Logo file is unmodified. Ring state is separate.
   Monochrome marks sit on a light disc so the official black stays readable. */
(function (global) {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  // Demo fixture model names, not live runtime telemetry.
  global.VetaKnowledgeSnapshotDate = '2026-11-27';
  var HARNESSES = [
    { id: 'claude', name: 'Claude', model: 'Claude Opus', src: 'assets/harness-logos/claude.svg' },
    { id: 'codex', name: 'Codex', model: 'GPT-6.1 Terra', src: 'assets/harness-logos/codex.svg', disc: true },
    { id: 'cursor', name: 'Cursor', model: 'Composer', src: 'assets/harness-logos/cursor.svg', disc: true },
    { id: 'perplexity', name: 'Perplexity', model: 'Sonar Pro', src: 'assets/harness-logos/perplexity.svg' },
    { id: 'gemini', name: 'Gemini', model: 'Gemini 3 Pro', src: 'assets/harness-logos/gemini.svg' },
    { id: 'antigravity', name: 'Antigravity', model: 'Gemini 3 Pro', src: 'assets/harness-logos/antigravity.svg', gap: true },
    { id: 'deepseek', name: 'DeepSeek', model: 'DeepSeek V4', src: 'assets/harness-logos/deepseek.svg' },
    { id: 'grok', name: 'Grok', model: 'Grok 4.7', src: 'assets/harness-logos/grok.svg', disc: true },
    { id: 'opencode', name: 'OpenCode', model: 'Local', src: 'assets/harness-logos/opencode.svg', disc: true },
    { id: 'hermes', name: 'Hermes', model: 'Hermes Agent', src: 'assets/harness-logos/hermes.png' }
  ];

  function canonicalHarnessName(raw) {
    var name = String(raw == null ? '' : raw).trim();
    var aliases = { 'claude code': 'Claude', 'gemini cli': 'Gemini', 'local ollama': 'OpenCode', 'codex cli': 'Codex' };
    return aliases[name.toLowerCase()] || (HARNESSES.find(function (h) { return h.name.toLowerCase() === name.toLowerCase(); }) || {}).name || name;
  }

  function svg(tag, attrs) {
    var node = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }

  function markPx(size) {
    return size >= 64 ? 40 : size <= 20 ? Math.round(size * .625) : 20;
  }

  function statusToOrbState(status) {
    var value = String(status || 'idle').toLowerCase();
    if (['running', 'working', 'thinking'].includes(value)) return 'thinking';
    if (['error', 'failed', 'attention'].includes(value)) return 'error';
    return 'idle';
  }

  function createOrb(harness, status, size) {
    var state = statusToOrbState(status);
    var px = size >= 64 ? 64 : size <= 20 ? size : 32;
    var logo = markPx(px);
    var root = document.createElement('span');
    root.className = 'harness-orb is-' + state + (px === 64 ? ' is-64' : px <= 20 ? ' is-small' : ' is-32');
    if (harness.disc) root.classList.add('has-disc');
    if (String(status).toLowerCase() === 'offline') root.classList.add('is-offline');
    root.style.setProperty('--orb-size', px + 'px');
    root.style.setProperty('--orb-mark-size', logo + 'px');
    root.dataset.harness = harness.id;
    root.dataset.state = state;
    root.dataset.size = String(px);
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', harness.name + ', ' + state + (harness.gap ? ', monogram gap' : '') + (harness.disc ? ', light disc' : ''));

    var ring = svg('svg', { class: 'harness-orb-ring', viewBox: '0 0 48 48', 'aria-hidden': 'true' });
    ring.appendChild(svg('circle', { class: 'harness-orb-track', cx: '24', cy: '24', r: '18' }));
    ring.appendChild(svg('circle', { class: 'harness-orb-arc', cx: '24', cy: '24', r: '18' }));

    var disc = document.createElement('span');
    disc.className = 'harness-orb-disc';
    disc.setAttribute('aria-hidden', 'true');

    var mark = document.createElement('img');
    mark.className = 'harness-orb-mark';
    mark.src = harness.src;
    mark.alt = '';
    mark.width = logo;
    mark.height = logo;
    mark.decoding = 'sync';

    root.appendChild(ring);
    root.appendChild(disc);
    root.appendChild(mark);
    return root;
  }

  function mountGallery(host, size) {
    var px = size || 64;
    var states = ['idle', 'thinking', 'error'];
    states.forEach(function (state) {
      var row = document.createElement('div');
      row.className = 'row';
      row.dataset.orbState = state;
      HARNESSES.forEach(function (harness) {
        var cell = document.createElement('div');
        cell.className = 'cell';
        cell.appendChild(createOrb(harness, state, px));
        var cap = document.createElement('span');
        cap.className = 'harness-orb-name';
        cap.textContent = harness.name;
        cell.appendChild(cap);
        row.appendChild(cell);
      });
      host.appendChild(row);
    });
  }

  global.VetaOrbs = { harnesses: HARNESSES, canonicalHarnessName: canonicalHarnessName, statusToOrbState: statusToOrbState, createOrb: createOrb, mountGallery: mountGallery };
}(window));
