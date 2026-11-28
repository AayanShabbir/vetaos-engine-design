/* Liquid glass adapted from rdev/liquid-glass-react, Copyright 2025 MAX ROVENSKY.
 * MIT License; full copyright and permission notice: vendor/liquid-glass/LICENSE. */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var FILTER_ID = 'veta-liquid-glass';

  function svg(tag, attrs) {
    var node = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (key) {
      if (key === 'text') return;
      node.setAttribute(key, attrs[key]);
    });
    return node;
  }

  function installFilter() {
    if (document.getElementById(FILTER_ID) || !window.VetaGlassMap) return;
    var host = document.createElementNS(NS, 'svg');
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute('width', '0');
    host.setAttribute('height', '0');
    host.style.position = 'absolute';
    var defs = svg('defs', {});
    var filter = svg('filter', {
      id: FILTER_ID,
      x: '-35%',
      y: '-35%',
      width: '170%',
      height: '170%',
      colorInterpolationFilters: 'sRGB'
    });
    var map = svg('feImage', { x: '0', y: '0', width: '100%', height: '100%', result: 'DISPLACEMENT_MAP', preserveAspectRatio: 'xMidYMid slice' });
    map.setAttribute('href', window.VetaGlassMap);
    filter.appendChild(map);
    filter.appendChild(svg('feColorMatrix', {
      in: 'DISPLACEMENT_MAP',
      type: 'matrix',
      values: '0.3 0.3 0.3 0 0  0.3 0.3 0.3 0 0  0.3 0.3 0.3 0 0  0 0 0 1 0',
      result: 'EDGE_INTENSITY'
    }));
    var transfer = svg('feComponentTransfer', { in: 'EDGE_INTENSITY', result: 'EDGE_MASK' });
    transfer.appendChild(svg('feFuncA', { type: 'discrete', tableValues: '0 0.1 1' }));
    filter.appendChild(transfer);
    filter.appendChild(svg('feOffset', { in: 'SourceGraphic', dx: '0', dy: '0', result: 'CENTER_ORIGINAL' }));
    [
      ['RED', '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', -25],
      ['GREEN', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', -23.75],
      ['BLUE', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', -22.5]
    ].forEach(function (spec) {
      filter.appendChild(svg('feDisplacementMap', {
        in: 'SourceGraphic',
        in2: 'DISPLACEMENT_MAP',
        scale: String(spec[2]),
        xChannelSelector: 'R',
        yChannelSelector: 'B',
        result: spec[0] + '_DISPLACED'
      }));
      filter.appendChild(svg('feColorMatrix', {
        in: spec[0] + '_DISPLACED',
        type: 'matrix',
        values: spec[1],
        result: spec[0] + '_CHANNEL'
      }));
    });
    filter.appendChild(svg('feBlend', { in: 'GREEN_CHANNEL', in2: 'BLUE_CHANNEL', mode: 'screen', result: 'GB_COMBINED' }));
    filter.appendChild(svg('feBlend', { in: 'RED_CHANNEL', in2: 'GB_COMBINED', mode: 'screen', result: 'RGB_COMBINED' }));
    filter.appendChild(svg('feGaussianBlur', { in: 'RGB_COMBINED', stdDeviation: '0.3', result: 'ABERRATED_BLURRED' }));
    filter.appendChild(svg('feComposite', { in: 'ABERRATED_BLURRED', in2: 'EDGE_MASK', operator: 'in', result: 'EDGE_ABERRATION' }));
    var invert = svg('feComponentTransfer', { in: 'EDGE_MASK', result: 'INVERTED_MASK' });
    invert.appendChild(svg('feFuncA', { type: 'table', tableValues: '1 0' }));
    filter.appendChild(invert);
    filter.appendChild(svg('feComposite', { in: 'CENTER_ORIGINAL', in2: 'INVERTED_MASK', operator: 'in', result: 'CENTER_CLEAN' }));
    filter.appendChild(svg('feBlend', { in: 'EDGE_ABERRATION', in2: 'CENTER_CLEAN', mode: 'normal' }));
    defs.appendChild(filter);
    host.appendChild(defs);
    document.body.appendChild(host);
    document.documentElement.classList.add('has-liquid-filter');
  }

  function paint(root) {
    if (!root || root.querySelector(':scope > .glass-warp')) return;
    var warp = document.createElement('span');
    warp.className = 'glass-warp';
    warp.setAttribute('aria-hidden', 'true');
    root.insertBefore(warp, root.firstChild);
  }

  function mount() {
    installFilter();
    document.querySelectorAll('.liquid-glass').forEach(paint);
  }

  window.VetaGlass = { mount: mount, paint: paint };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
}());
