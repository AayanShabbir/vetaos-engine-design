/* Harness orb. Logo file is unmodified. Ring state is separate. */
(function (global) {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  var HARNESSES = [
    { id: 'claude', name: 'Claude', src: 'assets/harness-logos/claude.svg' },
    { id: 'codex', name: 'Codex', src: 'assets/harness-logos/codex.svg' },
    { id: 'cursor', name: 'Cursor', src: 'assets/harness-logos/cursor.svg' },
    { id: 'perplexity', name: 'Perplexity', src: 'assets/harness-logos/perplexity.svg' },
    { id: 'gemini', name: 'Gemini', src: 'assets/harness-logos/gemini.svg' },
    { id: 'antigravity', name: 'Antigravity', src: 'assets/harness-logos/antigravity.svg', gap: true },
    { id: 'deepseek', name: 'DeepSeek', src: 'assets/harness-logos/deepseek.svg' },
    { id: 'grok', name: 'Grok', src: 'assets/harness-logos/grok.svg' },
    { id: 'opencode', name: 'OpenCode', src: 'assets/harness-logos/opencode.svg' },
    { id: 'hermes', name: 'Hermes', src: 'assets/harness-logos/hermes.png' }
  ];

  function svg(tag, attrs) {
    var node = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }

  function createOrb(harness, state) {
    var root = document.createElement('span');
    root.className = 'harness-orb is-' + state;
    root.dataset.harness = harness.id;
    root.dataset.state = state;
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', harness.name + ', ' + state + (harness.gap ? ', monogram gap' : ''));

    var ring = svg('svg', { class: 'harness-orb-ring', viewBox: '0 0 48 48', 'aria-hidden': 'true' });
    ring.appendChild(svg('circle', { class: 'harness-orb-track', cx: '24', cy: '24', r: '18' }));
    ring.appendChild(svg('circle', { class: 'harness-orb-arc', cx: '24', cy: '24', r: '18' }));

    var mark = document.createElement('img');
    mark.className = 'harness-orb-mark';
    mark.src = harness.src;
    mark.alt = '';
    mark.width = 22;
    mark.height = 22;

    root.appendChild(ring);
    root.appendChild(mark);
    return root;
  }

  function mountGallery(host) {
    var states = ['idle', 'thinking', 'error'];
    states.forEach(function (state) {
      var row = document.createElement('div');
      row.className = 'row';
      row.dataset.orbState = state;
      HARNESSES.forEach(function (harness) {
        var cell = document.createElement('div');
        cell.className = 'cell';
        cell.appendChild(createOrb(harness, state));
        var cap = document.createElement('span');
        cap.className = 'harness-orb-name';
        cap.textContent = harness.name;
        cell.appendChild(cap);
        row.appendChild(cell);
      });
      host.appendChild(row);
    });
  }

  global.VetaOrbs = { harnesses: HARNESSES, createOrb: createOrb, mountGallery: mountGallery };
}(window));
