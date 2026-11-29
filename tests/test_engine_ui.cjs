#!/usr/bin/env node
/**
 * VetaOS Engine UI Behavioral & Pure-Design Test Suite (Phase h3-living-tabs-and-tethers)
 * Written red-first before editing js/tabs.js, js/pipelines.js, js/shell.js, or styles/engine.css.
 * Runs in pure Node.js (stdlib only) against the real index.html landmarks.
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const REPO = path.resolve(__dirname, '..');
const INDEX_HTML = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');

const JS_FILES = [
  'js/shell.js',
  'js/domains.js',
  'js/batch.js',
  'js/assistant.js',
  'js/tabs.js',
  'js/pipelines.js',
  'js/earth.js'
];

/* --------------------------------------------------------------------------
 * Minimal Faithful HTML DOM + Selector + Event Harness
 * -------------------------------------------------------------------------- */

function kebabToCamel(str) {
  return str.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase());
}

function camelToKebab(str) {
  return str.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

class MiniNode {
  constructor(nodeType) {
    this.nodeType = nodeType;
    this.parentNode = null;
    this.childNodes = [];
  }
  get children() {
    return this.childNodes.filter((n) => n.nodeType === 1);
  }
}

class MiniTextNode extends MiniNode {
  constructor(text) {
    super(3);
    this.nodeValue = String(text || '');
  }
  get textContent() {
    return this.nodeValue;
  }
  set textContent(v) {
    this.nodeValue = String(v ?? '');
  }
}

class MiniElement extends MiniNode {
  constructor(tagName, attrs = {}, namespaceURI = 'http://www.w3.org/1999/xhtml') {
    super(1);
    this.tagName = tagName.toUpperCase();
    this.localName = tagName.toLowerCase();
    this.namespaceURI = namespaceURI;
    this._attrs = new Map();
    this._listeners = new Map();
    const styleProps = {};
    this.style = new Proxy(styleProps, {
      set(target, prop, val) {
        target[prop] = val;
        return true;
      },
      get(target, prop) {
        if (prop === 'setProperty') {
          return (k, v) => { target[k] = String(v); };
        }
        return target[prop];
      }
    });
    this.value = '';
    this.disabled = false;
    this.open = false;
    this.clientWidth = 1440;
    this.clientHeight = 900;
    this.offsetWidth = 328;
    this.offsetHeight = 760;
    this.offsetLeft = 0;
    this.scrollHeight = 400;
    this.scrollTop = 0;
    this._mockRect = null;

    for (const [k, v] of Object.entries(attrs)) {
      this.setAttribute(k, v === true ? '' : String(v));
    }

    const self = this;
    this.classList = {
      _list() {
        const raw = self._attrs.get('class') || '';
        return raw.split(/\s+/).filter(Boolean);
      },
      _save(arr) {
        if (arr.length) self._attrs.set('class', arr.join(' '));
        else self._attrs.delete('class');
      },
      add(...tokens) {
        const cur = new Set(this._list());
        tokens.forEach((t) => cur.add(t));
        this._save([...cur]);
      },
      remove(...tokens) {
        const drop = new Set(tokens);
        this._save(this._list().filter((t) => !drop.has(t)));
      },
      toggle(token, force) {
        const has = this.contains(token);
        const next = force !== undefined ? Boolean(force) : !has;
        if (next) this.add(token);
        else this.remove(token);
        return next;
      },
      contains(token) {
        return this._list().includes(token);
      }
    };

    this.dataset = new Proxy(
      {},
      {
        get(_, prop) {
          if (typeof prop !== 'string') return undefined;
          const attr = `data-${camelToKebab(prop)}`;
          return self._attrs.has(attr) ? self._attrs.get(attr) : undefined;
        },
        set(_, prop, val) {
          const attr = `data-${camelToKebab(prop)}`;
          self._attrs.set(attr, String(val));
          return true;
        },
        deleteProperty(_, prop) {
          const attr = `data-${camelToKebab(prop)}`;
          self._attrs.delete(attr);
          return true;
        },
        has(_, prop) {
          return self._attrs.has(`data-${camelToKebab(prop)}`);
        }
      }
    );
  }

  cloneNode(deep = false) {
    const copy = new MiniElement(this.localName, Object.fromEntries(this._attrs), this.namespaceURI);
    Object.assign(copy.style, this.style);
    if (deep) for (const child of this.childNodes) copy.appendChild(child.nodeType === 3 ? new MiniTextNode(child.nodeValue) : child.cloneNode(true));
    return copy;
  }

  replaceWith(node) {
    if (!this.parentNode) return;
    const parent = this.parentNode;
    const index = parent.childNodes.indexOf(this);
    parent.childNodes[index] = node;
    node.parentNode = parent;
    this.parentNode = null;
  }

  get id() {
    return this._attrs.get('id') || '';
  }
  set id(v) {
    this.setAttribute('id', v);
  }

  get className() {
    return this._attrs.get('class') || '';
  }
  set className(v) {
    if (v) this._attrs.set('class', String(v));
    else this._attrs.delete('class');
  }

  get hidden() {
    return this._attrs.has('hidden');
  }
  set hidden(v) {
    if (v) this._attrs.set('hidden', '');
    else this._attrs.delete('hidden');
  }

  getAttribute(name) {
    const key = String(name).toLowerCase();
    return this._attrs.has(key) ? this._attrs.get(key) : null;
  }

  setAttribute(name, val) {
    const key = String(name).toLowerCase();
    this._attrs.set(key, String(val));
    if (key === 'disabled') this.disabled = true;
    if (key === 'open') this.open = true;
  }

  removeAttribute(name) {
    const key = String(name).toLowerCase();
    this._attrs.delete(key);
    if (key === 'disabled') this.disabled = false;
    if (key === 'open') this.open = false;
  }

  hasAttribute(name) {
    return this._attrs.has(String(name).toLowerCase());
  }

  getBoundingClientRect() {
    if (this._mockRect) return { ...this._mockRect };
    if (this.id === 'harness-dock') {
      return { left: 16, top: 64, right: 260, bottom: 780, width: 244, height: 716 };
    }
    if (this.id === 'harness-inspector') {
      return { left: 1114, top: 64, right: 1424, bottom: 812, width: 310, height: 748 };
    }
    if (this.id === 'earth-stage' || this.id === 'v4-viewport-shell') {
      return { left: 0, top: 0, right: 1440, bottom: 900, width: 1440, height: 900 };
    }
    if (this.classList.contains('harness-row-btn')) {
      return { left: 24, top: 210, right: 252, bottom: 258, width: 228, height: 48 };
    }
    return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  }

  appendChild(child) {
    if (!child) return child;
    if (child.parentNode) {
      const idx = child.parentNode.childNodes.indexOf(child);
      if (idx >= 0) child.parentNode.childNodes.splice(idx, 1);
    }
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  append(...nodes) {
    for (const n of nodes) {
      if (typeof n === 'string') this.appendChild(new MiniTextNode(n));
      else if (n) this.appendChild(n);
    }
  }

  replaceChildren(...nodes) {
    this.childNodes.forEach((c) => { c.parentNode = null; });
    this.childNodes = [];
    this.append(...nodes);
  }

  remove() {
    if (!this.parentNode) return;
    const idx = this.parentNode.childNodes.indexOf(this);
    if (idx >= 0) this.parentNode.childNodes.splice(idx, 1);
    this.parentNode = null;
  }

  get textContent() {
    return this.childNodes.map((c) => c.textContent).join('');
  }

  set textContent(val) {
    this.childNodes.forEach((c) => { c.parentNode = null; });
    this.childNodes = [];
    const s = String(val ?? '');
    if (s.length > 0) this.appendChild(new MiniTextNode(s));
  }

  get innerHTML() {
    return '';
  }

  set innerHTML(val) {
    this.childNodes.forEach((c) => { c.parentNode = null; });
    this.childNodes = [];
    const raw = String(val || '').trim();
    if (!raw) return;
    const parsed = parseHtmlFragment(raw);
    for (const child of parsed) this.appendChild(child);
  }

  insertAdjacentHTML(position, html) {
    const nodes = parseHtmlFragment(html);
    if (position === 'afterbegin') {
      for (let i = nodes.length - 1; i >= 0; i--) {
        nodes[i].parentNode = this;
        this.childNodes.unshift(nodes[i]);
      }
    } else if (position === 'beforeend') {
      for (const n of nodes) this.appendChild(n);
    }
  }

  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }

  removeEventListener(type, fn) {
    const arr = this._listeners.get(type);
    if (!arr) return;
    const idx = arr.indexOf(fn);
    if (idx >= 0) arr.splice(idx, 1);
  }

  dispatchEvent(event) {
    if (!event.target) event.target = this;
    let cur = this;
    while (cur) {
      event.currentTarget = cur;
      const list = cur._listeners ? (cur._listeners.get(event.type) || []) : [];
      for (const fn of [...list]) fn.call(cur, event);
      if (event.cancelBubble || !event.bubbles) break;
      cur = cur.parentNode;
    }
    return !event.defaultPrevented;
  }

  click() {
    if (this.disabled) return;
    this.dispatchEvent(makeEvent('click', { bubbles: true, button: 0 }));
  }

  focus() {
    if (this._ownerDoc) this._ownerDoc.activeElement = this;
  }

  blur() {
    if (this._ownerDoc && this._ownerDoc.activeElement === this) {
      this._ownerDoc.activeElement = null;
    }
  }

  showModal() {
    this.open = true;
    this.setAttribute('open', '');
  }

  close() {
    this.open = false;
    this.removeAttribute('open');
  }

  contains(other) {
    let cur = other;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentNode;
    }
    return false;
  }

  matches(selector) {
    return matchSelectorList(this, selector);
  }

  closest(selector) {
    let cur = this;
    while (cur && cur.nodeType === 1) {
      if (matchSelectorList(cur, selector)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }

  querySelectorAll(selector) {
    const out = [];
    const visit = (node) => {
      for (const ch of node.children) {
        if (matchSelectorList(ch, selector)) out.push(ch);
        visit(ch);
      }
    };
    visit(this);
    return out;
  }
}

function makeEvent(type, opts = {}) {
  return {
    type,
    bubbles: Boolean(opts.bubbles),
    cancelable: true,
    defaultPrevented: false,
    cancelBubble: false,
    detail: opts.detail,
    key: opts.key || '',
    metaKey: Boolean(opts.metaKey),
    ctrlKey: Boolean(opts.ctrlKey),
    altKey: Boolean(opts.altKey),
    button: opts.button ?? 0,
    clientX: opts.clientX ?? 0,
    clientY: opts.clientY ?? 0,
    pointerId: opts.pointerId ?? 1,
    target: opts.target || null,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.cancelBubble = true; }
  };
}

function matchCompound(el, compound) {
  let rest = compound.trim();
  if (!rest) return false;
  const tagMatch = rest.match(/^[a-zA-Z0-9_-]+/);
  if (tagMatch) {
    if (el.localName !== tagMatch[0].toLowerCase()) return false;
    rest = rest.slice(tagMatch[0].length);
  }
  while (rest.length > 0) {
    if (rest[0] === '#') {
      const m = rest.match(/^#([a-zA-Z0-9_-]+)/);
      if (!m || el.id !== m[1]) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === '.') {
      const m = rest.match(/^\.([a-zA-Z0-9_-]+)/);
      if (!m || !el.classList.contains(m[1])) return false;
      rest = rest.slice(m[0].length);
    } else if (rest[0] === '[') {
      const m = rest.match(/^\[([a-zA-Z0-9_-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/);
      if (!m) return false;
      const attrName = m[1].toLowerCase();
      if (!el.hasAttribute(attrName)) return false;
      const expected = m[2] ?? m[3] ?? m[4];
      if (expected !== undefined && el.getAttribute(attrName) !== expected) return false;
      rest = rest.slice(m[0].length);
    } else if (rest.startsWith(':not(')) {
      const end = rest.indexOf(')');
      if (end === -1) return false;
      const inner = rest.slice(5, end);
      if (matchCompound(el, inner)) return false;
      rest = rest.slice(end + 1);
    } else {
      return false;
    }
  }
  return true;
}

function matchSingleSelector(el, sel) {
  const parts = sel.trim().split(/\s+/);
  if (!parts.length) return false;
  if (!matchCompound(el, parts[parts.length - 1])) return false;
  let cur = el.parentNode;
  for (let i = parts.length - 2; i >= 0; i--) {
    while (cur && cur.nodeType === 1 && !matchCompound(cur, parts[i])) {
      cur = cur.parentNode;
    }
    if (!cur || cur.nodeType !== 1) return false;
    cur = cur.parentNode;
  }
  return true;
}

function matchSelectorList(el, selector) {
  return String(selector)
    .split(',')
    .some((part) => matchSingleSelector(el, part));
}

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr'
]);

function parseAttrs(raw) {
  const attrs = {};
  const re = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    const key = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? '';
    attrs[key] = decodeEntities(val);
  }
  return attrs;
}

function parseHtmlToTree(html) {
  const root = new MiniElement('document');
  const stack = [root];
  const tokenRe = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = tokenRe.exec(html)) !== null) {
    const full = m[0];
    if (full.startsWith('<!--')) continue;
    if (m[4] !== undefined) {
      const txt = decodeEntities(m[4]);
      if (txt) stack[stack.length - 1].appendChild(new MiniTextNode(txt));
      continue;
    }
    const tag = m[1].toLowerCase();
    const isClose = full.startsWith('</');
    const selfClose = Boolean(m[3]) || VOID_TAGS.has(tag);
    if (isClose) {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].localName === tag) {
          stack.length = i;
          break;
        }
      }
    } else {
      const el = new MiniElement(tag, parseAttrs(m[2] || ''));
      stack[stack.length - 1].appendChild(el);
      if (!selfClose) stack.push(el);
    }
  }
  return root;
}

function parseHtmlFragment(html) {
  const tree = parseHtmlToTree(html);
  return [...tree.childNodes];
}

function createBrowserEnv() {
  const tree = parseHtmlToTree(INDEX_HTML);
  const htmlEl = tree.children.find((c) => c.localName === 'html');
  const bodyEl = htmlEl.children.find((c) => c.localName === 'body');

  const docListeners = new Map();
  const winListeners = new Map();
  const storage = new Map();
  const fetchCalls = [];

  const attachDoc = (node) => {
    node._ownerDoc = document;
    for (const c of node.children) attachDoc(c);
  };

  const document = {
    readyState: 'complete',
    documentElement: htmlEl,
    body: bodyEl,
    activeElement: null,
    createElement(tag) {
      const el = new MiniElement(tag);
      el._ownerDoc = document;
      return el;
    },
    createElementNS(ns, tag) {
      const el = new MiniElement(tag, {}, ns);
      el._ownerDoc = document;
      return el;
    },
    getElementById(id) {
      const walk = (n) => {
        for (const ch of n.children) {
          if (ch.id === id) return ch;
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(htmlEl);
    },
    querySelector(sel) {
      return htmlEl.querySelector(sel);
    },
    querySelectorAll(sel) {
      return htmlEl.querySelectorAll(sel);
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      for (const fn of (docListeners.get(ev.type) || [])) fn(ev);
    }
  };
  attachDoc(htmlEl);
  bodyEl._ownerDoc = document;
  htmlEl._ownerDoc = document;

  const window = {
    innerWidth: 1440,
    innerHeight: 900,
    location: { protocol: 'http:', hostname: '127.0.0.1', hash: '' },
    history: { replaceState(_s, _t, hash) { window.location.hash = hash; } },
    localStorage: {
      getItem(k) { return storage.has(k) ? storage.get(k) : null; },
      setItem(k, v) { storage.set(k, String(v)); }
    },
    matchMedia() { return { matches: false }; },
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      for (const fn of (winListeners.get(ev.type) || [])) fn(ev);
      return true;
    },
    requestAnimationFrame(fn) {
      fn(0);
      return 1;
    }
  };
  window.window = window;
  window.document = document;

  const context = vm.createContext({
    window,
    document,
    navigator: { userAgent: 'NodeHarness', userAgentData: null },
    console,
    performance: { now: () => 100 },
    URLSearchParams,
    URL,
    CustomEvent: class CustomEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    Event: class Event {
      constructor(type) { this.type = type; }
    },
    getComputedStyle() {
      return { getPropertyValue() { return ''; } };
    },
    fetch(url) {
      fetchCalls.push(String(url));
      return Promise.reject(new Error(`Unexpected network fetch to ${url}`));
    },
    requestAnimationFrame: window.requestAnimationFrame,
    setTimeout,
    clearTimeout,
    Math,
    Date,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    JSON
  });
  window.fetch = context.fetch;

  return { context, window, document, fetchCalls };
}

function loadScripts(context) {
  for (const rel of ['js/orb.js', 'js/shell.js', 'js/domains.js', 'js/batch.js', 'js/assistant.js', 'js/tabs.js', 'js/pipelines.js']) {
    const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
    vm.runInContext(src, context, { filename: rel });
  }
}

/* --------------------------------------------------------------------------
 * Test Runner
 * -------------------------------------------------------------------------- */

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS [${name}]`);
  } catch (err) {
    failed++;
    console.error(`FAIL [${name}] — ${err && err.stack ? err.stack : err}`);
  }
}

test('canonical harness names cover legacy and case-insensitive inputs', () => {
  const { context, window } = createBrowserEnv();
  loadScripts(context);
  const canonical = window.VetaOrbs.canonicalHarnessName;
  for (const [raw, expected] of [['Claude Code', 'Claude'], ['Gemini CLI', 'Gemini'], ['Local Ollama', 'OpenCode'], ['Codex CLI', 'Codex'], ['dEePsEeK', 'DeepSeek'], ['unknown', 'unknown']]) {
    assert.equal(canonical(raw), expected);
  }
});

test('legacy snapshot renders canonical fleet and communications names', () => {
  const { context, document } = createBrowserEnv();
  loadScripts(context);
  vm.runInContext(`renderFleetTable([{ id:'claude', name:'Claude Code', shortRole:'Builder', holoStatus:'idle' }]); renderHarnessComm({ id:'legacy', name:'Gemini CLI', orb:'', cluster:'local' });`, context);
  assert.match(document.getElementById('fleet-table-wrap').textContent, /Claude/);
  assert.doesNotMatch(document.getElementById('fleet-table-wrap').textContent, /Claude Code/);
  assert.equal(document.getElementById('harness-comm-target-name').textContent, 'Gemini');
});

test('01_zero_savant_backend_urls_and_safe_dom_apis', () => {
  for (const rel of JS_FILES) {
    const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
    assert.equal(/\/api\/savant|127\.0\.0\.1:8090|mcp__savant/.test(src), false, `${rel} must contain ZERO Savant backend URLs or calls`);
    if (rel !== 'js/earth.js') {
      assert.equal(/\.innerHTML\s*=/.test(src), false, `${rel} must not assign innerHTML (use safe textContent / createElement / replaceChildren)`);
      assert.equal(/insertAdjacentHTML/.test(src), false, `${rel} must not call insertAdjacentHTML`);
    }
  }
});

test('02_holographic_optics_controls_theme_and_earth_backdrop', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const root = document.documentElement;
  assert.equal(root.dataset.glass, 'crystal');
  assert.equal(root.dataset.fringe, 'subtle');
  assert.equal(root.dataset.tilt, 'flat');
  assert.equal(root.dataset.sky, 'studio');
  assert.equal(root.dataset.domain, 'life');
  assert.equal(root.dataset.theme, 'dark');
  assert.equal(root.dataset.earthBackdrop, 'on');

  // Cosmetic topbar optics toggles and redundant topbar metrics must not sit in #v4-topbar
  assert.equal(document.getElementById('btn-glass-mode'), null);
  assert.equal(document.getElementById('topbar-metrics'), null);
  assert.equal(document.getElementById('data-provenance-pill'), null);

  // Station Dock replaces the old top tab bar. Life is first. Engine's inner dock stays scoped to Engine.
  const domainBtns = document.querySelectorAll('#veta-dock [data-veta-domain]');
  assert.equal(domainBtns.length, 7, 'Dock must host 7 stations');
  assert.equal(document.getElementById('veta-menubar').getAttribute('data-shell-chrome'), '');
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'life');
  assert.equal(document.getElementById('prism-dock-wrap').hidden, true, 'Engine Prism Dock must be hidden on Life domain');

  document.getElementById('domain-btn-school').click();
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'school');
  assert.match(document.getElementById('panel-school').textContent, /CHEM-107|PHYS-131/i);
  assert.equal(document.getElementById('prism-dock-wrap').hidden, true);

  document.getElementById('domain-btn-knowledge').click();
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'knowledge');
  assert.equal(document.getElementById('prism-dock-wrap').hidden, true);

  document.getElementById('domain-btn-engine').click();
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'orbital');
  assert.equal(document.getElementById('prism-dock-wrap').hidden, false, 'Engine Prism Dock must be visible inside Engine');

  const studio = document.getElementById('system-optics-studio');
  assert.ok(studio, 'Appearance controls remain available');
  assert.equal(studio.querySelector('[data-fringe-preset]'), null);
  assert.equal(studio.querySelector('[data-tilt-preset]'), null);

  // Earth behind tabs toggle
  const earthSwitch = document.getElementById('sys-switch-earth-backdrop');
  earthSwitch.click();
  assert.equal(root.dataset.earthBackdrop, 'off');
  assert.equal(earthSwitch.getAttribute('aria-checked'), 'false');
  earthSwitch.click();
  assert.equal(root.dataset.earthBackdrop, 'on');
  assert.equal(earthSwitch.getAttribute('aria-checked'), 'true');
});

test('03_orbital_dock_filters_ticker_inspector_and_notch_meters', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const dockList = document.getElementById('harness-dock-list');
  const rows = dockList.querySelectorAll('.harness-row-btn');
  assert.equal(rows.length, 10, 'Orbital dock must populate 10 harnesses');
  assert.match(rows[0].textContent, /ms|local|private/i, 'Dock rows must show sample load/latency/region info');

  const dockText = dockList.textContent;
  for (const canonicalName of ['Claude', 'Codex', 'Cursor', 'Perplexity', 'Gemini', 'Antigravity', 'DeepSeek', 'Grok', 'OpenCode', 'Hermes']) {
    assert.ok(dockText.includes(canonicalName), `Orbital dock must include canonical harness ${canonicalName}`);
  }

  // Cluster filtering
  const mappedBtn = document.querySelector('[data-orbital-cluster="mapped"]');
  const localBtn = document.querySelector('[data-orbital-cluster="local"]');
  const allBtn = document.querySelector('[data-orbital-cluster="all"]');

  mappedBtn.click();
  assert.equal(dockList.querySelectorAll('.harness-row-btn').length, 6);
  localBtn.click();
  assert.equal(dockList.querySelectorAll('.harness-row-btn').length, 1);
  assert.match(localBtn.textContent, /Local · 1/);
  allBtn.click();
  assert.equal(dockList.querySelectorAll('.harness-row-btn').length, 10);

  // Bottom two bars overhaul: no ticker bar, no Reset view button, crisp engine controls
  assert.equal(document.getElementById('orbital-ticker'), null, 'Orbital ticker bar must be removed');
  assert.equal(document.querySelector('[data-viewpoint="reset"]'), null, 'Reset view button must be removed');
  assert.equal(document.getElementById('orbital-controls'), null, 'Duplicate bottom navigation must be removed');
  assert.equal(document.getElementById('prism-dock').getAttribute('aria-orientation'), 'vertical');

  // Selecting a harness updates inspector and the fixture-backed context meter
  const geminiBtn = dockList.querySelector('[data-harness-id="gemini"]');
  assert.ok(geminiBtn, 'Orbital dock must include gemini row');
  geminiBtn.click();
  assert.equal(document.getElementById('inspector-name').textContent, 'Gemini');
  assert.equal(document.getElementById('inspector-location').textContent, 'London, UK');

  const gateBadge = document.getElementById('inspector-gate-badge');
  assert.ok(gateBadge, 'Orbital inspector must expose #inspector-gate-badge');

  document.getElementById('btn-orbital-approve').click();
  assert.match(gateBadge.textContent, /\bVERIFIED\b/i);
  assert.doesNotMatch(gateBadge.textContent, /UNVERIFIED/i);

  document.getElementById('btn-orbital-reject').click();
  assert.match(gateBadge.textContent, /\bBLOCKED\b/i);

  document.getElementById('btn-orbital-pause').click();
  const pausedStatus = dockList.querySelector('[data-harness-id="gemini"] .status-glyph');
  assert.ok(pausedStatus && !pausedStatus.classList.contains('is-working'), 'Pause must move harness out of working status');

  document.getElementById('btn-orbital-dispatch').click();
  const dispatchedStatus = dockList.querySelector('[data-harness-id="gemini"] .status-glyph');
  assert.ok(dispatchedStatus && (dispatchedStatus.classList.contains('is-working') || dispatchedStatus.textContent.includes('●')), 'Dispatch must activate working status');

  // Harness-aligned comm bar + Earth-tapering stream
  const commDock = document.getElementById('harness-comm-dock');
  const commTargetName = document.getElementById('harness-comm-target-name');
  const commStream = document.getElementById('harness-comm-stream');
  const commForm = document.getElementById('harness-comm-bar');
  const commInput = document.getElementById('harness-comm-input');
  assert.ok(commDock && commTargetName && commStream && commForm && commInput, 'Orbital must expose harness-aligned comm bar');
  assert.equal(commTargetName.textContent, 'Gemini', 'Comm bar must align to newly clicked harness');
  assert.equal(dockList.querySelectorAll('.harness-active-orb').length, 0, 'Idle harness dock rows must NOT display Thinking Orbs before messaging');
  assert.equal(dockList.querySelectorAll('.harness-orb').length, 10, 'Harness rows use shared 32px orbs');
  const initialMsgCount = commStream.querySelectorAll('.harness-comm-line').length;
  assert.ok(initialMsgCount >= 2, 'Comm stream must seed sample harness dialogue');
  commInput.value = 'Verify liquid glass contrast';
  commForm.dispatchEvent(makeEvent('submit', { bubbles: true }));
  assert.ok(commStream.querySelectorAll('.harness-comm-line').length >= initialMsgCount + 2, 'Submitting comm bar must append simulated dialogue');
  assert.equal(dockList.querySelectorAll('.harness-active-orb').length, 0, 'Roster keeps shared logo orbs during messaging');

  assert.equal(document.getElementById('inspector-context-value').textContent, '56k / 100k tokens · 56%');
  assert.equal(document.getElementById('inspector-context-fill').style.width, '56%');
  assert.equal(dockList.querySelectorAll('.hv-notch-meter').length, 0, 'Roster uses two-line rows, not notch meters');
  assert.equal(document.querySelectorAll('#harness-inspector .engine-run').length, 12, 'Inspector supplies 12 demo runs for the wide layout');
  assert.ok(document.getElementById('inspector-orb-wrap').querySelector('.harness-orb.is-64'));

});

test('04_prism_dock_aria_keyboard_shortcuts_and_single_fire_inspector', () => {
  const { window, document, context } = createBrowserEnv();
  loadScripts(context);

  document.getElementById('domain-btn-engine').click();

  const dock = document.getElementById('prism-dock');
  const tabBtns = dock.querySelectorAll('[data-v4-tab]');
  assert.equal(tabBtns.length, 5);
  assert.equal(dock.getAttribute('aria-orientation'), 'vertical');
  assert.equal(tabBtns[0].getAttribute('aria-current'), 'page');
  assert.ok(Array.from(tabBtns).every((button) => button.querySelector('svg') && button.getAttribute('title')));

  const observedEvents = [];
  window.addEventListener('veta:tab-change', (e) => {
    observedEvents.push(e.detail.activeTab);
  });

  // Keyboard ArrowRight / ArrowLeft / Home / End roving tabindex on #prism-dock
  tabBtns[0].focus();
  tabBtns[0].dispatchEvent(makeEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'pipelines');
  assert.equal(document.getElementById('v4-active-tab-name').textContent, 'Pipelines');
  assert.equal(tabBtns[1].getAttribute('aria-selected'), 'true');
  assert.equal(tabBtns[1].getAttribute('tabindex'), '0');
  assert.equal(tabBtns[0].getAttribute('tabindex'), '-1');

  tabBtns[1].dispatchEvent(makeEvent('keydown', { key: 'End', bubbles: true }));
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'system');
  assert.equal(tabBtns[4].getAttribute('aria-selected'), 'true');

  tabBtns[4].dispatchEvent(makeEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'overview');

  tabBtns[3].dispatchEvent(makeEvent('keydown', { key: 'Home', bubbles: true }));
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'orbital');
  assert.match(document.getElementById('tab-btn-orbital').textContent, /Map/);
  assert.equal(document.getElementById('v4-active-tab-name').textContent, 'Map');

  // Number keys 1-5 switch Engine tabs
  window.dispatchEvent(makeEvent('keydown', { key: '3' }));
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'fleet');
  window.dispatchEvent(makeEvent('keydown', { key: '1' }));
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'orbital');
  assert.match(document.getElementById('tab-btn-orbital').textContent, /Map/);
  assert.equal(document.getElementById('v4-active-tab-name').textContent, 'Map');
  assert.ok(observedEvents.includes('pipelines') && observedEvents.includes('fleet'));

  // Engine inspector stays inside Engine. The top bar no longer hosts it.
  const orbInsp = document.getElementById('harness-inspector');
  assert.equal(document.getElementById('btn-topbar-inspector'), null, 'Top bar must not host an Inspector button');
  const inspBtn = document.getElementById('btn-toggle-inspector');
  assert.equal(orbInsp.getAttribute('data-collapsed'), 'false');
  inspBtn.click();
  assert.equal(orbInsp.getAttribute('data-collapsed'), 'true', 'In-engine Hide must collapse the inspector');
  inspBtn.click();
  assert.equal(orbInsp.getAttribute('data-collapsed'), 'false', 'Second click must expand the inspector');
  document.getElementById('domain-btn-settings').click();
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'settings', 'Settings opens its own station');
});

test('05_earth_to_wing_tethers_svg_lifecycle', () => {
  const { window, document, context } = createBrowserEnv();
  loadScripts(context);

  const tetherSvg = document.getElementById('tether-svg');
  assert.ok(context.window.__vetaTabs && typeof context.window.__vetaTabs.renderTethers === 'function', 'window.__vetaTabs.renderTethers must be exposed');

  // Default Life landing keeps tethers empty & dock hidden
  assert.equal(tetherSvg.children.length, 0);
  assert.equal(document.getElementById('prism-dock-wrap').hidden, true);

  // Enter Engine domain => Orbital active + earthBackdrop on => SVG paths populated via createElementNS
  document.getElementById('domain-btn-engine').click();
  context.window.__vetaTabs.renderTethers();
  const paths = tetherSvg.querySelectorAll('path.hv-tether-path');
  const fringes = tetherSvg.querySelectorAll('path.hv-tether-fringe');
  const pulses = tetherSvg.querySelectorAll('circle.hv-tether-pulse');
  assert.ok(paths.length >= 2, `Expected >= 2 primary tether paths (left + right wings), got ${paths.length}`);
  assert.ok(fringes.length >= 2, 'Expected chromatic fringe tether paths');
  assert.ok(pulses.length >= 2, 'Expected animated pulse circles when motion is not reduced');
  assert.ok(paths[0].getAttribute('d').includes('C '), 'Tether paths must use cubic-Bezier curves');
  assert.equal(paths[0].namespaceURI, 'http://www.w3.org/2000/svg');

  // Non-orbital tab clears tethers
  document.getElementById('tab-btn-pipelines').click();
  assert.equal(tetherSvg.children.length, 0, 'Tethers must clear on non-orbital tabs');

  // Back to orbital restores tethers
  document.getElementById('tab-btn-orbital').click();
  assert.ok(tetherSvg.querySelectorAll('path.hv-tether-path').length >= 2, 'Tethers must render when returning to orbital');

  // Projected marker inside #earth-markers-layer overrides center fallback (default selected antigravity -> earthAnchorId 'xai')
  const markersLayer = document.getElementById('earth-markers-layer');
  const pinBtn = document.createElement('button');
  pinBtn.className = 'earth-marker-btn is-selected';
  pinBtn.setAttribute('data-marker-id', 'xai');
  pinBtn._mockRect = { left: 610, top: 380, right: 680, bottom: 408, width: 70, height: 28 };
  markersLayer.appendChild(pinBtn);
  context.window.__vetaTabs.renderTethers();
  const rightPathD = tetherSvg.querySelector('path.hv-tether-path[data-tether-side="right"]').getAttribute('d');
  assert.match(rightPathD, /^M 645\.0 394\.0 C /, 'Tether should anchor to active Earth marker center');

  // Earth backdrop off clears tethers; turning back on restores
  const earthSwitch = document.getElementById('sys-switch-earth-backdrop');
  earthSwitch.click();
  assert.equal(tetherSvg.children.length, 0, 'Tethers must clear when earth-backdrop is off');
  earthSwitch.click();
  assert.ok(tetherSvg.querySelectorAll('path.hv-tether-path').length >= 2, 'Tethers must restore when earth-backdrop turns back on');
});

test('06_pipelines_dag_32px_and_constellation_48px_gutters_filters_inspector', () => {
  const { document, context, fetchCalls } = createBrowserEnv();
  loadScripts(context);

  assert.equal(fetchCalls.length, 0, 'Boot must make zero network fetches');
  const inspector = document.getElementById('pipeline-task-inspector');
  const inspectorToggle = document.getElementById('btn-toggle-pipeline-inspector');
  assert.equal(inspector.getAttribute('data-collapsed'), 'true', '1440px inspector starts collapsed');
  inspectorToggle.click();
  assert.equal(inspector.getAttribute('data-collapsed'), 'false', 'Edge tab opens inspector');
  document.dispatchEvent(makeEvent('keydown', { key: 'Escape' }));
  assert.equal(inspector.getAttribute('data-collapsed'), 'true', 'Escape closes inspector');
  context.window.innerWidth = 1920;
  context.window.dispatchEvent(makeEvent('resize'));
  assert.equal(inspector.getAttribute('data-collapsed'), 'false', 'Wide inspector is docked');
  context.window.innerWidth = 1440;
  context.window.dispatchEvent(makeEvent('resize'));
  assert.equal(inspector.getAttribute('data-collapsed'), 'true', 'Compact inspector collapses on resize');

  const overlay = document.getElementById('pipeline-canvas-overlay');
  assert.equal(overlay.hidden, true, 'Pipelines must boot directly in Design Sample mode with zero offline overlay');

  const wsButtons = document.querySelectorAll('#pipeline-project-list .pipeline-ws-btn');
  assert.ok(wsButtons.length >= 3, `Expected >= 3 workspaces, got ${wsButtons.length}`);

  const initialNodes = document.querySelectorAll('#pipeline-svg .pipeline-node');
  assert.equal(initialNodes.length, 7, 'Default Orion workspace should render all 7 DAG nodes');

  // Verify the compact 32px DAG gutter; constellation retains its separate 48px contract.
  const dagState = context.window.__vetaPipelines.getState();
  assert.equal(dagState.layoutMode, 'dag');
  assert.ok(Array.isArray(dagState.colHeaders) && dagState.colHeaders.length >= 3, 'DAG must expose colHeaders');
  for (let i = 1; i < dagState.colHeaders.length; i += 1) {
    const prev = dagState.colHeaders[i - 1];
    const next = dagState.colHeaders[i];
    const gutter = next.x - (prev.x + prev.width);
    assert.equal(gutter, 32, `DAG column gutter ${i - 1}->${i} must be 32px`);
  }

  // Switch to Unlinked Inventory Sample (zero-edge constellation fallback) and verify >= 48px gutters
  context.window.__vetaPipelines.selectWorkspace('demo-ws-inventory');
  const constState = context.window.__vetaPipelines.getState();
  assert.equal(constState.layoutMode, 'constellation');
  assert.ok(Array.isArray(constState.colHeaders) && constState.colHeaders.length >= 2, 'Constellation must have >= 2 columns');
  for (let i = 1; i < constState.colHeaders.length; i += 1) {
    const prev = constState.colHeaders[i - 1];
    const next = constState.colHeaders[i];
    const gutter = next.x - (prev.x + prev.width);
    assert.ok(gutter >= 48, `Constellation column gutter ${i - 1}->${i} is ${gutter}px (< 48px)`);
  }

  // Return to Orion workspace for filter & inspector checks
  context.window.__vetaPipelines.selectWorkspace('demo-ws-observatory');

  // OR-within-status + AND-across-priority filter bar
  const blockedBtn = document.querySelector('[data-pipeline-status="blocked"]');
  const doneBtn = document.querySelector('[data-pipeline-status="done"]');
  const criticalBtn = document.querySelector('[data-pipeline-priority="critical"]');

  blockedBtn.click();
  assert.equal(document.querySelectorAll('#pipeline-svg .pipeline-node').length, 1, 'Status=blocked should match 1 node');

  doneBtn.click();
  assert.equal(document.querySelectorAll('#pipeline-svg .pipeline-node').length, 3, 'Status=blocked OR done should match 3 nodes');

  criticalBtn.click();
  assert.equal(document.querySelectorAll('#pipeline-svg .pipeline-node').length, 1, '(blocked OR done) AND critical should match 1 node');

  // Reset filters
  blockedBtn.click();
  doneBtn.click();
  criticalBtn.click();
  assert.equal(document.querySelectorAll('#pipeline-svg .pipeline-node').length, 7);

  // Select a node and verify inspector + interactive pipeline controls
  const t03 = document.querySelector('#pipeline-svg [data-task-node="demo-t03"]');
  t03.click();
  assert.equal(inspector.getAttribute('data-collapsed'), 'false', 'Selecting a node opens the compact inspector');
  assert.equal(document.getElementById('pipeline-task-id').textContent, 'pipeline: Worker Execution (Core)');
  assert.ok(document.getElementById('pipeline-task-deps').querySelectorAll('button').length >= 1, 'Should list upstream chip');
  assert.ok(document.getElementById('pipeline-task-dependents').querySelectorAll('button').length >= 1, 'Should list downstream chip');
  assert.ok(document.getElementById('pipeline-run-log').textContent.trim().length > 10, 'Should show step log preview');

  const taskGate = document.getElementById('pipeline-task-gate');
  assert.ok(taskGate, 'Pipeline task inspector must expose #pipeline-task-gate');
  assert.match(taskGate.textContent, /VERIFIED|AWAITING APPROVAL|BLOCKED|UNVERIFIED/i);

  document.getElementById('btn-pipeline-approve').click();
  assert.match(taskGate.textContent, /\bVERIFIED\b/i);
  assert.doesNotMatch(taskGate.textContent, /UNVERIFIED/i);
  assert.equal(fetchCalls.length, 0, 'Approving pipeline task must not trigger network fetches');

  const beforeReassignOwner = document.getElementById('pipeline-task-harness-note').textContent;
  const beforeReassignLog = document.getElementById('pipeline-run-log').textContent;
  document.getElementById('btn-pipeline-reassign').click();
  const afterReassignOwner = document.getElementById('pipeline-task-harness-note').textContent;
  const afterReassignLog = document.getElementById('pipeline-run-log').textContent;
  assert.ok(
    afterReassignOwner !== beforeReassignOwner || afterReassignLog !== beforeReassignLog,
    'Reassigning pipeline task must update assignment or log preview'
  );
  assert.equal(fetchCalls.length, 0, 'Reassigning pipeline task must not trigger network fetches');

  const fitBtn = document.getElementById('btn-pipeline-fit');
  assert.ok(fitBtn && /Center graph/i.test(fitBtn.textContent), 'Fit control must be labeled Center graph');

  // Dynamic node positioning + live edge updates
  const edgeBeforeMove = document.querySelector('#pipeline-svg [data-edge-target="demo-t03"] .pipeline-edge-core').getAttribute('d');
  context.window.__vetaPipelines.setNodePosition('demo-t03', 360, 180);
  const t03AfterMove = document.querySelector('#pipeline-svg [data-task-node="demo-t03"]');
  const edgeAfterMove = document.querySelector('#pipeline-svg [data-edge-target="demo-t03"] .pipeline-edge-core').getAttribute('d');
  assert.equal(t03AfterMove.getAttribute('transform'), 'translate(360, 180)');
  assert.notEqual(edgeAfterMove, edgeBeforeMove, 'Moving a pipeline node must dynamically update connected SVG edges');

  // Preview offline / empty state locally without network calls
  document.getElementById('btn-mode-live').click();
  assert.equal(overlay.hidden, false, 'Offline preview must display local overlay');
  assert.equal(fetchCalls.length, 0, 'Offline preview must not perform network fetch');
  document.getElementById('btn-overlay-demo').click();
  assert.equal(overlay.hidden, true, 'Returning to Design Sample hides overlay');
});

test('07_fleet_3pane_4cue_status_notch_meters_and_orb_states', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const rosterRows = document.querySelectorAll('#fleet-roster .harness-row-btn');
  assert.equal(rosterRows.length, 10, 'Fleet roster must list 10 harnesses');

  const tableRows = document.querySelectorAll('#fleet-table-wrap tbody tr');
  assert.equal(tableRows.length, 10, 'Fleet table must render 10 harness rows');
  tableRows[0].click();
  assert.equal(document.getElementById('fleet-insp-name').textContent, 'Claude', 'Table selection updates Fleet inspector');
  assert.ok(document.querySelector('#fleet-inspector #fleet-insp-gate-badge'), 'Fleet gate badge belongs inside inspector');
  for (const selector of ['.engine-identity', '.engine-facts', '.engine-usage', '.engine-runs', '.inspector-action-grid']) {
    assert.ok(document.querySelector(`#harness-inspector ${selector}`));
    assert.ok(document.querySelector(`#fleet-inspector ${selector}`), `Fleet shares ${selector}`);
  }
  assert.doesNotMatch(document.getElementById('fleet-inspector').textContent, /Manifest & gate provenance|\.\/assets\/models\/|Location unavailable/);
  document.querySelector('#fleet-table-wrap tbody tr[data-harness="antigravity"]').click();
  const tableText = document.getElementById('fleet-table-wrap').textContent;
  assert.match(tableText, /● Working/);
  assert.match(tableText, /○ Idle/);
  assert.match(tableText, /▲ Attention/);
  assert.match(tableText, /⊘ Offline/);

  const fleetText = document.getElementById('panel-fleet').textContent;
  assert.match(fleetText, /\bVERIFIED\b/);
  assert.match(fleetText, /AWAITING APPROVAL/);
  assert.match(fleetText, /BLOCKED/);
  assert.match(fleetText, /UNVERIFIED/);

  // 12-notch context meters in Fleet
  const fleetMeters = document.getElementById('panel-fleet').querySelectorAll('.hv-notch-meter');
  assert.ok(fleetMeters.length >= 7, `Expected >= 7 notch meters in Fleet, got ${fleetMeters.length}`);
  fleetMeters.forEach((m) => {
    assert.equal(m.querySelectorAll('.hv-notch').length, 12, 'Each .hv-notch-meter must have exactly 12 .hv-notch spans');
  });

  // Default Table view shows table and hides cards; switching to Cards toggles cleanly
  const tableWrap = document.getElementById('fleet-table-wrap');
  const cardsGrid = document.getElementById('fleet-grid');
  assert.equal(tableWrap.hidden, false, 'Fleet must default to clean Table view');
  assert.equal(cardsGrid.hidden, true, 'Fleet cards must stay hidden in Table mode');

  document.getElementById('btn-fleet-view-cards').click();
  assert.equal(tableWrap.hidden, true, 'Switching to Cards view hides table');
  assert.equal(cardsGrid.hidden, false, 'Switching to Cards view shows cards grid');

  // 5-state orb preview
  const states = ['idle', 'listening', 'thinking', 'tool-use', 'focused'];
  for (const st of states) {
    document.querySelector(`[data-fleet-sim-state="${st}"]`).click();
    const ring = document.querySelector('#fleet-grid .v4-fleet-orb-ring');
    assert.equal(ring.getAttribute('data-sim-state'), st);
  }
  document.getElementById('btn-fleet-view-table').click();
  assert.equal(tableWrap.hidden, false, 'Switching back to Table view restores table');

  // Select Hermes in roster and verify inspector + simulated approval gate update
  const hermesRow = document.querySelector('#fleet-roster [data-fleet-harness="hermes"]');
  assert.ok(hermesRow, 'Fleet roster must include hermes row');
  hermesRow.click();
  assert.equal(document.getElementById('fleet-insp-name').textContent, 'Hermes');
  assert.equal(document.querySelectorAll('#fleet-inspector .engine-run').length, 12, 'Fleet shares the Map recent runs');
  assert.equal(document.getElementById('fleet-insp-role').textContent, document.getElementById('inspector-role').textContent);
  assert.equal(document.getElementById('fleet-insp-model').textContent, document.getElementById('inspector-model').textContent);

  document.getElementById('btn-fleet-approve').click();
  const fleetGateBadge = document.getElementById('fleet-insp-gate-badge');
  assert.ok(fleetGateBadge, 'Fleet inspector must expose #fleet-insp-gate-badge');
  assert.match(fleetGateBadge.textContent, /\bVERIFIED\b/i);
  assert.doesNotMatch(fleetGateBadge.textContent, /UNVERIFIED/i);
});

test('08_overview_5_bento_panels_notch_meters_and_cross_tab_jump', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  for (const id of ['overview-workstreams', 'overview-status-queue', 'overview-run-stream', 'overview-harness-matrix', 'overview-schedule']) {
    const el = document.getElementById(id);
    assert.ok(el && el.textContent.trim().length > 20, `#${id} must be populated`);
  }

  const matrixRows = document.querySelectorAll('#overview-harness-matrix .overview-row');
  assert.equal(matrixRows.length, 10);
  const matrixMeters = document.getElementById('overview-harness-matrix').querySelectorAll('.hv-notch-meter');
  assert.equal(matrixMeters.length, 10, 'Overview harness matrix must render 10 12-notch meters');
  matrixMeters.forEach((m) => {
    assert.equal(m.querySelectorAll('.hv-notch').length, 12);
  });

  const wsRows = document.querySelectorAll('#overview-workstreams tbody tr');
  assert.ok(wsRows.length >= 3);

  // Clicking a workstream row jumps to Pipelines
  wsRows[1].click();
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'pipelines');
});

test('09_knowledge_entities_filters_svg_graph_and_reader', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const panelText = document.getElementById('panel-knowledge').textContent;
  assert.match(panelText, /Savant Knowledge Sector/i);
  assert.match(panelText, /Local Vault|Vault Knowledge/i);
  assert.equal(/Audit Verified/i.test(document.body.textContent), false);
  assert.equal(document.documentElement.getAttribute('data-tilt'), 'flat');

  const listItems = document.querySelectorAll('#knowledge-list .knowledge-row');
  assert.ok(listItems.length >= 8, `Expected >= 8 knowledge entities, got ${listItems.length}`);

  // All 5 entity types filter cleanly
  for (const t of ['specs', 'decisions', 'design-systems', 'research', 'notes']) {
    document.querySelector(`[data-knowledge-type="${t}"]`).click();
    assert.ok(document.querySelectorAll('#knowledge-list .knowledge-row').length >= 1, `Type ${t} must have >= 1 entity`);
  }
  document.querySelector('[data-knowledge-type="all"]').click();

  // Search filter
  const searchInput = document.getElementById('knowledge-search-input');
  searchInput.value = 'Machado';
  searchInput.dispatchEvent(makeEvent('input'));
  assert.equal(document.querySelectorAll('#knowledge-list .knowledge-row').length, 1);
  searchInput.value = '';
  searchInput.dispatchEvent(makeEvent('input'));

  // Local graph is depth 1 around the open note, not the full vault.
  document.querySelector('[data-knowledge-doc="vetaos-design-system"]').click();
  const svgNodes = document.querySelectorAll('#knowledge-graph-canvas .kg-node');
  const svgEdges = document.querySelectorAll('#knowledge-graph-canvas .kg-edge');
  assert.ok(svgNodes.length >= 6 && svgNodes.length <= 30, `Depth-1 graph must render the open note and neighbors, got ${svgNodes.length}`);
  assert.ok(svgEdges.length >= 5, 'Graph must render link edges');
  const radii = new Set(svgNodes.map((n) => n.querySelector('.kg-node-circle').getAttribute('r')));
  assert.ok(radii.size >= 2, 'Graph node radii should vary by link count');

  // Clicking a graph node updates reader & backlinks
  const targetNode = svgNodes[2];
  const nodeTitle = targetNode.getAttribute('data-knowledge-title');
  targetNode.click();
  assert.match(document.getElementById('knowledge-article-body').textContent, new RegExp(nodeTitle.slice(0, 12), 'i'));
  assert.ok(document.getElementById('knowledge-backlinks').querySelectorAll('li, button').length >= 1);
});

test('10_system_panels_token_board_posture_and_command_palette', () => {
  const { window, document, context } = createBrowserEnv();
  loadScripts(context);

  const rows = document.querySelectorAll('#system-runtime-rows tr');
  assert.equal(rows.length, 10, 'All registry harnesses are shown');
  const security = document.getElementById('system-security-posture').textContent;
  for (const fact of ['127.0.0.1', 'Read-only HTTP', 'No remote calls', 'Safe DOM rendering', 'same-origin']) assert.ok(security.includes(fact), fact);
  assert.equal(document.getElementById('system-token-board'), null);
  assert.equal(document.getElementById('system-provenance-register'), null);

  // Open command palette via topbar trigger
  document.getElementById('command-palette-trigger').click();
  const dialog = document.getElementById('command-palette');
  assert.equal(dialog.open, true);

  // Search for Holographic optics command inside Command Palette
  const cmdInput = document.getElementById('command-palette-input');
  cmdInput.value = 'Cycle Glass Clarity';
  cmdInput.dispatchEvent(makeEvent('input'));
  const optResults = document.querySelectorAll('#command-palette-results .v4-cmd-item-btn');
  assert.ok(optResults.length >= 1, 'Command palette must offer Holographic optics commands');
  assert.match(optResults[0].textContent, /Crystal \/ Frosted \/ Solid/i);
  optResults[0].click();
  assert.equal(document.documentElement.dataset.glass, 'frosted', 'Cycling glass via Command Palette must advance crystal -> frosted');
  window.VetaV3Shell.setGlassMode('crystal');
  assert.equal(document.documentElement.dataset.glass, 'crystal');

  // Open via Cmd+K and search Knowledge document
  window.dispatchEvent(makeEvent('keydown', { key: 'k', metaKey: true }));
  assert.equal(dialog.open, true);
  cmdInput.value = 'Machado';
  cmdInput.dispatchEvent(makeEvent('input'));
  const results = document.querySelectorAll('#command-palette-results .v4-cmd-item-btn');
  assert.ok(results.length >= 1, 'Command palette must search knowledge docs');
  results[0].click();
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'knowledge');
});

test('11_life_os_domains_quick_capture_school_fitness_money', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-domain'), 'life');
  assert.equal(document.getElementById('prism-dock-wrap').hidden, true);
  assert.ok(context.window.__vetaDomains, 'window.__vetaDomains must be exposed');

  assert.ok(document.querySelector('.life-grid'), 'Life must render its widget grid');
  const initialCount = context.window.__vetaDomains.getState().lifeTasks.length;
  context.window.__vetaDomains.addLifeTask('Submit CHEM-107 report', 'School');
  assert.equal(context.window.__vetaDomains.getState().lifeTasks.length, initialCount + 1);

  document.getElementById('domain-btn-school').click();
  assert.match(document.getElementById('panel-school').textContent, /Overdue/);
  assert.match(document.getElementById('panel-school').textContent, /CHEM-107|PHYS-131/i);
  document.getElementById('domain-btn-fitness').click();
  assert.match(document.getElementById('panel-fitness').textContent, /Muay Thai/i);
  assert.match(document.getElementById('panel-fitness').textContent, /Move 420\/600 kcal/);
  assert.ok(document.querySelector('[data-fitness-pane="summary"]'), 'Fitness must render Summary');
  assert.ok(document.querySelector('[data-fitness-pane="workouts"]'), 'Fitness must render Workouts');
  assert.ok(document.querySelector('[data-fitness-pane="trends"]'), 'Fitness must render Trends');
  document.getElementById('domain-btn-money').click();
  assert.match(document.getElementById('panel-money').textContent, /\$147,350\.86/);
  assert.ok(document.querySelector('[data-money-pane="stocks"]'), 'Money must render Stocks');
  assert.ok(document.querySelector('[data-money-pane="budget"]'), 'Money must render Budget');
  assert.ok(document.querySelector('[data-money-pane="paper"]'), 'Money must render Paper trade');
  assert.ok(document.querySelector('[data-chart="price"]'), 'Money must render the price chart');
  document.getElementById('domain-btn-knowledge').click();
  assert.match(document.getElementById('panel-knowledge').textContent, /Savant Knowledge Graph/i);
  const savantCards = document.querySelectorAll('#knowledge-savant-strip [data-savant-doc]');
  assert.equal(savantCards.length, 4, 'Knowledge tab must expose 4 clickable Savant cards');
  savantCards[1].click();
  assert.match(document.getElementById('knowledge-article-body').textContent, /pgvector|Context/i);

  // Verify v2.1 interactive SVGs & visual spines across Life, School, Fitness, Money
  assert.ok(document.querySelector('.life-week'), 'Life must render the Week pane');
  assert.ok(document.querySelector('.life-goals'), 'Life must render the Goals pane');
  assert.ok(document.getElementById('fitness-body-hud-svg'), 'Fitness must render Holographic Body HUD SVG');
  assert.ok(document.getElementById('money-equity-svg'), 'Money must render the paper equity curve');
});

test('12_mass_organization_bulk_select_macros_and_undo', () => {
  const { window, document, context } = createBrowserEnv();
  loadScripts(context);

  const batch = context.window.__vetaBatch;
  const domains = context.window.__vetaDomains;
  assert.ok(batch && domains, '__vetaBatch and __vetaDomains must be loaded');

  const bulkBar = document.getElementById('veta-bulk-bar');
  assert.equal(bulkBar.hidden, true, 'Bulk bar must stay hidden with 0 selected items');

  // Switch to School & multi-select 2 items -> bulk bar appears
  document.getElementById('domain-btn-school').click();
  const initialLifeCount = domains.getState().lifeTasks.length;
  batch.toggleSelect('school', 'sch-1', false);
  batch.toggleSelect('school', 'sch-2', false);
  assert.equal(batch.getSelectedCount(), 2);
  assert.equal(bulkBar.hidden, false, 'Bulk bar must show when items are selected');

  // Context-aware Cmd+K must prioritize batch actions & scope banner
  document.getElementById('command-palette-trigger').click();
  const banner = document.getElementById('cmd-scope-banner');
  assert.equal(banner.hidden, false, 'Command Palette scope banner must appear when items are selected');
  assert.match(banner.textContent, /Batch scope: 2 selected/i);
  const firstCmdTitle = document.querySelector('#command-palette-results .v4-cmd-item-title').textContent;
  assert.match(firstCmdTitle, /^Batch:/);
  document.getElementById('command-palette-close').click();

  // Promote selected School items -> Life Spine, then Undo (Cmd+Z)
  batch.executeBulk('promote-life');
  assert.equal(batch.getSelectedCount(), 0);
  assert.equal(bulkBar.hidden, true);
  assert.equal(domains.getState().lifeTasks.length, initialLifeCount + 2);
  assert.match(document.getElementById('veta-toast-region').textContent, /Undo/i);

  batch.undo();
  assert.equal(domains.getState().lifeTasks.length, initialLifeCount, 'Undo must restore prior Life queue');

  // Big-Command Cross-Pillar Macro + rollback
  batch.runMacro('triage-all');
  assert.ok(domains.getState().lifeTasks.length > initialLifeCount, 'Triage All must promote urgent School deadlines');
  batch.undo();
  assert.equal(domains.getState().lifeTasks.length, initialLifeCount, 'Undo must reverse Triage All macro');
});

test('13_v4_portals_edith_connectors_clean_engine_and_ai_control', () => {
  const { document, context, fetchCalls } = createBrowserEnv();
  loadScripts(context);

  const ai = context.window.__vetaAI;
  const domains = context.window.__vetaDomains;
  assert.ok(ai && domains, '__vetaAI and __vetaDomains must be loaded');

  // Topbar logo sprite + clean Engine bar (Spin/Arcs/Labels/1 Local removed)
  const logoSprite = document.querySelector('#veta-brand-logo svg.veta-brand-mark');
  assert.ok(logoSprite, 'Menu bar must mount the inline VetaOS mark');
  assert.ok(logoSprite.querySelector('rect'), 'Mark must include a tile');
  assert.equal(logoSprite.querySelector('img'), null);
  for (const removedId of ['btn-globe-zoom-in', 'btn-globe-zoom-out', 'btn-globe-spin', 'btn-globe-arcs', 'btn-globe-labels', 'btn-focus-unmapped']) {
    assert.equal(document.getElementById(removedId), null, `${removedId} must be removed from Engine bar`);
  }
  assert.equal(document.getElementById('btn-orbital-to-pipelines'), null, 'The rail replaces the duplicate Pipelines chip');

  // School Reminders board. The Brightspace window is gone; course filter and column assignment stay covered.
  document.getElementById('domain-btn-school').click();
  const schoolPanel = document.getElementById('panel-school');
  const board = schoolPanel.querySelector('[data-school-pane="board"]');
  assert.ok(board, 'School must render the Reminders board');
  assert.match(board.textContent, /Overdue/);
  assert.match(board.textContent, /This Week/);
  assert.match(board.textContent, /Later/);
  assert.match(board.textContent, /Done/);
  assert.match(board.textContent, /CHEM-107/);
  assert.ok(schoolPanel.querySelector('#school-add'), 'School must render the quick-add field');
  assert.ok(schoolPanel.querySelector('#school-search'), 'School must render the search field');
  assert.ok(schoolPanel.querySelector('[data-school-pane="calendar"]'), 'Calendar pane must exist');
  assert.ok(schoolPanel.querySelector('[data-school-pane="courses"]'), 'Courses pane must exist');
  assert.equal(schoolPanel.querySelector('[data-row-id="sch-1"]').closest('[data-column]').getAttribute('data-column'), 'overdue');
  assert.equal(schoolPanel.querySelector('[data-row-id="sch-4"]').closest('[data-column]').getAttribute('data-column'), 'week');
  assert.equal(schoolPanel.querySelector('[data-row-id="sch-6"]').closest('[data-column]').getAttribute('data-column'), 'later');
  assert.equal(schoolPanel.querySelector('[data-row-id="sch-7"]').closest('[data-column]').getAttribute('data-column'), 'later');
  domains.selectBrightspaceCourse('PHYS-131');
  assert.equal(domains.getState().brightspaceCourse, 'PHYS-131');
  assert.equal(domains.getState().schoolCourse, 'PHYS-131');
  assert.equal(document.querySelector('#panel-school .school-chip.is-active').textContent.replace(/\s+/g, ''), 'PHYS-131');

  // Fitness is an Apple station. The body scan keeps the EDITH caution mark, and history keeps the connector names.
  document.getElementById('domain-btn-fitness').click();
  assert.ok(document.querySelector('#fitness-body-hud-svg .edith-zone--caution'), 'Body scan must keep a caution mark for zones under 90%');
  assert.match(document.getElementById('panel-fitness').textContent, /Body Scan/);
  assert.match(document.getElementById('panel-fitness').textContent, /Your Workouts/);
  assert.ok(document.querySelectorAll('#panel-fitness .fitness-workout img').length >= 3, 'Fitness must render the workout thumbnails');
  const connectors = document.getElementById('fitness-connectors');
  assert.ok(connectors, 'Fitness must render #fitness-connectors');
  assert.match(connectors.textContent, /Hevy/i);
  assert.match(connectors.textContent, /Fitdays/i);
  assert.match(connectors.textContent, /MyFitnessPal/i);
  const preProtein = domains.getState().fitnessMacros.proteinG;
  domains.logFitnessProtein(40);
  assert.equal(domains.getState().fitnessMacros.proteinG, preProtein + 40);

  // Knowledge Savant Olympus window
  document.getElementById('domain-btn-knowledge').click();
  const olympusWin = document.getElementById('knowledge-olympus-window');
  assert.ok(olympusWin, 'Knowledge must render #knowledge-olympus-window');
  const abilitiesBtn = olympusWin.querySelector('[data-olympus-view="abilities"]');
  assert.ok(abilitiesBtn, 'Olympus window must expose Abilities :8092 tab');
  abilitiesBtn.click();
  assert.match(document.getElementById('olympus-stage-title').textContent, /Abilities :8092/i);

  // Slide-over VetaOS Athena Screen Controller + Living Mascot + Popup + Undo
  ai.open();
  assert.equal(ai.isOpen(), true);
  assert.ok(document.getElementById('veta-ai-living-sprite'), 'VetaOS Athena drawer must expose #veta-ai-living-sprite mascot stage');
  assert.match(document.getElementById('veta-ai-context-pill').textContent, /Knowledge/i);
  const res = ai.ask('Focus lumbar EDITH zone');
  assert.equal(res.mutated, true);
  assert.equal(domains.getState().fitnessZone, 'lumbar');
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-domain'), 'fitness');
  const asstBubbles = document.querySelectorAll('#veta-ai-messages .veta-ai-msg.is-assistant.veta-ai-msg--assistant');
  assert.ok(asstBubbles.length >= 1, 'Athena assistant messages must carry both .is-assistant and .veta-ai-msg--assistant card classes');
  assert.equal(document.querySelectorAll('#veta-ai-messages .veta-thinking-orb-live').length, 1, 'Thinking Orb must appear strictly beside the latest Athena reply');
  const popup = document.getElementById('veta-ai-popup');
  assert.equal(popup.hidden, false, '#veta-ai-popup must display on AI screen mutation');
  document.getElementById('veta-ai-undo-btn').click();
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-domain'), 'knowledge', 'Undo must restore prior domain');
  assert.equal(fetchCalls.length, 0, 'Zero network fetch calls permitted in pure design mode');
});

test('fleet gate badges agree with each harness pipeline node, and cluster chips count the registry', () => {
  const { context, window, document } = createBrowserEnv();
  loadScripts(context);
  const harnesses = window.VetaV3Shell.getHarnesses();
  const tasks = vm.runInContext('DEMO_SNAPSHOT.tasks || []', context);
  const canonical = window.VetaOrbs.canonicalHarnessName;
  let checked = 0;
  for (const h of harnesses) {
    const node = tasks.find(t => t.title === h.sampleTask && canonical(t.harness) === canonical(h.name));
    if (!node) continue;
    assert.equal(h.gateState, node.gateState, `${h.name}: Fleet gate ${h.gateState} vs pipeline ${node.gateState}`);
    checked++;
  }
  assert.ok(checked >= 7, `expected at least 7 harnesses with a pipeline node, got ${checked}`);
  const chip = (c) => document.querySelector(`[data-orbital-cluster="${c}"]`).textContent;
  const local = harnesses.filter(h => h.cluster === 'local').length;
  assert.match(chip('all'), new RegExp(`\\b${harnesses.length}\\b`));
  assert.equal(harnesses.length, 10);
  assert.match(chip('local'), new RegExp(`\\b${local}\\b`));
  const mapped = harnesses.filter(h => h.mapped).length;
  assert.equal(chip('mapped'), 'Mapped · ' + mapped);
});

test('P5-02: Money coherent selection writer preserves mounted controls and matches Life paper numbers', () => {
  const { context, document } = createBrowserEnv();
  loadScripts(context);

  document.getElementById('domain-btn-money').click();
  const range1d = document.querySelector('[data-testid="money-range-1d"]');
  const range1m = document.querySelector('[data-testid="money-range-1m"]');
  const rowAapl = document.querySelector('#panel-money .money-row[data-symbol="AAPL"]');
  const rowTsla = document.querySelector('#panel-money .money-row[data-symbol="TSLA"]');
  const budgetPane = document.querySelector('[data-money-pane="budget"]');
  const paperPane = document.querySelector('[data-money-pane="paper"]');
  assert.ok(range1d && range1m && rowAapl && rowTsla && budgetPane && paperPane);

  rowAapl.click();
  assert.equal(document.querySelector('.money-id-symbol').textContent.trim(), 'AAPL');
  assert.equal(document.querySelector('#panel-money [data-chart="price"]').dataset.symbol, 'AAPL');
  assert.match(document.querySelector('#panel-money .money-position-rows').textContent, /No paper position/);
  assert.equal(document.querySelector('[data-testid="money-range-1d"]'), range1d, 'range control must stay mounted');
  assert.equal(document.querySelector('[data-money-pane="budget"]'), budgetPane, 'hidden budget pane must not rebuild');
  assert.equal(document.querySelector('[data-money-pane="paper"]'), paperPane, 'hidden paper pane must not rebuild');

  range1m.click();
  assert.equal(document.querySelector('#panel-money [data-chart="price"]').dataset.range, '1M');
  assert.equal(range1m.getAttribute('aria-pressed'), 'true');
  assert.equal(document.querySelector('#panel-money .money-row[data-symbol="AAPL"]'), rowAapl, 'watchlist row must stay mounted');

  const paperMsft = document.querySelector('#panel-money .money-paper-row[data-symbol="MSFT"]');
  assert.ok(paperMsft);
  paperMsft.click();
  assert.equal(document.querySelector('.money-id-symbol').textContent.trim(), 'MSFT');
  assert.match(document.querySelector('#panel-money .money-position-rows').textContent, /\$25,941\.42/);

  const lifeStocksText = document.querySelector('#panel-life .life-stocks').textContent;
  const paperHeadText = document.querySelector('#panel-money .money-paper-head').textContent;
  assert.match(lifeStocksText, /\$68,031\.22/);
  assert.match(lifeStocksText, /\+\$952\.06/);
  assert.match(paperHeadText, /\$147,350\.86/);
  assert.match(paperHeadText, /\$68,031\.22/);
  assert.match(paperHeadText, /\$79,319\.64/);
  assert.match(paperHeadText, /\+\$952\.06/);
});

test('P5-04: Money news cards open local briefing dialog with focus restore, and static rows are non-buttons', () => {
  const { context, document } = createBrowserEnv();
  loadScripts(context);

  document.getElementById('domain-btn-money').click();
  const posRows = [...document.querySelectorAll('#panel-money .money-position-rows .money-pair')];
  const budgetRows = [...document.querySelectorAll('#panel-money .money-budget-row')];
  const cashRows = [...document.querySelectorAll('#panel-money .money-paper-body .money-pair')];
  assert.equal(posRows.length, 4);
  assert.equal(budgetRows.length, 7);
  assert.equal(cashRows.length, 1);
  assert.ok(posRows.every(el => el.tagName !== 'BUTTON' && el.tabIndex < 0), 'paper position rows must not be buttons or tab stops');
  assert.ok(budgetRows.every(el => el.tagName !== 'BUTTON' && el.tabIndex < 0), 'budget rows must not be buttons or tab stops');
  assert.ok(cashRows.every(el => el.tagName !== 'BUTTON' && el.tabIndex < 0), 'paper cash row must not be a button or tab stop');

  const newsBtn = document.querySelector('#panel-money .money-news-item');
  const dialog = document.getElementById('money-news-dialog');
  const closeBtn = document.querySelector('#panel-money [data-testid="money-news-close"]');
  assert.ok(newsBtn && dialog && closeBtn);
  assert.equal(dialog.localName, 'dialog');
  newsBtn.focus();
  newsBtn.click();
  assert.equal(dialog.open, true, 'news dialog must open on news item click');
  assert.match(dialog.textContent, /Briefing/);
  assert.match(dialog.textContent, /Chip foundries stay bid/);
  closeBtn.click();
  assert.equal(dialog.open, false, 'news dialog must close on close button click');
  assert.ok(document.activeElement === newsBtn, 'focus must return to triggering news item');
});

console.log(`\nSUMMARY: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exitCode = 1;
