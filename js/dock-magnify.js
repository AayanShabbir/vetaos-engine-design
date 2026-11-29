/* Continuous macOS Dock magnification (transform-only, zero idle rAF). */
(function () {
  'use strict';

  var MAX_SCALE = 1.32;
  var MAX_LIFT = 10;
  var RADIUS = 156;
  var EASE = 0.28;

  function scaleForDistance(distance) {
    var abs = Math.abs(distance);
    if (abs >= RADIUS) return 1;
    var t = 0.5 * (1 + Math.cos((Math.PI * abs) / RADIUS));
    return 1 + (MAX_SCALE - 1) * t;
  }

  function init() {
    var dock = document.getElementById('veta-dock');
    if (!dock || dock.dataset.magnify === 'on') return;
    dock.dataset.magnify = 'on';

    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var mouseX = null;
    var rafId = 0;
    var items = [];
    var currentScales = [];

    function refreshItems() {
      items = Array.from(dock.querySelectorAll('.dock-station')).map(function (btn) {
        var stage = btn.querySelector('.dock-station-stage') || btn.querySelector('.dock-station-icon');
        return { btn: btn, stage: stage, centerX: null };
      });
      if (currentScales.length !== items.length) {
        currentScales = items.map(function () { return 1; });
      }
    }

    function invalidateCenters() {
      for (var i = 0; i < items.length; i += 1) {
        items[i].centerX = null;
      }
    }

    function ensureCenters() {
      var missing = false;
      for (var i = 0; i < items.length; i += 1) {
        if (items[i].centerX === null) { missing = true; break; }
      }
      if (!missing) return;
      for (var j = 0; j < items.length; j += 1) {
        var rect = items[j].btn.getBoundingClientRect();
        items[j].centerX = rect.left + rect.width / 2;
      }
    }

    function applyTransforms() {
      var settled = true;
      var activeMouse = reduced.matches ? null : mouseX;
      if (activeMouse !== null) ensureCenters();

      for (var i = 0; i < items.length; i += 1) {
        var item = items[i];
        if (!item.stage) continue;
        var target = 1;
        if (activeMouse !== null && item.centerX !== null) {
          target = scaleForDistance(activeMouse - item.centerX);
        }
        var cur = currentScales[i] || 1;
        var next = reduced.matches ? 1 : cur + (target - cur) * EASE;
        if (Math.abs(target - next) < 0.002) {
          next = target;
        } else {
          settled = false;
        }
        currentScales[i] = next;
        if (next <= 1.0005 && activeMouse === null) {
          if (item.stage.style.transform !== '') item.stage.style.transform = '';
        } else {
          var lift = ((next - 1) / (MAX_SCALE - 1)) * MAX_LIFT;
          item.stage.style.transform = 'translate3d(0, ' + (-lift.toFixed(2)) + 'px, 0) scale(' + next.toFixed(4) + ')';
        }
      }

      if (!settled) {
        rafId = window.requestAnimationFrame(applyTransforms);
      } else {
        rafId = 0;
      }
    }

    function schedule() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransforms);
      }
    }

    refreshItems();

    window.addEventListener('resize', invalidateCenters);
    dock.addEventListener('mouseenter', invalidateCenters);

    dock.addEventListener('mousemove', function (event) {
      mouseX = event.clientX;
      if (!reduced.matches) schedule();
    });

    dock.addEventListener('mouseleave', function () {
      mouseX = null;
      schedule();
    });

    if (typeof reduced.addEventListener === 'function') {
      reduced.addEventListener('change', function () {
        if (reduced.matches) {
          mouseX = null;
          schedule();
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
