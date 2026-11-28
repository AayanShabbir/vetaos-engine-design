/* Dock magnification adapted from PuruVJ/macos-web, Copyright (c) 2021 Puru Vijay.
 * MIT License; full copyright and permission notice: vendor/macos-web/LICENSE. */
(function () {
  'use strict';

  var BASE = 48;
  var LIMIT = BASE * 6;
  var INPUT = [-LIMIT, -LIMIT / 1.25, -LIMIT / 2, 0, LIMIT / 2, LIMIT / 1.25, LIMIT];
  var OUTPUT = [1, 1.1, 1.414, 2, 1.414, 1.1, 1].map(function (n) { return BASE * n; });

  function widthFromDistance(distance) {
    if (distance <= INPUT[0]) return OUTPUT[0];
    if (distance >= INPUT[INPUT.length - 1]) return OUTPUT[OUTPUT.length - 1];
    var i;
    for (i = 1; i < INPUT.length; i += 1) {
      if (distance <= INPUT[i]) {
        var t = (distance - INPUT[i - 1]) / (INPUT[i] - INPUT[i - 1]);
        return OUTPUT[i - 1] + t * (OUTPUT[i] - OUTPUT[i - 1]);
      }
    }
    return BASE;
  }

  function init() {
    var dock = document.getElementById('veta-dock');
    if (!dock || dock.dataset.magnify === 'on') return;
    dock.dataset.magnify = 'on';
    var mouseX = null;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    dock.addEventListener('mousemove', function (event) { mouseX = event.clientX; });
    dock.addEventListener('mouseleave', function () { mouseX = null; });

    function frame() {
      var icons = dock.querySelectorAll('.dock-station-icon');
      icons.forEach(function (icon) {
        var target = BASE;
        if (mouseX != null && !reduced.matches) {
          var rect = icon.getBoundingClientRect();
          target = widthFromDistance(mouseX - (rect.left + rect.width / 2));
        }
        var current = parseFloat(icon.style.width) || BASE;
        var next = current + (target - current) * 0.22;
        if (Math.abs(next - BASE) < 0.4 && mouseX == null) next = BASE;
        icon.style.width = next.toFixed(2) + 'px';
        icon.style.height = next.toFixed(2) + 'px';
      });
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
