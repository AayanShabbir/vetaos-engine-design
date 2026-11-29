/* Preload & decode all station wallpapers so Dock switches crossfade with zero decode delay. */
(function (global) {
  'use strict';
  var CACHE = {};
  var ASSETS = [
    './assets/generated/wallpapers/life.webp',
    './assets/generated/wallpapers/school.webp',
    './assets/generated/wallpapers/fitness.webp',
    './assets/generated/wallpapers/money.webp',
    './assets/generated/wallpapers/knowledge.webp',
    './assets/generated/wallpapers/settings.webp',
    './assets/generated/workout-run.webp',
    './assets/generated/workout-strength.webp',
    './assets/generated/workout-yoga.webp',
    './assets/generated/news-ev.webp',
    './assets/generated/news-markets.webp',
    './assets/generated/news-chips.webp',
    './assets/hubble-backdrop.jpg',
    './assets/sprites/orbs/dark-shaping-64.png',
    './assets/sprites/orbs/dark-solving-64.png',
    './assets/sprites/orbs/dark-searching-64.png',
    './assets/sprites/orbs/dark-weaving-64.png',
    './assets/sprites/orbs/dark-working-64.png',
    './assets/sprites/orbs/dark-composing-64.png',
    './assets/sprites/orbs/dark-breathing-64.png',
    './assets/sprites/mascots/clawd-idle.png',
    './assets/sprites/mascots/clawd-typing.png'
  ];

  function load() {
    var node = document.getElementById('apple-wallpaper');
    if (node) node.dataset.loaded = 'space';
    ASSETS.forEach(function (src) {
      if (CACHE[src]) return;
      var img = new Image();
      img.decoding = 'async';
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(function () {});
      }
      CACHE[src] = img;
    });
    return Promise.resolve(CACHE);
  }
  global.VetaWallpaper = { load: load, cache: CACHE };
}(window));
