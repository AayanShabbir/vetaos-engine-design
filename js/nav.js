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
      document.documentElement.classList.add('is-space-in');
      window.setTimeout(function () {
        document.documentElement.classList.remove('is-space-in');
      }, 300);
    }
    api.selectVetaDomain(id);
    sync();
  }

  function leaveEngine() {
    document.documentElement.classList.add('is-space-out');
    go(previousStation && previousStation !== 'engine' ? previousStation : 'life');
    window.setTimeout(function () {
      document.documentElement.classList.remove('is-space-out');
    }, 300);
  }

  function sync() {
    var domain = currentDomain();
    var station = STATIONS.filter(function (item) { return item.id === domain; })[0];
    var name = document.getElementById('veta-station-name');
    if (name && station) name.textContent = station.label;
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
  function updateWallpaper(domain) {
    if (!STATIONS.some(function (station) { return station.id === domain && domain !== 'engine'; }) || wallpaperDomain === domain) return;
    var root = document.getElementById('apple-wallpaper');
    if (!root) return;
    if (!wallpaperLayers.length) {
      for (var i = 0; i < 2; i += 1) {
        var layer = document.createElement('div');
        layer.className = 'wallpaper-layer';
        root.appendChild(layer);
        wallpaperLayers.push(layer);
      }
    }
    var next = wallpaperLayers.shift();
    next.style.backgroundImage = 'url("./assets/generated/wallpapers/' + domain + '.webp")';
    next.classList.add('is-visible');
    wallpaperLayers[0].classList.remove('is-visible');
    wallpaperLayers.push(next);
    wallpaperDomain = domain;
  }

  function tick() {
    var clock = document.getElementById('veta-clock');
    if (!clock) return;
    var now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + '  ' + now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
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

  function init() {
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
    if (window.VetaWallpaper) window.VetaWallpaper.load();
    var params = new URLSearchParams(window.location.search || '');
    if (params.get('spotlight') === 'open') openSpotlight();
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
