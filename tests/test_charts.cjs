'use strict';
const assert = require('node:assert/strict');
class Node {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.style = {}; this.classList = { add() {} }; this.clientWidth = 500; this.clientHeight = 240; this.textContent = ''; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  appendChild(n) { this.children.push(n); return n; }
  removeChild(n) { this.children.splice(this.children.indexOf(n), 1); }
  get firstChild() { return this.children[0]; }
  getContext() { return { measureText: text => ({ width: text.length * 7 }) }; }
}
global.window = {};
global.document = { createElement: tag => new Node(tag), createElementNS: (_, tag) => new Node(tag), createTextNode: text => ({ textContent: text }) };
let observer;
global.ResizeObserver = class { constructor(fn) { this.fn = fn; observer = this; } observe(el) { this.el = el; } disconnect() {} };
require('../js/charts.js');
const chart = window.VetaCharts;
function all(el, tag) { return (el.tag === tag ? [el] : []).concat(...el.children.filter(x => x.children).map(x => all(x, tag))); }
let host = new Node('div');
chart.mountBar(host, { labels: ['long descriptive label', 'B', 'C'], values: [-1200, 0, 3400000] });
let svg = all(host, 'svg')[0], rects = all(svg, 'rect');
assert(rects.every(r => Number(r.attrs.height) >= 0), 'negative bars must have positive height');
assert(Number(rects[0].attrs.height) > 0, 'negative values must produce a visible bar');
assert(Math.abs(Number(rects[0].attrs.y) - (Number(rects[2].attrs.y) + Number(rects[2].attrs.height))) < 0.001, 'positive and negative bars meet at zero');
assert(all(svg, 'text').some(n => n.textContent.includes('3.4M')), 'large axis values use compact formatting');
const label = all(svg, 'text').find(n => n.textContent.includes('…'));
assert(label && all(label, 'title').some(n => n.textContent === 'long descriptive label'), 'long labels have ellipsis and full title');
const oldWidth = svg.attrs.viewBox;
observer.el.clientWidth = 700; observer.fn();
assert.notEqual(all(host, 'svg')[0].attrs.viewBox, oldWidth, 'resize redraws');
host = new Node('div');
chart.mountBar(host, { labels: ['zero', 'missing'], values: [0, null] });
assert(all(host, 'rect').every(r => Number.isFinite(Number(r.attrs.height))), 'zero series remains finite');
assert(all(host, 'text').some(n => n.textContent === 'no data'), 'missing values shown');
let options, data;
window.uPlot = function (o, d) { options = o; data = d; this.destroy = () => {}; };
host = new Node('div'); chart.mountLine(host, { times: [1], values: [0] });
assert.deepEqual(data[1], [0]); assert.equal(options.series[1].spanGaps, false);
host = new Node('div'); chart.mountLine(host, { times: [1, 2, 3], values: [1, null, 2] });
assert.deepEqual(data[1], [1, null, 2]);
host = new Node('div');
host.clientHeight = 240;
chart.mountPrice(host, { label: 'NVDA', times: [1, 2, 3], values: [10, 11, 12], prevClose: 9.5, ticks: [1, 3], accent: '#30D158' });
assert.equal(options.axes[1].side, 1, 'price axis sits on the right');
assert.deepEqual(data[2], [9.5, 9.5, 9.5], 'previous close is a dashed series');
assert.equal(options.series[2].dash[0], 4);
assert.equal(options.cursor.show, true);
assert.match(options.axes[0].font, /^11px/, 'default price axis font stays unchanged when option omitted');
host = new Node('div');
host.clientHeight = 240;
chart.mountPrice(host, {
  label: 'NVDA',
  times: [1, 2, 3],
  values: [10, 11, 12],
  prevClose: 9.5,
  ticks: [1, 3],
  accent: '#30D158',
  axisFont: '12px -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
  axisColor: 'rgba(235, 235, 245, 0.84)',
  padding: [12, 12, 8, 24],
  xAxisSize: 32,
  xAxisGap: 8,
  yAxisGap: 10
});
assert.match(options.axes[0].font, /^12px/, 'Money option overrides x-axis font to 12px');
assert.match(options.axes[1].font, /^12px/, 'Money option overrides y-axis font to 12px');
assert.equal(options.axes[1].stroke, 'rgba(235, 235, 245, 0.84)');
assert.equal(options.axes[0].gap, 8);
assert.equal(options.axes[1].gap, 10);

// Range transition hook attaches only on same-symbol range change when canvas/ctx/bbox exist and reducedMotion is off
let drawCalls = 0;
window.uPlot = function (o, d, p) {
  options = o;
  data = d;
  drawCalls += 1;
  this.ctx = {
    canvas: {},
    clearRect() {},
    drawImage() {}
  };
  this.bbox = { left: 10, top: 10, width: 200, height: 100 };
  this.over = { style: { left: '10px', top: '10px', width: '200px', height: '100px' }, parentElement: p };
  this.destroy = () => {};
};
host = new Node('div');
host.clientHeight = 240;
host._priceFrame = null;
const mkEl = global.document.createElement;
global.document.createElement = function (tag) {
  const n = mkEl(tag);
  if (tag === 'canvas') {
    n.getContext = () => ({ drawImage() {} });
  }
  n.insertBefore = (c) => { n.children.unshift(c); return c; };
  n.removeChild = (c) => { const idx = n.children.indexOf(c); if (idx >= 0) n.children.splice(idx, 1); };
  return n;
};
chart.mountPrice(host, { symbol: 'NVDA', range: '1D', label: 'NVDA', times: [1, 2], values: [10, 12], prevClose: 9.5, ticks: [1, 2], accent: '#30D158' });
assert.equal(Boolean(options.hooks.drawAxes), false, 'initial mount has no trace transition');
chart.mountPrice(host, { symbol: 'NVDA', range: '1M', label: 'NVDA', times: [1, 2], values: [10, 14], prevClose: 10, ticks: [1, 2], accent: '#30D158' });
assert.equal(Boolean(options.hooks.drawAxes), true, 'same-symbol range change attaches trace-only transition hooks');
chart.mountPrice(host, { symbol: 'AAPL', range: '1M', label: 'AAPL', times: [1, 2], values: [180, 189], prevClose: 180, ticks: [1, 2], accent: '#30D158' });
assert.equal(Boolean(options.hooks.drawAxes), false, 'symbol change never overlays previous ticker trace');
chart.mountPrice(host, { symbol: 'AAPL', range: '1W', label: 'AAPL', times: [1, 2], values: [185, 189], prevClose: 185, ticks: [1, 2], accent: '#30D158', reducedMotion: true });
assert.equal(Boolean(options.hooks.drawAxes), false, 'reducedMotion bypasses range transition');
global.document.createElement = mkEl;
console.log('chart edge cases passed');
