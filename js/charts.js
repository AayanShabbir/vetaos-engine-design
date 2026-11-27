/* VetaOS chart kit. Time series uses vendored uPlot 1.6.32. Other marks are SVG/DOM. */
(function (global) {
  'use strict';

  var APPLE_BLUE = '#0A84FF';
  var INK = 'rgba(255,255,255,0.92)';
  var MUTED = 'rgba(235,235,245,0.60)';
  var GRID = 'rgba(255,255,255,0.12)';
  var MISSING = 'rgba(235,235,245,0.18)';
  var RING = ['#FA114F', '#92E82A', '#64D2FF'];

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (key === 'className') node.className = attrs[key];
        else node.setAttribute(key, attrs[key]);
      });
    }
    if (text != null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        node.setAttribute(key, attrs[key]);
      });
    }
    return node;
  }

  function clear(host) {
    while (host.firstChild) host.removeChild(host.firstChild);
  }

  function summary(host, text) {
    host.appendChild(el('p', { className: 'chart-summary' }, text));
  }

  function formatNum(value, digits) {
    if (value == null || Number.isNaN(value)) return 'No data';
    var n = Number(value);
    if (digits == null) digits = Number.isInteger(n) ? 0 : 1;
    return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function yTicks(min, max, count) {
    var n = count || 4;
    var out = [];
    var i;
    for (i = 0; i < n; i += 1) out.push(min + ((max - min) * i) / (n - 1));
    return out;
  }

  function mountLine(host, spec) {
    clear(host);
    var plot = el('div', { className: 'chart-plot', role: 'img', 'aria-label': spec.label || 'Time series' });
    plot.style.minWidth = '240px';
    plot.style.minHeight = '112px';
    host.appendChild(plot);
    var ys = spec.values.slice();
    var latest = null;
    var missing = 0;
    ys.forEach(function (value) {
      if (value == null) missing += 1;
      else latest = value;
    });
    if (global.uPlot) {
      var accent = spec.accent || APPLE_BLUE;
      var opts = {
        width: Math.max(240, spec.width || 480),
        height: Math.max(112, spec.height || 160),
        cursor: { show: true },
        legend: { show: false },
        series: [
          {},
          {
            label: spec.label || 'Series',
            stroke: accent,
            fill: spec.area ? 'rgba(10,132,255,0.16)' : undefined,
            width: 1.5,
            spanGaps: false
          }
        ],
        axes: [
          { stroke: MUTED, grid: { show: false }, ticks: { show: false } },
          {
            stroke: MUTED,
            grid: { stroke: GRID, width: 1 },
            size: 56,
            splits: function (u, idx, min, max) { return yTicks(min, max, 4); },
            values: function (u, vals) {
              return vals.map(function (v) { return formatNum(v, spec.digits) + (spec.unit ? ' ' + spec.unit : ''); });
            }
          }
        ]
      };
      new global.uPlot(opts, [spec.times, ys], plot);
    }
    summary(host, (spec.label || 'Series') + ': latest ' + formatNum(latest, spec.digits) + (spec.unit ? ' ' + spec.unit : '') + '. ' + missing + ' missing interval' + (missing === 1 ? '' : 's') + ', shown as gaps.');
    return host;
  }

  function mountBar(host, spec) {
    clear(host);
    var labels = spec.labels;
    var values = spec.values;
    var width = Math.max(240, spec.width || 480);
    var height = Math.max(112, spec.height || 160);
    var padL = 36;
    var padB = 24;
    var padT = 8;
    var padR = 8;
    var max = 0;
    values.forEach(function (v) { if (v != null && v > max) max = v; });
    if (max === 0) max = 1;
    var svg = svgEl('svg', { viewBox: '0 0 ' + width + ' ' + height, width: String(width), height: String(height), role: 'img', 'aria-label': spec.label || 'Bar chart' });
    var plotW = width - padL - padR;
    var plotH = height - padT - padB;
    var gap = 8;
    var barW = (plotW - gap * (labels.length - 1)) / labels.length;
    yTicks(0, max, 4).forEach(function (tick) {
      var y = padT + plotH - (tick / max) * plotH;
      svg.appendChild(svgEl('line', { x1: padL, x2: width - padR, y1: y, y2: y, stroke: GRID }));
      var tickText = svgEl('text', { x: padL - 6, y: y + 4, fill: MUTED, 'text-anchor': 'end', 'font-size': '11' });
      tickText.textContent = formatNum(tick, 0);
      svg.appendChild(tickText);
    });
    labels.forEach(function (label, i) {
      var value = values[i];
      var x = padL + i * (barW + gap);
      if (value == null) {
        svg.appendChild(svgEl('rect', { x: x, y: padT, width: barW, height: plotH, fill: MISSING }));
      } else {
        var h = (value / max) * plotH;
        svg.appendChild(svgEl('rect', { x: x, y: padT + plotH - h, width: barW, height: h, fill: spec.accent || APPLE_BLUE, rx: '4' }));
      }
      var name = svgEl('text', { x: x + barW / 2, y: height - 6, fill: MUTED, 'text-anchor': 'middle', 'font-size': '11' });
      name.textContent = label;
      svg.appendChild(name);
    });
    host.appendChild(svg);
    var parts = labels.map(function (label, i) {
      return label + ' ' + (values[i] == null ? 'No data' : formatNum(values[i], 0) + (spec.unit ? ' ' + spec.unit : ''));
    });
    summary(host, (spec.label || 'Bars') + ', zero baseline. ' + parts.join('; ') + '.');
    return host;
  }

  function mountBullet(host, spec) {
    clear(host);
    var value = spec.value;
    var target = spec.target;
    var width = Math.max(240, spec.width || 360);
    var height = 48;
    var svg = svgEl('svg', { viewBox: '0 0 ' + width + ' 48', width: String(width), height: '48', role: 'img', 'aria-label': spec.label || 'Bullet' });
    var max = Math.max(target || 0, value || 0, 1);
    var track = width - 16;
    svg.appendChild(svgEl('rect', { x: '8', y: '16', width: track, height: '12', rx: '6', fill: 'rgba(120,120,128,0.36)' }));
    if (value != null) {
      svg.appendChild(svgEl('rect', { x: '8', y: '16', width: String((value / max) * track), height: '12', rx: '6', fill: spec.accent || APPLE_BLUE }));
    }
    if (target != null) {
      var tx = 8 + (target / max) * track;
      svg.appendChild(svgEl('line', { x1: tx, x2: tx, y1: '10', y2: '34', stroke: INK, 'stroke-width': '2' }));
    }
    host.appendChild(svg);
    var valueText = value == null ? 'No data' : formatNum(value, spec.digits) + (spec.unit ? ' ' + spec.unit : '');
    var targetText = target == null ? '—' : formatNum(target, spec.digits) + (spec.unit ? ' ' + spec.unit : '');
    summary(host, (spec.label || 'Bullet') + ': ' + valueText + ' of ' + targetText + '.');
    return host;
  }

  function mountHeatmap(host, spec) {
    clear(host);
    var rows = spec.rows || 5;
    var cols = spec.cols || 7;
    var values = spec.values || [];
    var cell = 28;
    var width = cols * cell + 8;
    var height = rows * cell + 8;
    var svg = svgEl('svg', { viewBox: '0 0 ' + width + ' ' + height, width: String(width), height: String(height), role: 'img', 'aria-label': spec.label || 'Heatmap' });
    var known = values.filter(function (v) { return v != null; });
    var max = known.length ? Math.max.apply(null, known) : 1;
    var i;
    for (i = 0; i < rows * cols; i += 1) {
      var value = values[i];
      var x = (i % cols) * cell + 4;
      var y = Math.floor(i / cols) * cell + 4;
      var fill = MISSING;
      if (value != null) {
        var t = value / max;
        fill = 'rgba(10,132,255,' + (0.18 + t * 0.72).toFixed(2) + ')';
      }
      var rect = svgEl('rect', { x: x, y: y, width: cell - 4, height: cell - 4, rx: '4', fill: fill });
      var title = svgEl('title');
      title.textContent = (spec.colLabels ? spec.colLabels[i % cols] + ' ' : '') + (value == null ? 'No data' : formatNum(value, 0));
      rect.appendChild(title);
      svg.appendChild(rect);
    }
    host.appendChild(svg);
    var missing = values.filter(function (v) { return v == null; }).length;
    summary(host, (spec.label || 'Heatmap') + ': ' + known.length + ' filled cells, ' + missing + ' missing. Darker blue is higher. Missing cells stay hatched-neutral.');
    return host;
  }

  function mountRings(host, spec) {
    clear(host);
    var rings = spec.rings || [];
    var size = 160;
    var svg = svgEl('svg', { viewBox: '0 0 160 160', width: '160', height: '160', role: 'img', 'aria-label': 'Activity rings' });
    rings.slice(0, 3).forEach(function (ring, index) {
      var r = 64 - index * 16;
      var c = 2 * Math.PI * r;
      var ratio = ring.goal ? Math.min(ring.value / ring.goal, 1) : 0;
      svg.appendChild(svgEl('circle', { cx: '80', cy: '80', r: r, fill: 'none', stroke: 'rgba(255,255,255,0.12)', 'stroke-width': '12' }));
      svg.appendChild(svgEl('circle', {
        cx: '80', cy: '80', r: r, fill: 'none',
        stroke: RING[index], 'stroke-width': '12', 'stroke-linecap': 'round',
        'stroke-dasharray': (c * ratio) + ' ' + c,
        transform: 'rotate(-90 80 80)'
      }));
    });
    host.appendChild(svg);
    var lines = rings.map(function (ring, index) {
      return (ring.label || RING[index]) + ' ' + formatNum(ring.value, 0) + ' of ' + formatNum(ring.goal, 0) + (ring.unit ? ' ' + ring.unit : '');
    });
    summary(host, lines.join('. ') + '.');
    return host;
  }

  global.VetaCharts = {
    mountLine: mountLine,
    mountBar: mountBar,
    mountBullet: mountBullet,
    mountHeatmap: mountHeatmap,
    mountRings: mountRings
  };
}(window));
