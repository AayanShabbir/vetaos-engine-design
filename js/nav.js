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
  }

  function tick() {
    var clock = document.getElementById('veta-clock');
    if (!clock) return;
    var now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  function openSpotlight() {
    var bar = document.getElementById('veta-spotlight');
    var input = document.getElementById('veta-spotlight-input');
    if (!bar || !input) return;
    spotlightOpen = true;
    bar.hidden = false;
    input.focus();
    setSpotlightNote('empty');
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
    document.getElementById('veta-dock') && document.getElementById('veta-dock').addEventListener('click', function (event) {
      var btn = event.target.closest('[data-veta-domain]');
      if (!btn) return;
      go(btn.getAttribute('data-veta-domain'));
    });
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
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
