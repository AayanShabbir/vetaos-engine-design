/* Shell v2 navigation: menu bar, Dock, Spotlight, Engine full space. */
(function () {
  'use strict';

  var STATIONS = [
    { id: 'life', label: 'Life', color: '#0A84FF' },
    { id: 'school', label: 'School', color: '#FF9F0A' },
    { id: 'fitness', label: 'Fitness', color: '#FF375F' },
    { id: 'money', label: 'Money', color: '#30D158' },
    { id: 'knowledge', label: 'Knowledge', color: '#BF5AF2' },
    { id: 'engine', label: 'Engine', color: '#1C1C1E' },
    { id: 'settings', label: 'Settings', color: '#8E8E93' }
  ];

  var ASKS = {
    life: ['Triage all urgent tasks', 'Open School Brightspace', 'Focus Lumbar EDITH zone'],
    school: ['Switch Brightspace to PHYS 131', 'Switch Brightspace to CHEM 107', 'Send urgent coursework to Life Spine'],
    fitness: ['Focus Lumbar (72% caution)', 'Log +40g Protein', 'Sync Hevy routines'],
    money: ['Mass organize Money Long Bias', 'Check Papertrade :8768 & $5 cap', 'Open Life Spine'],
    knowledge: ['Switch to Knowledge Graph :8094', 'Switch to Abilities :8092', 'Open Olympus Console'],
    engine: ['Show Pipelines DAG', 'Inspect Fleet harnesses', 'Go back to Life Spine'],
    settings: ['Open Life', 'Open Engine', 'Ask about this station']
  };
  var previousStation = 'life';
  var spotlightOpen = false;

  function shell() {
    return window.__vetaTabs || window.__vetaShell;
  }

  function currentDomain() {
    var api = shell();
    return api && api.activeDomain ? api.activeDomain : 'life';
  }

  function go(id) {
    var api = shell();
    if (!api || typeof api.selectVetaDomain !== 'function') return;
    if (id !== 'engine') previousStation = currentDomain() === 'engine' ? previousStation : currentDomain();
    if (id === 'engine' && currentDomain() !== 'engine') {
      previousStation = currentDomain();
    }
    api.selectVetaDomain(id);
    sync();
  }

  function leaveEngine() {
    go(previousStation && previousStation !== 'engine' ? previousStation : 'life');
  }

  var STATION_MENUS = {
    life: [
      { id: 'today', label: 'Today', selector: '#panel-life [data-testid="life-tab-today"]' },
      { id: 'week', label: 'Week', selector: '#panel-life [data-testid="life-tab-week"]' },
      { id: 'goals', label: 'Goals', selector: '#panel-life [data-testid="life-tab-goals"]' }
    ],
    school: [
      { id: 'board', label: 'Board', selector: '#panel-school [data-testid="school-tab-board"]' },
      { id: 'calendar', label: 'Calendar', selector: '#panel-school [data-testid="school-tab-calendar"]' },
      { id: 'courses', label: 'Courses', selector: '#panel-school [data-testid="school-tab-courses"]' }
    ],
    fitness: [
      { id: 'summary', label: 'Summary', selector: '#panel-fitness [data-testid="fitness-tab-summary"]' },
      { id: 'workouts', label: 'Workouts', selector: '#panel-fitness [data-testid="fitness-tab-workouts"]' },
      { id: 'trends', label: 'Trends', selector: '#panel-fitness [data-testid="fitness-tab-trends"]' }
    ],
    money: [
      { id: 'stocks', label: 'Stocks', selector: '#panel-money [data-testid="money-tab-stocks"]' },
      { id: 'budget', label: 'Budget', selector: '#panel-money [data-testid="money-tab-budget"]' },
      { id: 'paper', label: 'Paper trade', selector: '#panel-money [data-testid="money-tab-paper"]' }
    ],
    knowledge: [
      { id: 'graph', label: 'Graph', selector: '#panel-knowledge [data-testid="knowledge-tab-graph"]' },
      { id: 'outline', label: 'Outline', selector: '#panel-knowledge [data-testid="knowledge-tab-outline"]' },
      { id: 'properties', label: 'Properties', selector: '#panel-knowledge [data-testid="knowledge-tab-properties"]' }
    ],
    settings: [
      { id: 'general', label: 'General', selector: '#panel-settings [data-settings-page="general"]' },
      { id: 'appearance', label: 'Appearance', selector: '#panel-settings [data-settings-page="appearance"]' },
      { id: 'harnesses', label: 'Harnesses', selector: '#panel-settings [data-settings-page="harnesses"]' },
      { id: 'stations', label: 'Stations', selector: '#panel-settings [data-settings-page="stations"]' }
    ],
    engine: [
      { id: 'orbital', label: 'Map', selector: '#prism-dock [data-v4-tab="orbital"]' },
      { id: 'pipelines', label: 'Pipelines', selector: '#prism-dock [data-v4-tab="pipelines"]' },
      { id: 'fleet', label: 'Fleet', selector: '#prism-dock [data-v4-tab="fleet"]' },
      { id: 'overview', label: 'Overview', selector: '#prism-dock [data-v4-tab="overview"]' },
      { id: 'system', label: 'System', selector: '#prism-dock [data-v4-tab="system"]' }
    ]
  };
  var lastMenuDomain = '';

  function syncMenuWordsState(domain) {
    var nav = document.getElementById('veta-menu-words');
    if (!nav) return;
    var items = STATION_MENUS[domain] || [];
    nav.querySelectorAll('.veta-menu-word').forEach(function (btn, idx) {
      var spec = items[idx];
      if (!spec) return;
      var target = document.querySelector(spec.selector);
      var active = Boolean(target && (
        target.getAttribute('aria-selected') === 'true' ||
        target.getAttribute('aria-current') === 'page' ||
        target.classList.contains('is-active')
      ));
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function renderMenuWords(domain) {
    var nav = document.getElementById('veta-menu-words');
    if (!nav) return;
    if (lastMenuDomain === domain && nav.childElementCount > 0) {
      syncMenuWordsState(domain);
      return;
    }
    lastMenuDomain = domain;
    var items = STATION_MENUS[domain] || [];
    var frag = document.createDocumentFragment();
    items.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'veta-menu-word';
      btn.setAttribute('data-align-group', 'menubar');
      btn.dataset.menuWord = item.id;
      btn.dataset.testid = 'menubar-word-' + item.id;
      btn.textContent = item.label;
      btn.addEventListener('click', function () {
        var target = document.querySelector(item.selector);
        if (target) target.click();
        syncMenuWordsState(currentDomain());
      });
      frag.appendChild(btn);
    });
    nav.replaceChildren(frag);
    syncMenuWordsState(domain);
  }

  function sync() {
    var domain = currentDomain();
    var station = STATIONS.filter(function (item) { return item.id === domain; })[0];
    var name = document.getElementById('veta-station-name');
    if (name && station) name.textContent = station.label;
    renderMenuWords(domain);
    document.querySelectorAll('#veta-dock [data-veta-domain]').forEach(function (btn) {
      var active = btn.getAttribute('data-veta-domain') === domain;
      btn.setAttribute('aria-current', active ? 'page' : 'false');
      btn.classList.toggle('is-active', active);
    });
    document.documentElement.setAttribute('data-space', domain === 'engine' ? 'engine' : 'apple');
    updateWallpaper(domain);
    var backLabel = document.getElementById('engine-back-label');
    var back = document.getElementById('engine-back');
    var backId = previousStation && previousStation !== 'engine' ? previousStation : 'life';
    var backStation = STATIONS.filter(function (item) { return item.id === backId; })[0];
    if (backLabel && backStation) backLabel.textContent = backStation.label;
    if (back && backStation) back.setAttribute('aria-label', 'Back to ' + backStation.label);
    if (spotlightOpen) renderAsks();
  }

  var wallpaperLayers = [];
  var wallpaperDomain = '';
  function isReducedMotion() {
    if (document.documentElement.getAttribute('data-motion') === 'reduced') return true;
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function updateWallpaper(domain) {
    if (!STATIONS.some(function (station) { return station.id === domain && domain !== 'engine'; }) || wallpaperDomain === domain) return;
    var root = document.getElementById('apple-wallpaper');
    if (!root) return;
    if (!wallpaperLayers.length) {
      for (var i = 0; i < 2; i += 1) {
        var layer = document.createElement('div');
        layer.className = 'wallpaper-layer';
        layer.style.opacity = '0';
        layer.style.zIndex = String(i + 1);
        root.appendChild(layer);
        wallpaperLayers.push(layer);
      }
    }
    var url = 'url("./assets/generated/wallpapers/' + domain + '.webp")';
    var isFirst = !wallpaperDomain;
    wallpaperDomain = domain;

    var prev = wallpaperLayers[1];
    var next = wallpaperLayers[0];
    if (next._wpAnim) { try { next._wpAnim.cancel(); } catch (e) {} next._wpAnim = null; }
    if (prev._wpAnim) { try { prev._wpAnim.cancel(); } catch (e) {} prev._wpAnim = null; }

    if (isFirst || isReducedMotion() || typeof next.animate !== 'function') {
      next.style.backgroundImage = url;
      next.style.zIndex = '2';
      next.style.opacity = '1';
      next.classList.add('is-visible');
      prev.style.zIndex = '1';
      prev.style.opacity = '0';
      prev.classList.remove('is-visible');
      wallpaperLayers = [prev, next];
      return;
    }

    // Keep outgoing layer opaque underneath while incoming layer fades 0 -> 1 on top over 260ms
    prev.style.zIndex = '1';
    prev.style.opacity = '1';
    prev.classList.add('is-visible');
    next.style.backgroundImage = url;
    next.style.zIndex = '2';
    next.style.opacity = '0';
    next.classList.add('is-visible');
    wallpaperLayers = [prev, next];

    var anim = next.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 260,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards'
    });
    next._wpAnim = anim;
    anim.onfinish = function () {
      if (next._wpAnim !== anim) return;
      next._wpAnim = null;
      next.style.opacity = '1';
      try { anim.cancel(); } catch (e) {}
      prev.style.opacity = '0';
      prev.classList.remove('is-visible');
    };
    anim.oncancel = function () {
      if (next._wpAnim === anim) next._wpAnim = null;
    };
  }

  function tick() {
    var now = new Date();
    var iso = now.toISOString();
    var dateEl = document.getElementById('veta-date');
    var clockEl = document.getElementById('veta-clock');
    if (dateEl) {
      dateEl.dateTime = iso;
      dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
    if (clockEl) {
      clockEl.dateTime = iso;
      clockEl.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
  }

  function renderAsks() {
    var list = document.getElementById('veta-spotlight-results');
    if (!list) return;
    while (list.firstChild) list.removeChild(list.firstChild);
    var domain = currentDomain();
    var asks = ASKS[domain] || ASKS.life;
    asks.slice(0, 3).forEach(function (text) {
      var item = document.createElement('li');
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'veta-spotlight-ask';
      button.setAttribute('role', 'option');
      button.textContent = text;
      button.addEventListener('click', function () { expandAthena(text); });
      item.appendChild(button);
      list.appendChild(item);
    });
  }

  function openSpotlight() {
    var bar = document.getElementById('veta-spotlight');
    var input = document.getElementById('veta-spotlight-input');
    if (!bar || !input) return;
    spotlightOpen = true;
    bar.hidden = false;
    renderAsks();
    input.focus();
    setSpotlightNote('ready');
  }

  function closeSpotlight() {
    var bar = document.getElementById('veta-spotlight');
    spotlightOpen = false;
    if (bar) bar.hidden = true;
  }

  function setSpotlightNote(state) {
    var empty = document.getElementById('veta-spotlight-empty');
    var error = document.getElementById('veta-spotlight-error');
    if (empty) empty.hidden = state !== 'empty';
    if (error) error.hidden = state !== 'error';
  }

  function expandAthena(text) {
    var input = document.getElementById('veta-ai-input');
    if (window.__vetaAI && typeof window.__vetaAI.open === 'function') {
      window.__vetaAI.open();
    }
    if (input && text) input.value = text;
    closeSpotlight();
    if (input) input.focus();
  }

  function onKey(event) {
    var meta = event.metaKey || event.ctrlKey;
    if (meta && event.code === 'Space') {
      event.preventDefault();
      if (spotlightOpen) closeSpotlight();
      else openSpotlight();
      return;
    }
    if (meta && event.key >= '1' && event.key <= '7') {
      event.preventDefault();
      go(STATIONS[Number(event.key) - 1].id);
      return;
    }
    if (event.key === 'Escape') {
      if (spotlightOpen) {
        event.preventDefault();
        closeSpotlight();
        return;
      }
      var drawer = document.getElementById('veta-ai-drawer');
      if (drawer && drawer.getAttribute('data-open') === 'true') {
        if (window.__vetaAI && typeof window.__vetaAI.close === 'function') window.__vetaAI.close();
        return;
      }
      if (currentDomain() === 'engine') {
        event.preventDefault();
        leaveEngine();
      }
    }
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SQUIRCLE_D = 'M18 2 H46 C57.5 2 62 6.5 62 18 V46 C62 57.5 57.5 62 46 62 H18 C6.5 62 2 57.5 2 46 V18 C2 6.5 6.5 2 18 2 Z';

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    if (children) {
      children.forEach(function (ch) { if (ch) node.appendChild(ch); });
    }
    return node;
  }

  function svgGrad(id, stops, attrs) {
    var grad = svgEl('linearGradient', Object.assign({ id: id, x1: '0', y1: '0', x2: '0', y2: '1' }, attrs || {}));
    stops.forEach(function (st) {
      var s = { offset: st[0], 'stop-color': st[1] };
      if (st[2] != null) s['stop-opacity'] = st[2];
      grad.appendChild(svgEl('stop', s));
    });
    return grad;
  }

  function buildDockIcon(id) {
    var bgStops = {
      life: [['0%', '#5AC8FA'], ['45%', '#0A84FF'], ['100%', '#0049B8']],
      school: [['0%', '#FFE074'], ['50%', '#FF9F0A'], ['100%', '#C95E00']],
      fitness: [['0%', '#3A3E47'], ['50%', '#1C1F26'], ['100%', '#0B0D11']],
      money: [['0%', '#68F198'], ['50%', '#28CD41'], ['100%', '#0D7A36']],
      knowledge: [['0%', '#E09FFF'], ['50%', '#BF5AF2'], ['100%', '#6828B8']],
      engine: [['0%', '#263E4F'], ['52%', '#0F1C26'], ['100%', '#060A10']],
      settings: [['0%', '#D6DBE3'], ['52%', '#9197A2'], ['100%', '#525862']]
    }[id] || [['0%', '#8E8E93'], ['100%', '#48484A']];

    var defs = svgEl('defs', {}, [
      svgGrad('veta-bg-' + id, bgStops),
      svgGrad('veta-shine-' + id, [
        ['0%', '#ffffff', '0.42'],
        ['38%', '#ffffff', '0.06'],
        ['58%', '#000000', '0'],
        ['100%', '#000000', '0.30']
      ]),
      svgGrad('veta-rim-' + id, [
        ['0%', '#ffffff', '0.62'],
        ['45%', '#ffffff', '0.16'],
        ['100%', '#000000', '0.28']
      ])
    ]);

    var svg = svgEl('svg', {
      'class': 'dock-station-icon',
      viewBox: '0 0 64 64',
      'aria-hidden': 'true',
      focusable: 'false'
    }, [
      defs,
      svgEl('path', { d: SQUIRCLE_D, fill: 'url(#veta-bg-' + id + ')' }),
      svgEl('path', { d: SQUIRCLE_D, fill: 'url(#veta-shine-' + id + ')' }),
      svgEl('path', { d: SQUIRCLE_D, fill: 'none', stroke: 'url(#veta-rim-' + id + ')', 'stroke-width': '1.2' })
    ]);

    var glyph = svgEl('g');
    if (id === 'life') {
      defs.appendChild(svgGrad('veta-life-wall', [['0%', '#FFFFFF'], ['100%', '#DCEBFF']]));
      defs.appendChild(svgGrad('veta-life-door', [['0%', '#0A5CD6'], ['100%', '#003B99']]));
      glyph.appendChild(svgEl('path', { d: 'M14 32 L32 16 L50 32 L46 32 V49 H18 V32 Z', fill: 'rgba(0,0,0,0.24)', transform: 'translate(0,2)' }));
      glyph.appendChild(svgEl('path', { d: 'M40 20 H44.5 V27 L40 23 Z', fill: '#E5F0FF' }));
      glyph.appendChild(svgEl('path', { d: 'M18 30.5 L32 18.5 L46 30.5 V47.5 C46 48.3 45.3 49 44.5 49 H19.5 C18.7 49 18 48.3 18 47.5 Z', fill: 'url(#veta-life-wall)' }));
      glyph.appendChild(svgEl('path', { d: 'M12.5 31.5 L32 15 L51.5 31.5', fill: 'none', stroke: '#FFFFFF', 'stroke-width': '4.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      glyph.appendChild(svgEl('path', { d: 'M28 49 V37.5 C28 35.3 29.8 33.5 32 33.5 C34.2 33.5 36 35.3 36 37.5 V49 Z', fill: 'url(#veta-life-door)' }));
      glyph.appendChild(svgEl('rect', { x: '21.5', y: '34.5', width: '4.5', height: '5.5', rx: '1', fill: '#6AC4FF' }));
      glyph.appendChild(svgEl('rect', { x: '38', y: '34.5', width: '4.5', height: '5.5', rx: '1', fill: '#6AC4FF' }));
    } else if (id === 'school') {
      defs.appendChild(svgGrad('veta-sch-cap', [['0%', '#FFFFFF'], ['100%', '#FFF0CC']]));
      defs.appendChild(svgGrad('veta-sch-base', [['0%', '#F5EFE0'], ['100%', '#DFC99B']]));
      glyph.appendChild(svgEl('path', { d: 'M10 27 L32 17 L54 27 L32 37 Z', fill: 'rgba(0,0,0,0.24)', transform: 'translate(0,2)' }));
      glyph.appendChild(svgEl('path', { d: 'M20 32.5 V41.5 C20 46.2 44 46.2 44 41.5 V32.5 L32 37.5 Z', fill: 'url(#veta-sch-base)' }));
      glyph.appendChild(svgEl('path', { d: 'M10 26.5 L32 16.5 L54 26.5 L32 36.5 Z', fill: 'url(#veta-sch-cap)' }));
      glyph.appendChild(svgEl('path', { d: 'M10 26.5 L32 36.5 L54 26.5', fill: 'none', stroke: 'rgba(201,94,0,0.28)', 'stroke-width': '1.2' }));
      glyph.appendChild(svgEl('path', { d: 'M32 26.5 L48 31 V40.5', fill: 'none', stroke: '#FFE799', 'stroke-width': '2.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '26.5', r: '2.2', fill: '#FFB340' }));
      glyph.appendChild(svgEl('path', { d: 'M46 40.5 H50 L51 47 H45 Z', fill: '#FFF2C2' }));
    } else if (id === 'fitness') {
      defs.appendChild(svgGrad('veta-fit-r1', [['0%', '#FF2D55'], ['100%', '#FF6482']]));
      defs.appendChild(svgGrad('veta-fit-r2', [['0%', '#A6FF00'], ['100%', '#30D158']]));
      defs.appendChild(svgGrad('veta-fit-r3', [['0%', '#38E0FF'], ['100%', '#00B4D8']]));
      [[20, 'url(#veta-fit-r1)', '106 20', 5.2], [13.5, 'url(#veta-fit-r2)', '66 19', 5.2], [7, 'url(#veta-fit-r3)', '35 10', 4.8]].forEach(function (spec) {
        glyph.appendChild(svgEl('circle', { cx: '32', cy: '32', r: spec[0], fill: 'none', stroke: 'rgba(255,255,255,0.08)', 'stroke-width': spec[3] }));
        glyph.appendChild(svgEl('circle', {
          cx: '32', cy: '32', r: spec[0], fill: 'none', stroke: spec[1],
          'stroke-width': spec[3], 'stroke-linecap': 'round',
          'stroke-dasharray': spec[2], transform: 'rotate(-90 32 32)'
        }));
      });
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '12', r: '1.6', fill: '#FFD1DC' }));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '18.5', r: '1.5', fill: '#E4FFBF' }));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '25', r: '1.4', fill: '#D1F8FF' }));
    } else if (id === 'money') {
      defs.appendChild(svgGrad('veta-mon-area', [['0%', '#ffffff', '0.45'], ['100%', '#ffffff', '0.02']]));
      [20, 30, 40].forEach(function (x) {
        glyph.appendChild(svgEl('line', { x1: x, y1: '15', x2: x, y2: '47', stroke: 'rgba(255,255,255,0.18)', 'stroke-width': '1' }));
      });
      glyph.appendChild(svgEl('line', { x1: '12', y1: '47', x2: '52', y2: '47', stroke: 'rgba(255,255,255,0.45)', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));
      glyph.appendChild(svgEl('path', { d: 'M14 44 L24 33 L32 37.5 L48 19 V47 H14 Z', fill: 'url(#veta-mon-area)' }));
      glyph.appendChild(svgEl('path', { d: 'M14 44 L24 33 L32 37.5 L48 19', fill: 'none', stroke: 'rgba(0,0,0,0.22)', 'stroke-width': '4.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(0,1.5)' }));
      glyph.appendChild(svgEl('path', { d: 'M14 44 L24 33 L32 37.5 L48 19 M40.5 19 H48 V26.5', fill: 'none', stroke: '#FFFFFF', 'stroke-width': '3.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      glyph.appendChild(svgEl('circle', { cx: '24', cy: '33', r: '2.5', fill: '#FFFFFF' }));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '37.5', r: '2.5', fill: '#FFFFFF' }));
    } else if (id === 'knowledge') {
      defs.appendChild(svgGrad('veta-kn-l', [['0%', '#FFFFFF'], ['100%', '#EFE4FA']]));
      defs.appendChild(svgGrad('veta-kn-r', [['0%', '#FBF8FF'], ['100%', '#E0CEF5']]));
      glyph.appendChild(svgEl('rect', { x: '11.5', y: '20.5', width: '41', height: '27.5', rx: '3.5', fill: 'rgba(28,8,56,0.45)', transform: 'translate(0,1.5)' }));
      glyph.appendChild(svgEl('path', { d: 'M14 18.5 Q23 16 32 21 V45.5 Q23 41.5 14 44 Z', fill: 'url(#veta-kn-l)' }));
      glyph.appendChild(svgEl('path', { d: 'M50 18.5 Q41 16 32 21 V45.5 Q41 41.5 50 44 Z', fill: 'url(#veta-kn-r)' }));
      glyph.appendChild(svgEl('line', { x1: '32', y1: '21', x2: '32', y2: '45.5', stroke: 'rgba(104,40,184,0.38)', 'stroke-width': '1.6' }));
      [25.5, 30.5, 35.5].forEach(function (y) {
        glyph.appendChild(svgEl('line', { x1: '17.5', y1: y, x2: '28', y2: y + 0.8, stroke: 'rgba(130,70,210,0.34)', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));
        glyph.appendChild(svgEl('line', { x1: '36', y1: y + 0.8, x2: '46.5', y2: y, stroke: 'rgba(130,70,210,0.34)', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));
      });
      glyph.appendChild(svgEl('path', { d: 'M37.5 20.5 V31 L39.8 29 L42 31 V19.5 Z', fill: '#FF9F0A' }));
    } else if (id === 'engine') {
      defs.appendChild(svgGrad('veta-eng-orb', [['0%', '#2E6280'], ['100%', '#0B1D2B']]));
      defs.appendChild(svgGrad('veta-eng-ring', [['0%', '#C4F9FF'], ['100%', '#3CD6FF']]));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '32', r: '19', fill: '#26D7FF', opacity: '0.16' }));
      glyph.appendChild(svgEl('ellipse', { cx: '32', cy: '32', rx: '21', ry: '7.5', fill: 'none', stroke: 'rgba(111,227,255,0.32)', 'stroke-width': '1.8', transform: 'rotate(28 32 32)' }));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '32', r: '11.5', fill: 'url(#veta-eng-orb)', stroke: '#6FE3FF', 'stroke-width': '2' }));
      glyph.appendChild(svgEl('ellipse', { cx: '32', cy: '32', rx: '22', ry: '8', fill: 'none', stroke: 'url(#veta-eng-ring)', 'stroke-width': '2.4', transform: 'rotate(-28 32 32)' }));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '32', r: '4.2', fill: '#D9FCFF' }));
      glyph.appendChild(svgEl('circle', { cx: '48.5', cy: '23', r: '3', fill: '#6FE3FF', stroke: '#FFFFFF', 'stroke-width': '1' }));
    } else if (id === 'settings') {
      defs.appendChild(svgGrad('veta-set-gear', [['0%', '#FFFFFF'], ['100%', '#C6CCD5']]));
      defs.appendChild(svgGrad('veta-set-well', [['0%', '#3B4048'], ['100%', '#565D68']]));
      var gearD = 'M28.2 12.5 H35.8 L37 17.5 L41 19.2 L45.4 16.4 L50.8 21.8 L48 26.2 L49.7 30.2 L54.5 31.4 V32.6 L49.7 33.8 L48 37.8 L50.8 42.2 L45.4 47.6 L41 44.8 L37 46.5 L35.8 51.5 H28.2 L27 46.5 L23 44.8 L18.6 47.6 L13.2 42.2 L16 37.8 L14.3 33.8 L9.5 32.6 V31.4 L14.3 30.2 L16 26.2 L13.2 21.8 L18.6 16.4 L23 19.2 L27 17.5 Z';
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '32', r: '23.5', fill: 'rgba(20,22,26,0.34)', stroke: 'rgba(255,255,255,0.22)', 'stroke-width': '1' }));
      glyph.appendChild(svgEl('path', { d: gearD, fill: 'rgba(0,0,0,0.28)', transform: 'translate(0,1.5)' }));
      glyph.appendChild(svgEl('path', { d: gearD, fill: 'url(#veta-set-gear)' }));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '32', r: '10.5', fill: 'url(#veta-set-well)', stroke: 'rgba(255,255,255,0.28)', 'stroke-width': '1.2' }));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '32', r: '5', fill: 'url(#veta-set-gear)' }));
      glyph.appendChild(svgEl('circle', { cx: '32', cy: '32', r: '1.8', fill: '#4E545E' }));
    }

    svg.appendChild(glyph);
    return svg;
  }

  function mountDockIcons() {
    var dock = document.getElementById('veta-dock');
    if (!dock) return;
    dock.querySelectorAll('.dock-station[data-veta-domain]').forEach(function (btn) {
      var id = btn.getAttribute('data-veta-domain');
      var stage = btn.querySelector('.dock-station-stage');
      if (!stage) {
        stage = document.createElement('span');
        stage.className = 'dock-station-stage';
        stage.setAttribute('aria-hidden', 'true');
        btn.insertBefore(stage, btn.firstChild);
      }
      if (!stage.querySelector('.dock-station-icon')) {
        stage.appendChild(buildDockIcon(id));
      }
    });
  }

  function setupDockFeedback() {
    var dock = document.getElementById('veta-dock');
    if (!dock || dock.dataset.feedbackWired === '1') return;
    dock.dataset.feedbackWired = '1';

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var pressTimes = new WeakMap();
    var pressTimers = new WeakMap();
    var bounceTimers = new WeakMap();

    function clearFeedback(icon) {
      if (!icon) return;
      if (pressTimers.has(icon)) {
        window.clearTimeout(pressTimers.get(icon));
        pressTimers.delete(icon);
      }
      if (bounceTimers.has(icon)) {
        window.clearTimeout(bounceTimers.get(icon));
        bounceTimers.delete(icon);
      }
      icon.classList.remove('is-pressing', 'is-bouncing');
    }

    function startBounce(icon) {
      if (!icon || reduced.matches) return;
      if (bounceTimers.has(icon)) {
        window.clearTimeout(bounceTimers.get(icon));
      }
      if (icon._bounceAnim) {
        try { icon._bounceAnim.cancel(); } catch (e) {}
        icon._bounceAnim = null;
      }
      icon.classList.add('is-bouncing');
      if (typeof icon.animate === 'function') {
        var anim = icon.animate([
          { transform: 'translateY(0) scale(1)', offset: 0 },
          { transform: 'translateY(-16px) scale(1.04)', offset: 0.22 },
          { transform: 'translateY(0) scale(0.98)', offset: 0.45 },
          { transform: 'translateY(-8px) scale(1.02)', offset: 0.66 },
          { transform: 'translateY(0) scale(1)', offset: 0.86 },
          { transform: 'translateY(0) scale(1)', offset: 1 }
        ], { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        icon._bounceAnim = anim;
        anim.onfinish = function () {
          if (icon._bounceAnim === anim) icon._bounceAnim = null;
        };
      }
      var tid = window.setTimeout(function () {
        icon.classList.remove('is-bouncing');
        bounceTimers.delete(icon);
      }, 520);
      bounceTimers.set(icon, tid);
    }

    dock.addEventListener('pointerdown', function (event) {
      var btn = event.target.closest('.dock-station');
      if (!btn || reduced.matches) return;
      var icon = btn.querySelector('.dock-station-icon');
      if (!icon) return;
      clearFeedback(icon);
      pressTimes.set(btn, performance.now());
      icon.classList.add('is-pressing');
    });

    dock.addEventListener('pointercancel', function (event) {
      var btn = event.target.closest('.dock-station');
      if (!btn) return;
      var icon = btn.querySelector('.dock-station-icon');
      clearFeedback(icon);
      pressTimes.delete(btn);
    });

    dock.addEventListener('click', function (event) {
      var btn = event.target.closest('.dock-station');
      if (!btn) return;
      var domain = btn.getAttribute('data-veta-domain');
      var wasActive = currentDomain() === domain || btn.getAttribute('aria-current') === 'page';
      var icon = btn.querySelector('.dock-station-icon');
      if (!icon || reduced.matches) return;

      // Cancel active bounce on any other dock icon during rapid switching
      dock.querySelectorAll('.dock-station-icon.is-bouncing').forEach(function (other) {
        if (other !== icon) clearFeedback(other);
      });

      var downAt = pressTimes.get(btn);
      pressTimes.delete(btn);
      var elapsed = downAt != null ? (performance.now() - downAt) : 0;
      if (downAt == null) {
        clearFeedback(icon);
        icon.classList.add('is-pressing');
      }
      var remainingPress = Math.max(0, 100 - elapsed);
      var tid = window.setTimeout(function () {
        icon.classList.remove('is-pressing');
        pressTimers.delete(icon);
        if (!wasActive) {
          startBounce(icon);
        }
      }, remainingPress);
      pressTimers.set(icon, tid);
    }, true);
  }

  function init() {
    mountDockIcons();
    setupDockFeedback();
    document.documentElement.setAttribute('data-space', 'apple');
    tick();
    window.setInterval(tick, 1000);
    var back = document.getElementById('engine-back');
    if (back) back.addEventListener('click', leaveEngine);
    var form = document.getElementById('veta-spotlight-form');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var input = document.getElementById('veta-spotlight-input');
        var text = input ? input.value.trim() : '';
        if (!text) {
          setSpotlightNote('empty');
          return;
        }
        if (!window.__vetaAI) {
          setSpotlightNote('error');
          return;
        }
        expandAthena(text);
      });
    }
    document.addEventListener('keydown', onKey);
    window.addEventListener('veta:domain-change', sync);
    window.addEventListener('veta:tab-change', sync);
    window.addEventListener('veta:domains-rendered', function () { syncMenuWordsState(currentDomain()); });
    window.addEventListener('veta:station-pane', function () { syncMenuWordsState(currentDomain()); });
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest('.veta-station-tabs, .kn-pills, .settings-nav')) {
        window.requestAnimationFrame(function () { syncMenuWordsState(currentDomain()); });
      }
    });
    if (window.VetaWallpaper) window.VetaWallpaper.load();
    var params = new URLSearchParams(window.location.search || '');
    if (params.get('spotlight') === 'open') openSpotlight();
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
