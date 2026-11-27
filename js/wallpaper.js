/* The shared Apple-station backdrop is the bundled deep-space plate. */
(function (global) {
  'use strict';
  function load() {
    var node = document.getElementById('apple-wallpaper');
    if (node) node.dataset.loaded = 'space';
    return Promise.resolve(null);
  }
  global.VetaWallpaper = { load: load };
}(window));
