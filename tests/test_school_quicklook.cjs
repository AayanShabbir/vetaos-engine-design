const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const source = fs.readFileSync('js/domains.js', 'utf8');
const block = source.match(/schoolDueItems:\s*\[([\s\S]*?)\n\s*\],/);
assert(block, 'schoolDueItems found');
const items = vm.runInNewContext('[' + block[1] + ']');

function makeNode(tag, ns) {
  const attrs = {};
  const children = [];
  const listeners = {};
  const node = {
    tagName: tag.toUpperCase(),
    localName: tag.toLowerCase(),
    namespaceURI: ns || 'http://www.w3.org/1999/xhtml',
    attributes: attrs,
    children,
    childNodes: children,
    dataset: {},
    style: {},
    className: '',
    textContent: '',
    isConnected: true,
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() { return false; }
    },
    setAttribute(k, v) {
      attrs[k] = String(v);
      if (k === 'class') this.className = String(v);
    },
    getAttribute(k) { return attrs[k] ?? null; },
    appendChild(child) {
      child.parentNode = node;
      children.push(child);
      return child;
    },
    append(...list) { list.forEach((c) => node.appendChild(c)); },
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    removeEventListener() {},
    querySelectorAll() { return []; },
    querySelector() { return null; },
    getBoundingClientRect() { return { left: 100, top: 100, width: 56, height: 72, right: 156, bottom: 172 }; },
    focus() {},
    remove() { node.isConnected = false; },
    cloneNode(deep) {
      const copy = makeNode(tag, ns);
      Object.assign(copy.attributes, attrs);
      copy.className = node.className;
      copy.textContent = node.textContent;
      if (deep) children.forEach((c) => copy.appendChild(c.cloneNode(true)));
      return copy;
    }
  };
  return node;
}

function serialize(node) {
  const attrs = Object.keys(node.attributes).sort().map((k) => `${k}="${node.attributes[k]}"`).join(' ');
  const kids = node.children.map(serialize).join('');
  return `<${node.localName}${attrs ? ' ' + attrs : ''}>${kids}</${node.localName}>`;
}

const context = {
  window: { addEventListener() {} },
  document: {
    readyState: 'complete',
    activeElement: null,
    body: makeNode('body'),
    addEventListener() {},
    removeEventListener() {},
    createElement(tag) { return makeNode(tag); },
    createElementNS(ns, tag) { return makeNode(tag, ns); },
    querySelectorAll() { return []; },
    querySelector() { return null; }
  },
  matchMedia() { return { matches: false }; },
  requestAnimationFrame(fn) { fn(); return 1; },
  cancelAnimationFrame() {},
  setTimeout,
  clearTimeout,
  URLSearchParams,
  location: { search: '' }
};

vm.runInNewContext(fs.readFileSync('js/r18-school-quicklook.js', 'utf8'), context);
const ql = context.window.VetaSchoolQuickLook;

for (const item of items) {
  assert(ql.classify(item), item.id + ' missing type');
  assert(ql.prompt(item).length > 30, item.id + ' missing prompt');
}
assert.equal(ql.classify(items[1]), 'lab');
assert.equal(ql.classify(items[2]), 'quiz');

// P3-02: distinct artwork per built-in assignment (not just palette changes)
assert.equal(typeof ql.artwork, 'function', 'P3-02: VetaSchoolQuickLook.artwork must be exposed');
assert.equal(typeof ql.open, 'function', 'P3-04: VetaSchoolQuickLook.open must be exposed for Up next/Calendar');

const neutralSignatures = new Set();
const allItems = items.concat(
  ['CHEM-107', 'PHYS-131', 'MATH-224/225', 'PHIL-150'].flatMap((course, ci) =>
    Array.from({ length: 4 }, (_, idx) => ({
      id: `sch-${8 + ci * 16 + idx}`,
      course,
      text: `${course} sample ${idx}`,
      meta: course
    }))
  )
);
for (const item of allItems) {
  // Pass same neutral color to prove structure differs beyond palette changes
  const svg = ql.artwork(item, '#8E8E93');
  assert.equal(svg.localName, 'svg');
  assert.equal(svg.getAttribute('aria-hidden'), 'true');
  const sig = serialize(svg);
  assert(!neutralSignatures.has(sig), `P3-02: artwork structure must be distinct for ${item.id}`);
  neutralSignatures.add(sig);
}

// P3-01 / P3-03 / P3-05 CSS contract checks
const css = fs.readFileSync('styles/r18-school-quicklook.css', 'utf8');
assert(/min-height:\s*80px/.test(css), 'P3-01: assignment row min-height 80px');
assert(/clamp\(240px,\s*17vw,\s*320px\)/.test(css), 'P3-01: wide Up next track clamp(240px, 17vw, 320px)');
assert(/mask-image/.test(css), 'P3-01: scroll fade mask-image');
assert(/max-width:\s*520px|min\(520px/.test(css), 'P3-03: Quick Look frame max 520px');
assert(/border-radius:\s*16px/.test(css), 'P3-03: Quick Look 16px radius');
assert(/padding:\s*24px/.test(css), 'P3-03: Quick Look 24px inner padding');
assert(/minmax\(min\(100%,\s*280px\),\s*1fr\)/.test(css), 'P3-05: Courses responsive grid');

console.log('School Quick Look:', items.length, 'items verified + P3 contracts checked');
