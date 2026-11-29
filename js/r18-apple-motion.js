/* Bounded Apple station motion; no animation work runs while idle. */
(function () {
  'use strict';
  var tracks = '.veta-station-tabs, .fitness-range, .money-range, .settings-segment';
  var selected = '[aria-selected="true"], [aria-pressed="true"], .is-active';
  var previous = '';
  function updateTracks() {
    document.querySelectorAll(tracks).forEach(function (track) {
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
  function schedule() { window.requestAnimationFrame(updateTracks); }
  function station() {
    schedule();
  }
  document.addEventListener('click', function (event) {
    if (event.target.closest(tracks)) schedule();
  });
  window.addEventListener('veta:domain-change', station);
  window.addEventListener('veta:domains-rendered', schedule);
  window.addEventListener('resize', schedule);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();
}());
