/* VetaOS chart kit. Time series uses vendored uPlot 1.6.32. Other marks are SVG/DOM. */
(function (global) {
  'use strict';

  var APPLE_BLUE = '#0A84FF';
  var INK = 'rgba(255,255,255,0.92)';
  var MUTED = 'rgba(235,235,245,0.60)';
  var GRID = 'rgba(255,255,255,0.12)';
  var AXIS_FONT = '12px Geist, system-ui, sans-serif';
  var WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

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
    if (host._chart && typeof host._chart.destroy === 'function') host._chart.destroy();
    if (host._chartRo) host._chartRo.disconnect();
    host._chart = null;
    host._chartRo = null;
    while (host.firstChild) host.removeChild(host.firstChild);
  }

  function summary(host, text) {
    host.appendChild(el('p', { className: 'chart-summary' }, text));
  }

  function formatNum(value, digits) {
    if (value == null || Number.isNaN(value)) return 'No data';
    var n = Number(value);
    var magnitude = Math.abs(n);
    if (magnitude >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (magnitude >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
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

  function measure(text, font) {
    if (!measure.ctx) {
      measure.ctx = document.createElement('canvas').getContext('2d');
    }
    measure.ctx.font = font || AXIS_FONT;
    return Math.ceil(measure.ctx.measureText(String(text)).width);
  }

  function axisSize(values, floor, font) {
    var max = floor || 48;
    (values || []).forEach(function (value) {
      var text = Array.isArray(value) ? value.filter(Boolean).join(' ') : String(value == null ? '' : value);
      max = Math.max(max, measure(text, font) + 16);
    });
    return max;
  }

  function watch(host, draw) {
    function run() {
      var width = host.clientWidth;
      if (width < 32) return;
      draw(width);
    }
    if (typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(run);
      ro.observe(host);
      host._chartRo = ro;
    }
    run();
  }

  function niceStep(span, count) {
    var raw = span / Math.max(1, (count || 4) - 1);
    if (!(raw > 0) || !isFinite(raw)) return 1;
    var pow = Math.pow(10, Math.floor(Math.log10(raw)));
    var n = raw / pow;
    var step = 1;
    if (n > 5) step = 10;
    else if (n > 2) step = 5;
    else if (n > 1) step = 2;
    return step * pow;
  }

  function niceTickList(min, max, count) {
    var step = niceStep(max - min, count || 5);
    var end = Math.ceil((max - 1e-9) / step) * step;
    if (end <= min) end = min + step;
    var out = [];
    var guard = 0;
    for (var value = min; value <= end + step * 0.01 && guard < 12; value += step, guard += 1) {
      out.push(Math.round(value * 1000) / 1000);
    }
    return { max: end, ticks: out, step: step };
  }

  function plotBox(containerWidth, ySize, height) {
    var width = Math.max(containerWidth, 240 + ySize);
    return { width: width, height: height || 168, plotW: width - ySize, plotH: 112 };
  }

  function mountSvgLine(host, spec) {
    clear(host);
    host.classList.add('chart-host');
    var frame = el('div', { className: 'chart-frame' });
    host.appendChild(frame);
    var values = spec.values || [];
    var labels = spec.labels || [];
    var digits = spec.digits == null ? 1 : spec.digits;

    function draw(containerWidth) {
      while (frame.firstChild) frame.removeChild(frame.firstChild);
      var known = values.filter(function (value) { return value != null; });
      if (!known.length) {
        frame.appendChild(el('p', { className: 'chart-empty' }, 'No data for ' + (spec.label || 'this series') + '.'));
        return;
      }
      var dataMin = Math.min.apply(null, known);
      var dataMax = Math.max.apply(null, known);
      var span = dataMax - dataMin || 1;
      var min = dataMin - span * 0.12;
      var max = dataMax + span * 0.12;
      if (spec.nice) {
        var step = niceStep(max - min, 4);
        min = Math.floor(min / step) * step;
        max = Math.ceil(max / step) * step;
        if (max === min) max = min + step;
      }
      var height = spec.fill && frame.clientHeight > 80 ? frame.clientHeight : 168;
      var tickNums = [];
      var tickStep = niceStep(max - min, 4);
      var guard = 0;
      for (var tick = min; tick <= max + tickStep * 0.01 && guard < 8; tick += tickStep, guard += 1) {
        tickNums.push(Math.round(tick * 1000) / 1000);
      }
      var axisColor = spec.axisColor || MUTED;
      var gridColor = spec.gridColor || GRID;
      var ySize = axisSize(tickNums.map(function (value) { return formatNum(value, digits); }).concat([spec.unit || 'lb']), 48);
      var width = Math.max(containerWidth, 240);
      var padL = ySize;
      var padR = spec.padR != null ? spec.padR : 12;
      var padT = spec.padT != null ? spec.padT : 16;
      var padB = spec.padB != null ? spec.padB : 28;
      var axisGap = spec.axisGap != null ? spec.axisGap : 8;
      var plotW = Math.max(32, width - padL - padR);
      var plotH = Math.max(32, height - padT - padB);
      var svg = svgEl('svg', {
        viewBox: '0 0 ' + width + ' ' + height,
        width: '100%',
        height: String(height),
        role: 'img',
        'aria-label': (spec.label || 'Line chart') + (spec.unit ? ', ' + spec.unit : '')
      });
      function xAt(index) {
        if (values.length <= 1) return padL + plotW / 2;
        return padL + (index / (values.length - 1)) * plotW;
      }
      function yAt(value) {
        return padT + plotH - ((value - min) / (max - min)) * plotH;
      }
      tickNums.forEach(function (value) {
        var y = yAt(value);
        svg.appendChild(svgEl('line', { x1: padL, x2: width - padR, y1: y, y2: y, stroke: gridColor }));
        var tickText = svgEl('text', {
          x: padL - axisGap,
          y: y + 4,
          fill: axisColor,
          'text-anchor': 'end',
          'font-size': '12',
          'font-family': 'Geist, system-ui, sans-serif'
        });
        tickText.textContent = formatNum(value, digits);
        svg.appendChild(tickText);
      });
      var maxLabels = Math.max(2, Math.floor(plotW / 64));
      var count = Math.min(values.length, maxLabels);
      var indexes = [];
      var n;
      for (n = 0; n < count; n += 1) indexes.push(Math.round(n * (values.length - 1) / Math.max(1, count - 1)));
      indexes.forEach(function (index, order) {
        if (labels[index] == null) return;
        var anchor = order === 0 ? 'start' : (order === indexes.length - 1 ? 'end' : 'middle');
        var x = order === 0 ? padL : (order === indexes.length - 1 ? width - padR : xAt(index));
        var name = svgEl('text', {
          x: x,
          y: height - 8,
          fill: axisColor,
          'text-anchor': anchor,
          'font-size': '12',
          'font-family': 'Geist, system-ui, sans-serif'
        });
        name.textContent = labels[index];
        svg.appendChild(name);
      });
      var line = '';
      var area = '';
      var drawing = false;
      values.forEach(function (value, index) {
        if (value == null) {
          drawing = false;
          return;
        }
        var cmd = (drawing ? 'L' : 'M') + xAt(index) + ' ' + yAt(value);
        line += cmd + ' ';
        if (!drawing) area += 'M' + xAt(index) + ' ' + (padT + plotH) + ' L' + xAt(index) + ' ' + yAt(value) + ' ';
        else area += 'L' + xAt(index) + ' ' + yAt(value) + ' ';
        drawing = true;
      });
      var lastIndex = -1;
      values.forEach(function (value, index) { if (value != null) lastIndex = index; });
      if (lastIndex >= 0) area += 'L' + xAt(lastIndex) + ' ' + (padT + plotH) + ' Z';
      svg.appendChild(svgEl('path', { d: area.trim(), fill: spec.fillColor || 'rgba(100,210,255,0.16)', stroke: 'none' }));
      svg.appendChild(svgEl('path', {
        d: line.trim(),
        fill: 'none',
        stroke: spec.accent || APPLE_BLUE,
        'stroke-width': '2',
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round'
      }));
      if (lastIndex >= 0) {
        svg.appendChild(svgEl('circle', {
          cx: xAt(lastIndex),
          cy: yAt(values[lastIndex]),
          r: '3.5',
          fill: spec.accent || APPLE_BLUE
        }));
      }
      frame.appendChild(svg);
    }

    watch(frame, draw);
    var latest = null;
    values.forEach(function (value) { if (value != null) latest = value; });
    summary(host, (spec.label || 'Series') + ': latest ' + formatNum(latest, digits) + (spec.unit ? ' ' + spec.unit : '') + '.');
    return host;
  }

  function mountLine(host, spec) {
    if (spec && spec.svg) return mountSvgLine(host, spec);
    clear(host);
    host.classList.add('chart-host');
    var frame = el('div', { className: 'chart-frame' });
    var plot = el('div', { className: 'chart-plot', role: 'img', 'aria-label': spec.label || 'Time series' });
    frame.appendChild(plot);
    host.appendChild(frame);
    var ys = spec.values.slice();
    var latest = null;
    var missing = 0;
    var known = [];
    ys.forEach(function (value) {
      if (value == null) missing += 1;
      else {
        latest = value;
        known.push(value);
      }
    });
    var unit = spec.unit ? ' ' + spec.unit : '';
    if (!known.length) {
      plot.appendChild(el('p', { className: 'chart-empty' }, 'No data for ' + (spec.label || 'this series') + '.'));
    } else if (global.uPlot) {
      var min = Math.min.apply(null, known);
      var max = Math.max.apply(null, known);
      var preview = yTicks(min, max, 4).map(function (v) { return formatNum(v, spec.digits); });
      var ySize = axisSize(preview, 56);
      var accent = spec.accent || APPLE_BLUE;
      watch(frame, function (containerWidth) {
        var box = plotBox(containerWidth, ySize);
        var opts = {
          width: box.width,
          height: box.height,
          cursor: { show: true },
          legend: { show: false },
          padding: [8, 8, 0, 0],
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
            {
              stroke: MUTED,
              font: AXIS_FONT,
              grid: { show: false },
              ticks: { show: false },
              size: function (u, values) { return axisSize(values, 28); }
            },
            {
              stroke: MUTED,
              font: AXIS_FONT,
              label: spec.unit || '',
              labelSize: 28,
              labelFont: AXIS_FONT,
              gap: 8,
              grid: { stroke: GRID, width: 1 },
              size: function (u, values) { return axisSize(values, ySize); },
              splits: function (u, idx, lo, hi) { return yTicks(lo, hi, 4); },
              values: function (u, vals) {
                return vals.map(function (v) { return formatNum(v, spec.digits); });
              }
            }
          ]
        };
        if (host._chart) host._chart.destroy();
        host._chart = new global.uPlot(opts, [spec.times, ys], plot);
      });
    } else {
      plot.appendChild(el('p', { className: 'chart-empty' }, 'Chart did not load. Reload the page.'));
    }
    summary(host, (spec.label || 'Series') + ': latest ' + formatNum(latest, spec.digits) + unit + '. ' + missing + ' missing interval' + (missing === 1 ? '' : 's') + ', shown as gaps.');
    return host;
  }

  function mountBar(host, spec) {
    clear(host);
    host.classList.add('chart-host');
    var frame = el('div', { className: 'chart-frame' });
    host.appendChild(frame);
    var labels = spec.labels;
    var values = spec.values;
    var unit = spec.unit || '';

    function draw(containerWidth) {
      while (frame.firstChild) frame.removeChild(frame.firstChild);
      var min = 0;
      var max = 0;
      values.forEach(function (v) { if (v != null) { min = Math.min(min, v); max = Math.max(max, v); } });
      if (min === max) max = 1;
      if (spec.lifeFocus) max = Math.max(8, Math.ceil(max / 2) * 2);
      if (spec.goal != null && !spec.lifeFocus) max = Math.max(max, Number(spec.goal));
      var plotHeight = spec.fill && frame.clientHeight > 80 ? frame.clientHeight : 168;
      var padB = 36;
      var padT = spec.hideUnit ? 12 : 20;
      var room = plotHeight - padT - padB;
      var tickCount = room < 96 ? 3 : room < 140 ? 4 : 5;
      var tickNums = spec.lifeFocus ? [0, 2, 4, 6, 8] : yTicks(min, max, 4);
      if (spec.ticks && !spec.lifeFocus) {
        tickNums = spec.ticks.slice();
        max = Math.max(max, tickNums[tickNums.length - 1]);
        min = Math.min(min, tickNums[0]);
      } else if (spec.nice && !spec.lifeFocus) {
        var nice = niceTickList(0, max, tickCount);
        max = nice.max;
        tickNums = nice.ticks;
      }
      var ticks = tickNums.map(function (v) { return formatNum(v, 0); });
      var ySize = axisSize(ticks.concat([spec.hideUnit ? '' : (unit || 'min')]), 40);
      var box = plotBox(containerWidth, ySize, plotHeight);
      var width = box.width;
      var height = box.height;
      var padL = ySize;
      var padR = 8;
      var svg = svgEl('svg', {
        viewBox: '0 0 ' + width + ' ' + height,
        width: '100%',
        height: String(height),
        preserveAspectRatio: 'none',
        role: 'img',
        'aria-label': (spec.label || 'Bar chart') + (unit ? ', ' + unit : '')
      });
      var axisColor = spec.axisColor || MUTED;
      var gridColor = spec.gridColor || GRID;
      var axisGap = spec.axisGap != null ? spec.axisGap : 8;
      var plotW = width - padL - padR;
      var plotH = height - padT - padB;
      var gap = 8;
      var cellW = plotW / labels.length;
      var barW = spec.lifeFocus ? Math.min(48, cellW - 8) : (plotW - gap * (labels.length - 1)) / labels.length;
      function position(value) { return padT + plotH - ((value - min) / (max - min)) * plotH; }
      (spec.lifeFocus ? [0,2,4,6,8] : tickNums).forEach(function (tick) {
        var y = position(tick);
        svg.appendChild(svgEl('line', { x1: padL, x2: width - padR, y1: y, y2: y, stroke: gridColor }));
        var tickText = svgEl('text', {
          x: padL - axisGap,
          y: y + 4,
          fill: axisColor,
          'text-anchor': 'end',
          'font-size': '12',
          'font-family': 'Geist, system-ui, sans-serif'
        });
        tickText.textContent = formatNum(tick, 0);
        svg.appendChild(tickText);
      });
      labels.forEach(function (label, i) {
        var value = values[i];
        var x = spec.lifeFocus ? padL + i * cellW + (cellW - barW) / 2 : padL + i * (barW + gap);
        var name = svgEl('text', {
          x: x + barW / 2,
          y: height - 22,
          fill: axisColor,
          'text-anchor': 'middle',
          'font-size': '12',
          'font-family': 'Geist, system-ui, sans-serif'
        });
        var shortLabel = String(label);
        while (shortLabel.length && measure(shortLabel + '…') > barW) shortLabel = shortLabel.slice(0, -1);
        if (shortLabel !== String(label)) {
          name.textContent = shortLabel + '…';
          var title = svgEl('title');
          title.textContent = label;
          name.appendChild(title);
        } else name.textContent = label;
        svg.appendChild(name);
        if (value == null) {
          svg.appendChild(svgEl('line', {
            x1: x + 4,
            x2: x + barW - 4,
            y1: position(0),
            y2: position(0),
            stroke: MUTED,
            'stroke-width': '1'
          }));
          var missing = svgEl('text', {
            x: x + barW / 2,
            y: height - 6,
            fill: MUTED,
            'text-anchor': 'middle',
            'font-size': '10',
            'font-family': 'Geist, system-ui, sans-serif'
          });
          missing.textContent = 'no data';
          svg.appendChild(missing);
        } else {
          var h = Math.max(value === 0 ? 2 : 0, Math.abs(position(value) - position(0)));
          svg.appendChild(svgEl('rect', {
            x: x,
            y: value < 0 ? position(0) : position(0) - h,
            width: barW,
            height: h,
            fill: spec.accent || APPLE_BLUE,
            rx: spec.lifeFocus ? '6' : '4',
            'fill-opacity': spec.lifeFocus ? '.7' : (typeof spec.highlightIndex === 'number' && i !== spec.highlightIndex ? '0.42' : '1')
          }));
          if (spec.lifeFocus) { var valueText = svgEl('text', {x:x + barW / 2, y:position(value) - 5, fill:INK, 'text-anchor':'middle', 'font-size':'12'}); valueText.textContent = formatNum(value, 1); svg.appendChild(valueText); }
        }
      });
      if (spec.goal != null && !spec.lifeFocus) {
        var goalY = position(Number(spec.goal));
        svg.appendChild(svgEl('line', {
          x1: padL,
          x2: width - padR,
          y1: goalY,
          y2: goalY,
          stroke: 'rgba(255,255,255,0.72)',
          'stroke-dasharray': '4 4',
          'stroke-width': '1'
        }));
      }
      frame.appendChild(svg);
    }

    watch(frame, draw);
    var parts = labels.map(function (label, i) {
      return label + ' ' + (values[i] == null ? 'No data' : formatNum(values[i], 0) + (unit ? ' ' + unit : ''));
    });
    summary(host, (spec.label || 'Bars') + (unit ? ' (' + unit + ')' : '') + ', zero baseline. ' + parts.join('; ') + '.');
    return host;
  }

  function mountBullet(host, spec) {
    clear(host);
    host.classList.add('chart-host');
    var frame = el('div', { className: 'chart-frame' });
    host.appendChild(frame);
    var value = spec.value;
    var target = spec.target;
    var unit = spec.unit || '';

    function draw(containerWidth) {
      while (frame.firstChild) frame.removeChild(frame.firstChild);
      var width = Math.max(containerWidth, 240);
      var height = 72;
      var svg = svgEl('svg', {
        viewBox: '0 0 ' + width + ' 72',
        width: '100%',
        height: '72',
        role: 'img',
        'aria-label': spec.label || 'Bullet'
      });
      var max = Math.max(target || 0, value || 0, 1);
      var track = width - 16;
      svg.appendChild(svgEl('rect', { x: '8', y: '28', width: track, height: '12', rx: '6', fill: 'rgba(120,120,128,0.36)' }));
      if (value != null) {
        svg.appendChild(svgEl('rect', {
          x: '8',
          y: '28',
          width: String(Math.max(4, (value / max) * track)),
          height: '12',
          rx: '6',
          fill: spec.accent || APPLE_BLUE
        }));
      }
      if (target != null) {
        var tx = 8 + (target / max) * track;
        svg.appendChild(svgEl('line', { x1: tx, x2: tx, y1: '20', y2: '48', stroke: INK, 'stroke-width': '2' }));
      }
      var valueLabel = value == null ? 'No data' : formatNum(value, spec.digits) + (unit ? ' ' + unit : '');
      var targetLabel = target == null ? 'No target' : formatNum(target, spec.digits) + (unit ? ' ' + unit : '');
      var left = svgEl('text', { x: '8', y: '16', fill: INK, 'font-size': '12', 'font-family': 'Geist, system-ui, sans-serif' });
      left.textContent = valueLabel + ' / ' + targetLabel + (target ? ' · ' + Math.round(value / target * 100) + '%' : '');
      var right = svgEl('text', {
        x: width - 8,
        y: '64',
        fill: MUTED,
        'text-anchor': 'end',
        'font-size': '12',
        'font-family': 'Geist, system-ui, sans-serif'
      });
      right.textContent = ''; 
      svg.appendChild(left);
      svg.appendChild(right);
      frame.appendChild(svg);
    }

    watch(frame, draw);
    var valueText = value == null ? 'No data' : formatNum(value, spec.digits) + (unit ? ' ' + unit : '');
    var targetText = target == null ? '—' : formatNum(target, spec.digits) + (unit ? ' ' + unit : '');
    summary(host, (spec.label || 'Bullet') + ': ' + valueText + ' of ' + targetText + '.');
    return host;
  }

  function dateLabel(index, spec) {
    if (spec.colLabels && spec.colLabels[index]) return spec.colLabels[index];
    var start = spec.start ? new Date(spec.start) : new Date(2026, 10, 23);
    var day = new Date(start.getTime());
    day.setDate(start.getDate() + index);
    return (day.getMonth() + 1) + '/' + day.getDate();
  }

  function mountHeatmap(host, spec) {
    clear(host);
    host.classList.add('chart-host');
    var frame = el('div', { className: 'chart-frame chart-heat' });
    host.appendChild(frame);
    var rows = spec.rows || 5;
    var cols = spec.cols || 7;
    var values = spec.values || [];
    var rowLabels = spec.rowLabels || WEEKDAYS.slice(0, rows);

    function draw(containerWidth) {
      while (frame.firstChild) frame.removeChild(frame.firstChild);
      var labelW = 40;
      var width = Math.max(containerWidth, 240);
      var cell = Math.max(24, Math.floor((width - labelW - 8) / cols));
      var height = 20 + rows * (cell + 4) + 8;
      var svg = svgEl('svg', {
        viewBox: '0 0 ' + width + ' ' + height,
        width: '100%',
        height: String(height),
        role: 'img',
        'aria-label': spec.label || 'Heatmap'
      });
      var i;
      for (i = 0; i < cols; i += 1) {
        var col = svgEl('text', {
          x: labelW + i * cell + cell / 2,
          y: 12,
          fill: MUTED,
          'text-anchor': 'middle',
          'font-size': '11',
          'font-family': 'Geist, system-ui, sans-serif'
        });
        col.textContent = dateLabel(i, spec);
        svg.appendChild(col);
      }
      var known = values.filter(function (v) { return v != null; });
      var max = known.length ? Math.max.apply(null, known) : 1;
      for (i = 0; i < rows; i += 1) {
        var row = svgEl('text', {
          x: 0,
          y: 20 + i * cell + cell / 2,
          fill: MUTED,
          'font-size': '11',
          'font-family': 'Geist, system-ui, sans-serif'
        });
        row.textContent = rowLabels[i] || '';
        svg.appendChild(row);
      }
      for (i = 0; i < rows * cols; i += 1) {
        var value = values[i];
        var x = labelW + (i % cols) * cell;
        var y = 20 + Math.floor(i / cols) * cell;
        var fill = 'rgba(235,235,245,0.12)';
        if (value != null) {
          var t = max ? value / max : 0;
          fill = 'rgba(10,132,255,' + (0.18 + t * 0.72).toFixed(2) + ')';
        }
        var rect = svgEl('rect', { x: x, y: y, width: cell - 4, height: cell - 4, rx: '4', fill: fill });
        var title = svgEl('title');
        title.textContent = (rowLabels[Math.floor(i / cols)] || '') + ' ' + dateLabel(i % cols, spec) + ': ' + (value == null ? 'No data' : formatNum(value, 0));
        rect.appendChild(title);
        svg.appendChild(rect);
      }
      frame.appendChild(svg);
      var legend = el('div', { className: 'chart-legend' });
      [
        ['rgba(235,235,245,0.12)', 'No data'],
        ['rgba(10,132,255,0.28)', 'Low'],
        ['rgba(10,132,255,0.90)', 'High']
      ].forEach(function (item) {
        var swatch = el('span', { className: 'chart-swatch' });
        swatch.style.background = item[0];
        var row = el('span', { className: 'chart-legend-item' });
        row.appendChild(swatch);
        row.appendChild(document.createTextNode(item[1]));
        legend.appendChild(row);
      });
      frame.appendChild(legend);
    }

    watch(frame, draw);
    var knownCount = values.filter(function (v) { return v != null; }).length;
    var missing = values.filter(function (v) { return v == null; }).length;
    summary(host, (spec.label || 'Heatmap') + ': ' + knownCount + ' filled cells, ' + missing + ' missing. Darker blue is higher. Weekdays label the rows. Dates label the columns.');
    return host;
  }

  function mountRings(host, spec) {
    clear(host);
    host.classList.add('chart-host');
    var frame = el('div', { className: 'chart-frame chart-rings' });
    host.appendChild(frame);
    var rings = spec.rings || [];
    var svg = svgEl('svg', { viewBox: '0 0 160 160', width: '160', height: '160', role: 'img', 'aria-label': 'Activity rings' });
    var colors = ['#FA114F', '#92E82A', '#1EEAEF'];
    rings.slice(0, 3).forEach(function (ring, index) {
      var r = 64 - index * 16;
      var c = 2 * Math.PI * r;
      var ratio = ring.goal ? Math.min(ring.value / ring.goal, 1) : 0;
      svg.appendChild(svgEl('circle', { cx: '80', cy: '80', r: r, fill: 'none', stroke: 'rgba(255,255,255,0.12)', 'stroke-width': '12' }));
      svg.appendChild(svgEl('circle', {
        cx: '80', cy: '80', r: r, fill: 'none',
        stroke: colors[index], 'stroke-width': '12', 'stroke-linecap': 'round',
        'stroke-dasharray': (c * ratio) + ' ' + c,
        transform: 'rotate(-90 80 80)'
      }));
    });
    frame.appendChild(svg);
    var list = el('ul', { className: 'chart-ring-values' });
    rings.forEach(function (ring, index) {
      var item = el('li');
      var swatch = el('span', { className: 'chart-swatch' });
      swatch.style.background = colors[index] || APPLE_BLUE;
      item.appendChild(swatch);
      item.appendChild(document.createTextNode(
        (ring.label || 'Ring') + ' ' + formatNum(ring.value, 0) + ' / ' + formatNum(ring.goal, 0) + (ring.unit ? ' ' + ring.unit : '')
      ));
      list.appendChild(item);
    });
    frame.appendChild(list);
    var lines = rings.map(function (ring) {
      return (ring.label || 'Ring') + ' ' + formatNum(ring.value, 0) + ' of ' + formatNum(ring.goal, 0) + (ring.unit ? ' ' + ring.unit : '');
    });
    summary(host, lines.join('. ') + '.');
    return host;
  }

  // demo data: no history fixture
  var FLEET_DEMO_HISTORY = {
    hours: Array.from({length: 48}, function (_, i) { return i * 24 / 47; }),
    outcomes: [[12, 14, 13, 16, 15, 18, 17], [4, 3, 5, 3, 4, 2, 3], [1, 2, 1, 2, 1, 2, 1]]
  };

  function mountFleetHistory(lineHost, barHost, selectedIndex, harnesses) {
    var latency = (harnesses || []).map(function (h, i) {
      var base = parseFloat(h.sampleLatency) || 20;
      return FLEET_DEMO_HISTORY.hours.map(function (_, j) {
        return Math.max(0, base + Math.sin(j / 6 + i) * 2 + Math.sin(j / 13 + i * 2) * 1.5 + Math.sin(j * .7 + i) * .35);
      });
    });
    clear(lineHost); clear(barHost);
    lineHost.setAttribute('role', 'img');
    lineHost.setAttribute('aria-label', 'Demo latency over 24 hours in milliseconds, by harness');
    watch(lineHost, function (width) {
      if (!global.uPlot) return;
      if (lineHost._chart) lineHost._chart.destroy();
      var height = Math.max(100, lineHost.clientHeight);
      var series = [{}].concat(latency.map(function (_, i) {
        return {stroke: i === selectedIndex ? '#6FE3FF' : 'rgba(190,200,210,.25)', width: i === selectedIndex ? 2 : 1, points: {show: false}};
      }));
      lineHost._chart = new global.uPlot({width: width, height: height, legend: {show: false}, cursor: {show: false}, scales: {x: {time: false, range: [0,24]}, y: {range: function (u, lo, hi) { return [0, Math.ceil(hi / 20) * 20]; }}}, series: series,
        axes: [{stroke: MUTED, font: '11px Geist Mono, monospace', size: 24, grid: {show:false}, splits: function () { return [0,6,12,18,24]; }, values: function (u, values) { return values.map(function (v) { return String(v).padStart(2, '0'); }); }},
          {stroke: MUTED, font: '11px Geist Mono, monospace', size: 32, grid: {stroke: GRID, width: 1}}]
      }, [FLEET_DEMO_HISTORY.hours].concat(latency), lineHost);
    });
    barHost.setAttribute('role', 'img');
    barHost.setAttribute('aria-label', 'Demo gate outcomes by day in runs, stacked from zero');
    watch(barHost, function (width) {
      barHost.replaceChildren();
      var height = Math.max(100, barHost.clientHeight), left = 30, bottom = 24, top = 8;
      var svg = svgEl('svg', {width: width, height: height, viewBox: '0 0 ' + width + ' ' + height});
      var max = 25, ph = height - top - bottom, pw = width - left - 8;
      [0,5,10,15,20,25].forEach(function (v) {
        var y = top + ph * (1-v/max);
        svg.appendChild(svgEl('line', {x1:left, x2:width-8, y1:y, y2:y, stroke:GRID}));
        var text = svgEl('text', {x:left-6, y:y+3, fill:MUTED, 'text-anchor':'end', 'font-size':'11', 'font-family':'monospace'}); text.textContent = v; svg.appendChild(text);
      });
      WEEKDAYS.forEach(function (day, i) {
        var cell = pw / 7, x = left + cell * i + cell * .2, w = cell * .6, offset = 0;
        FLEET_DEMO_HISTORY.outcomes.forEach(function (values, j) { var h = ph * values[i] / max; offset += h; svg.appendChild(svgEl('rect', {x:x, y:top+ph-offset, width:w, height:h, fill:['#6FE3FF','#88939e','#FF6B6B'][j]})); });
        var text = svgEl('text', {x:x+w/2, y:height-5, fill:MUTED, 'text-anchor':'middle', 'font-size':'11', 'font-family':'monospace'}); text.textContent=day; svg.appendChild(text);
      });
      barHost.appendChild(svg);
    });
  }

  function isReducedMotion() {
    if (typeof document !== 'undefined' && document.documentElement && typeof document.documentElement.getAttribute === 'function') {
      if (document.documentElement.getAttribute('data-motion') === 'reduced') return true;
    }
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      try {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      } catch (_err) {
        // ignore matchMedia errors in minimal environments
      }
    }
    return false;
  }

  function clearPriceOverlays(host) {
    if (host._traceTimer) {
      clearTimeout(host._traceTimer);
      host._traceTimer = null;
    }
    if (host._traceOverlay && host._traceOverlay.parentNode) {
      host._traceOverlay.parentNode.removeChild(host._traceOverlay);
    }
    if (host._traceIncoming && host._traceIncoming.parentNode) {
      host._traceIncoming.parentNode.removeChild(host._traceIncoming);
    }
    host._traceOverlay = null;
    host._traceIncoming = null;
  }

  function capturePlotCanvas(sourceCanvas, sx, sy, sw, sh, className) {
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
    var out = document.createElement('canvas');
    if (!out || typeof out.getContext !== 'function') return null;
    out.className = className;
    out.setAttribute('aria-hidden', 'true');
    out.width = Math.max(1, Math.round(sw));
    out.height = Math.max(1, Math.round(sh));
    var ctx = out.getContext('2d');
    if (!ctx || typeof ctx.drawImage !== 'function') return null;
    ctx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, out.width, out.height);
    return out;
  }

  function mountPrice(host, spec) {
    var reduced = Boolean(spec.reducedMotion || isReducedMotion());
    var prevMeta = host._priceMeta || null;
    var prevChart = host._chart || null;
    var isRangeChange = Boolean(
      !reduced &&
      prevMeta &&
      spec.symbol != null &&
      spec.range != null &&
      prevMeta.symbol === spec.symbol &&
      prevMeta.range !== spec.range
    );

    var oldOverlay = null;
    if (isRangeChange && prevChart && prevChart.ctx && prevChart.ctx.canvas && prevChart.bbox && prevChart.bbox.width > 0 && prevChart.bbox.height > 0 && prevChart.over) {
      var sourceCanvas = host._traceIncoming || prevChart.ctx.canvas;
      var sx = host._traceIncoming ? 0 : prevChart.bbox.left;
      var sy = host._traceIncoming ? 0 : prevChart.bbox.top;
      var sw = host._traceIncoming ? host._traceIncoming.width : prevChart.bbox.width;
      var sh = host._traceIncoming ? host._traceIncoming.height : prevChart.bbox.height;
      oldOverlay = capturePlotCanvas(sourceCanvas, sx, sy, sw, sh, 'money-trace-overlay');
    }

    clearPriceOverlays(host);

    var frame = host._priceFrame;
    var plot = host._pricePlot;
    var readout = host._priceReadout;
    var summaryNode = host._priceSummary;
    if (!frame || !plot || !readout) {
      clear(host);
      host.classList.add('chart-host');
      frame = el('div', { className: 'chart-frame chart-price-frame' });
      plot = el('div', { className: 'chart-plot', role: 'img', 'aria-label': spec.label || 'Price' });
      readout = el('div', { className: 'chart-readout' });
      readout.setAttribute('aria-live', 'polite');
      frame.appendChild(plot);
      frame.appendChild(readout);
      host.appendChild(frame);
      summaryNode = el('p', { className: 'chart-summary' }, '');
      host.appendChild(summaryNode);
      host._priceFrame = frame;
      host._pricePlot = plot;
      host._priceReadout = readout;
      host._priceSummary = summaryNode;
    } else {
      plot.setAttribute('aria-label', spec.label || 'Price');
    }

    host._priceMeta = { symbol: spec.symbol, range: spec.range };
    host._priceSpec = spec;

    var times = spec.times || [];
    var values = (spec.values || []).slice();
    var prevClose = spec.prevClose;
    var prev = values.map(function () { return prevClose; });
    var accent = spec.accent || '#30D158';
    var fill = spec.fill || (accent === '#FF453A' ? 'rgba(255,69,58,0.20)' : 'rgba(48,209,88,0.20)');
    var digits = spec.digits == null ? 2 : spec.digits;

    var axisFont = spec.axisFont || '11px -apple-system, BlinkMacSystemFont, system-ui, sans-serif';
    var axisColor = spec.axisColor || MUTED;
    var gridColor = spec.gridColor || GRID;
    var pad = Array.isArray(spec.padding) ? spec.padding : [12, 8, 0, 24];
    var xAxisSize = spec.xAxisSize != null ? spec.xAxisSize : 28;
    var xAxisGap = spec.xAxisGap != null ? spec.xAxisGap : 8;
    var yAxisGap = spec.yAxisGap != null ? spec.yAxisGap : 8;

    function formatTick(ts) {
      if (typeof spec.tickLabel === 'function') return spec.tickLabel(ts);
      return new Date(ts * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
    }

    function draw(containerWidth, animateRange) {
      var activeSpec = host._priceSpec || spec;
      var height = frame.clientHeight || 0;
      if (containerWidth < 32 || height < 80 || !global.uPlot) return;
      if (host._chart && typeof host._chart.destroy === 'function') host._chart.destroy();

      var t = activeSpec.times || [];
      var v = (activeSpec.values || []).slice();
      var pc = activeSpec.prevClose;
      var pArr = v.map(function () { return pc; });
      var ac = activeSpec.accent || '#30D158';
      var fl = activeSpec.fill || (ac === '#FF453A' ? 'rgba(255,69,58,0.20)' : 'rgba(48,209,88,0.20)');
      var dg = activeSpec.digits == null ? 2 : activeSpec.digits;
      var aFont = activeSpec.axisFont || axisFont;
      var aColor = activeSpec.axisColor || axisColor;
      var gColor = activeSpec.gridColor || gridColor;
      var pPad = Array.isArray(activeSpec.padding) ? activeSpec.padding : pad;
      var xSize = activeSpec.xAxisSize != null ? activeSpec.xAxisSize : xAxisSize;
      var xGap = activeSpec.xAxisGap != null ? activeSpec.xAxisGap : xAxisGap;
      var yGap = activeSpec.yAxisGap != null ? activeSpec.yAxisGap : yAxisGap;
      var fmt = function (ts) {
        if (typeof activeSpec.tickLabel === 'function') return activeSpec.tickLabel(ts);
        return new Date(ts * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
      };

      var known = v.filter(function (value) { return value != null; });
      var yPreview = known.concat(pc == null ? [] : [pc]);
      var ySize = axisSize(yPreview.map(function (value) { return '$' + Number(value).toFixed(dg); }), 56, aFont);
      var gridSnapshot = null;
      var transitionDone = false;

      var hooks = {
        setCursor: [function (u) {
          var idx = u.cursor.idx;
          var price = idx == null ? null : u.data[1][idx];
          var ts = idx == null ? null : u.data[0][idx];
          if (price == null || ts == null) {
            readout.textContent = '';
            readout.style.opacity = '0';
            return;
          }
          readout.style.opacity = '1';
          readout.textContent = '$' + Number(price).toFixed(dg) + '  ' + fmt(ts);
          var left = (u.cursor.left || 0) + 12;
          var top = Math.max(8, (u.cursor.top || 0) - 32);
          if (left > u.width - 160) left = Math.max(8, (u.cursor.left || 0) - 148);
          readout.style.left = left + 'px';
          readout.style.top = top + 'px';
        }]
      };

      if (animateRange && oldOverlay) {
        hooks.drawAxes = [function (u) {
          if (transitionDone || !u.ctx || !u.bbox || u.bbox.width <= 0 || u.bbox.height <= 0) return;
          gridSnapshot = capturePlotCanvas(u.ctx.canvas, u.bbox.left, u.bbox.top, u.bbox.width, u.bbox.height, 'money-trace-grid');
        }];
        hooks.draw = [function (u) {
          if (transitionDone || !gridSnapshot || !u.ctx || !u.bbox || !u.over || !u.over.parentElement) return;
          transitionDone = true;
          var incoming = capturePlotCanvas(u.ctx.canvas, u.bbox.left, u.bbox.top, u.bbox.width, u.bbox.height, 'money-trace-incoming');
          if (!incoming) return;
          u.ctx.clearRect(u.bbox.left, u.bbox.top, u.bbox.width, u.bbox.height);
          u.ctx.drawImage(gridSnapshot, u.bbox.left, u.bbox.top);

          var wrap = u.over.parentElement;
          [oldOverlay, incoming].forEach(function (layer) {
            layer.style.left = u.over.style.left;
            layer.style.top = u.over.style.top;
            layer.style.width = u.over.style.width;
            layer.style.height = u.over.style.height;
            wrap.insertBefore(layer, u.over);
          });
          host._traceOverlay = oldOverlay;
          host._traceIncoming = incoming;
          host._traceTimer = setTimeout(function () {
            var finished = host._traceIncoming;
            if (host._chart === u && u.ctx && u.bbox && finished) {
              u.ctx.drawImage(finished, u.bbox.left, u.bbox.top);
            }
            clearPriceOverlays(host);
          }, 130);
        }];
      }

      host._chart = new global.uPlot({
        width: containerWidth,
        height: height,
        cursor: { show: true, x: true, y: true, points: { show: true, size: 8, fill: ac, stroke: ac } },
        legend: { show: false },
        padding: pPad,
        series: [
          {},
          { label: activeSpec.label || 'Price', stroke: ac, fill: fl, width: 1.75, points: { show: false }, spanGaps: false },
          { label: 'Previous close', stroke: 'rgba(235,235,245,0.62)', width: 1, dash: [4, 4], points: { show: false }, spanGaps: true }
        ],
        axes: [
          {
            stroke: aColor,
            font: aFont,
            grid: { show: false },
            ticks: { stroke: aColor, size: 4, width: 1 },
            size: xSize,
            gap: xGap,
            space: 72,
            splits: activeSpec.ticks ? function () { return activeSpec.ticks; } : undefined,
            values: function (u, vals) { return vals.map(fmt); }
          },
          {
            side: 1,
            stroke: aColor,
            font: aFont,
            grid: { stroke: gColor, width: 1 },
            ticks: { show: false },
            size: ySize,
            gap: yGap,
            values: function (u, vals) {
              return vals.map(function (value) { return value == null ? '' : '$' + Number(value).toFixed(dg); });
            }
          }
        ],
        hooks: hooks
      }, [t, v, pArr], plot);
      host._lastPriceWidth = containerWidth;
    }

    if (!host._chartRo && typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(function () {
        var width = frame.clientWidth;
        if (width < 32) return;
        if (host._lastPriceWidth === width && host._chart) return;
        clearPriceOverlays(host);
        draw(width, false);
      });
      ro.observe(frame);
      host._chartRo = ro;
    }

    if (frame.clientWidth >= 32) {
      draw(frame.clientWidth, isRangeChange);
    }

    var latest = null;
    values.forEach(function (value) { if (value != null) latest = value; });
    if (summaryNode) {
      summaryNode.textContent = (spec.label || 'Price') + ': latest ' + (latest == null ? 'No data' : Number(latest).toFixed(digits)) + '. Previous close ' + (prevClose == null ? 'No data' : Number(prevClose).toFixed(digits)) + '.';
    }
    return host;
  }

  global.VetaCharts = {
    mountFleetHistory: mountFleetHistory,
    mountLine: mountLine,
    mountBar: mountBar,
    mountBullet: mountBullet,
    mountHeatmap: mountHeatmap,
    mountRings: mountRings,
    mountPrice: mountPrice
  };
}(window));
