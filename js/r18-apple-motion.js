/* Bounded Apple station motion; no animation work runs while idle. */
(function () {
  'use strict';
  var tracks = '.veta-station-tabs, .fitness-range, .money-range, .settings-segment';
  var selected = '[aria-selected="true"], [aria-pressed="true"], .is-active';
  var previous = '';
  function updateTracks(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    root.querySelectorAll(tracks).forEach(function (track) {
      var active = track.querySelector(selected);
      if (!active || !active.offsetWidth) return;
      var indicator = track.querySelector(':scope > .motion-indicator');
      if (!indicator) {
        indicator = document.createElement('span');
        indicator.className = 'motion-indicator';
        indicator.setAttribute('aria-hidden', 'true');
        track.insertBefore(indicator, track.firstChild);
      }
      var trackRect = track.getBoundingClientRect();
      var activeRect = active.getBoundingClientRect();
      indicator.style.width = activeRect.width + 'px';
      indicator.style.height = activeRect.height + 'px';
      indicator.style.transform = 'translate(' + (activeRect.left - trackRect.left - track.clientLeft) + 'px,' + (activeRect.top - trackRect.top - track.clientTop) + 'px)';
      track.classList.add('motion-segmented');
    });
  }
  function schedule() { window.requestAnimationFrame(function () { updateTracks(); }); }
  function idleWarmup() {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(function () { updateTracks(); }, { timeout: 300 });
    } else {
      window.setTimeout(function () { updateTracks(); }, 100);
    }
  }
  document.addEventListener('click', function (event) {
    var track = event.target.closest(tracks);
    if (track) window.requestAnimationFrame(function () { updateTracks(track.parentElement || document); });
    var menuWord = event.target.closest('.veta-menu-word');
    if (menuWord) schedule();
  });
  window.addEventListener('veta:domains-rendered', idleWarmup);
  window.addEventListener('resize', schedule);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', idleWarmup);
  else idleWarmup();
}());
