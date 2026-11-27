/* Loads a local wallpaper manifest when present. Otherwise the CSS gradient stands. */
(function (global) {
  'use strict';

  function apply(url) {
    var node = document.getElementById('apple-wallpaper');
    if (!node) return;
    if (url) {
      node.style.backgroundImage = 'url("' + url.replace(/"/g, '') + '")';
      node.dataset.loaded = 'local';
    } else {
      node.style.backgroundImage = '';
      node.dataset.loaded = 'gradient';
    }
  }

  function hourFrame(manifest) {
    var hour = new Date().getHours();
    if (hour >= 7 && hour < 18) return manifest.day || manifest.frames[0];
    return manifest.night || manifest.day || manifest.frames[0];
  }

  function load() {
    return fetch('assets/wallpapers/local/manifest.json', { cache: 'no-store' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (manifest) {
        if (!manifest || !manifest.frames || !manifest.frames.length) {
          apply(null);
          return null;
        }
        var file = hourFrame(manifest);
        apply('assets/wallpapers/local/' + file);
        return manifest;
      })
      .catch(function () {
        apply(null);
        return null;
      });
  }

  global.VetaWallpaper = { load: load, apply: apply };
}(window));
