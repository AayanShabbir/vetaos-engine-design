#!/usr/bin/env node
/**
 * VetaOS Engine UI Behavioral & Pure-Design Test Suite (Phase p3-dense-tabs)
 * Written red-first before editing js/*.js.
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
  'js/v3-shell.js',
  'js/v4-tabs.js',
  'js/v4-pipelines.js',
  'js/v3-earth.js'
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
    this.style = {};
    this.value = '';
    this.disabled = false;
    this.open = false;
    this.clientWidth = 1440;
    this.clientHeight = 900;
    this.offsetWidth = 328;
    this.offsetHeight = 760;
    this.scrollHeight = 400;
    this.scrollTop = 0;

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
  for (const rel of ['js/v3-shell.js', 'js/v4-tabs.js', 'js/v4-pipelines.js']) {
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

test('01_zero_savant_backend_urls_and_safe_dom_apis', () => {
  for (const rel of JS_FILES) {
    const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
    assert.equal(/\/api\/savant|127\.0\.0\.1:8090|mcp__savant/.test(src), false, `${rel} must contain ZERO Savant backend URLs or calls`);
    if (rel !== 'js/v3-earth.js') {
      assert.equal(/\.innerHTML\s*=/.test(src), false, `${rel} must not assign innerHTML (use safe textContent / createElement / replaceChildren)`);
      assert.equal(/insertAdjacentHTML/.test(src), false, `${rel} must not call insertAdjacentHTML`);
    }
  }
});

test('02_glass_mode_cycling_theme_and_earth_backdrop', () => {
  const { window, document, context } = createBrowserEnv();
  loadScripts(context);

  const btnGlass = document.getElementById('btn-glass-mode');
  const railGlassLabel = document.getElementById('rail-glass-mode-label');
  const tmGlass = document.getElementById('tm-glass');
  const studio = document.getElementById('system-optics-studio');
  const wcagReadout = document.getElementById('system-wcag-primary');
  const tierBadge = document.getElementById('system-tier-badge');

  assert.equal(document.documentElement.dataset.glass, 'liquid');

  // liquid -> tinted -> clear -> liquid
  btnGlass.click();
  assert.equal(document.documentElement.dataset.glass, 'tinted');
  assert.equal(railGlassLabel.textContent, 'Tinted');
  assert.equal(tmGlass.textContent, 'Tinted');
  assert.equal(studio.querySelector('[data-glass-preset="tinted"]').getAttribute('aria-pressed'), 'true');
  assert.match(tierBadge.textContent, /Tinted/i);

  btnGlass.click();
  assert.equal(document.documentElement.dataset.glass, 'clear');
  assert.equal(railGlassLabel.textContent, 'Clear');
  assert.equal(tmGlass.textContent, 'Clear');
  assert.equal(studio.querySelector('[data-glass-preset="clear"]').getAttribute('aria-pressed'), 'true');
  assert.match(tierBadge.textContent, /Clear/i);

  btnGlass.click();
  assert.equal(document.documentElement.dataset.glass, 'liquid');
  assert.equal(railGlassLabel.textContent, 'Liquid');
  assert.equal(tmGlass.textContent, 'Liquid');

  // Dark <-> Light theme toggle
  const btnTheme = document.getElementById('btn-theme-toggle');
  const railThemeLabel = document.getElementById('rail-theme-label');
  const beforeWcag = wcagReadout.textContent;

  btnTheme.click();
  assert.equal(document.documentElement.dataset.theme, 'light');
  assert.equal(railThemeLabel.textContent, 'Light');
  assert.equal(studio.querySelector('[data-theme-choice="light"]').getAttribute('aria-pressed'), 'true');
  assert.notEqual(wcagReadout.textContent, beforeWcag, 'Theme change should update live contrast readout');

  btnTheme.click();
  assert.equal(document.documentElement.dataset.theme, 'dark');
  assert.equal(railThemeLabel.textContent, 'Dark');

  // Earth behind tabs toggle
  const earthSwitch = document.getElementById('sys-switch-earth-backdrop');
  assert.equal(document.documentElement.dataset.earthBackdrop, 'on');
  earthSwitch.click();
  assert.equal(document.documentElement.dataset.earthBackdrop, 'off');
  assert.equal(earthSwitch.getAttribute('aria-checked'), 'false');
  earthSwitch.click();
  assert.equal(document.documentElement.dataset.earthBackdrop, 'on');
  assert.equal(earthSwitch.getAttribute('aria-checked'), 'true');
});

test('03_orbital_dock_filters_ticker_and_inspector', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const dockList = document.getElementById('harness-dock-list');
  const rows = dockList.querySelectorAll('.harness-row-btn');
  assert.equal(rows.length, 8, 'Orbital dock must populate 8 harnesses');
  assert.match(rows[0].textContent, /ms|local|private/i, 'Dock rows must show sample load/latency/region info');

  // Cluster filtering
  const mappedBtn = document.querySelector('[data-orbital-cluster="mapped"]');
  const localBtn = document.querySelector('[data-orbital-cluster="local"]');
  const allBtn = document.querySelector('[data-orbital-cluster="all"]');

  mappedBtn.click();
  assert.equal(dockList.querySelectorAll('.harness-row-btn').length, 6);
  localBtn.click();
  assert.equal(dockList.querySelectorAll('.harness-row-btn').length, 2);
  allBtn.click();
  assert.equal(dockList.querySelectorAll('.harness-row-btn').length, 8);

  // Activity ticker
  const ticker = document.getElementById('orbital-ticker');
  assert.match(ticker.textContent, /Design Sample/i);
  assert.ok(ticker.querySelectorAll('.orbital-ticker-item').length >= 3);

  // Selecting a harness updates inspector
  const geminiBtn = dockList.querySelector('[data-harness-id="gemini"]');
  geminiBtn.click();
  assert.equal(document.getElementById('inspector-name').textContent, 'Gemini');
  assert.equal(document.getElementById('inspector-location').textContent, 'London, UK');
});

test('04_pipelines_design_sample_boot_or_and_filters_and_inspector', () => {
  const { document, context, fetchCalls } = createBrowserEnv();
  loadScripts(context);

  assert.equal(fetchCalls.length, 0, 'Boot must make zero network fetches');

  const overlay = document.getElementById('pipeline-canvas-overlay');
  assert.equal(overlay.hidden, true, 'Pipelines must boot directly in Design Sample mode with zero offline overlay');

  const wsButtons = document.querySelectorAll('#pipeline-project-list .pipeline-ws-btn');
  assert.ok(wsButtons.length >= 3, `Expected >= 3 workspaces, got ${wsButtons.length}`);

  const initialNodes = document.querySelectorAll('#pipeline-svg .pipeline-node');
  assert.equal(initialNodes.length, 7, 'Default Orion workspace should render all 7 DAG nodes');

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

  // Select a node and verify inspector
  const t03 = document.querySelector('#pipeline-svg [data-task-node="demo-t03"]');
  t03.click();
  assert.equal(document.getElementById('pipeline-task-id').textContent, 'demo-t03');
  assert.ok(document.getElementById('pipeline-task-deps').querySelectorAll('button').length >= 1, 'Should list upstream chip');
  assert.ok(document.getElementById('pipeline-task-dependents').querySelectorAll('button').length >= 1, 'Should list downstream chip');
  assert.ok(document.getElementById('pipeline-run-log').textContent.trim().length > 10, 'Should show step log preview');

  // Preview offline / empty state locally without network calls
  document.getElementById('btn-mode-live').click();
  assert.equal(overlay.hidden, false, 'Offline preview must display local overlay');
  assert.equal(fetchCalls.length, 0, 'Offline preview must not perform network fetch');
  document.getElementById('btn-overlay-demo').click();
  assert.equal(overlay.hidden, true, 'Returning to Design Sample hides overlay');
});

test('05_fleet_3pane_table_orb_states_and_inspector', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const rosterRows = document.querySelectorAll('#fleet-roster .fleet-row');
  assert.equal(rosterRows.length, 8, 'Fleet roster must list 8 harnesses');

  const tableRows = document.querySelectorAll('#fleet-table-wrap tbody tr');
  assert.equal(tableRows.length, 8, 'Fleet table must render 8 harness rows');
  const tableText = document.getElementById('fleet-table-wrap').textContent;
  assert.match(tableText, /●|✓|▲|○/, 'Fleet table must include shape status glyphs');

  // 5-state orb preview
  const states = ['idle', 'listening', 'thinking', 'tool-use', 'focused'];
  for (const st of states) {
    document.querySelector(`[data-fleet-sim-state="${st}"]`).click();
    const ring = document.querySelector('#fleet-grid .v4-fleet-orb-ring');
    assert.equal(ring.getAttribute('data-sim-state'), st);
    assert.match(document.getElementById('fleet-insp-sim-state').textContent, /Simulated/i);
  }

  // Select DeepSeek in roster and verify inspector updates
  const deepseekRow = document.querySelector('#fleet-roster [data-fleet-harness="deepseek"]') || rosterRows[5];
  deepseekRow.click();
  assert.equal(document.getElementById('fleet-insp-name').textContent, 'DeepSeek');
  assert.ok(document.getElementById('fleet-insp-tools').textContent.trim().length > 0);
});

test('06_overview_5_bento_panels_and_cross_tab_jump', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  for (const id of ['overview-workstreams', 'overview-status-queue', 'overview-run-stream', 'overview-harness-matrix', 'overview-schedule']) {
    const el = document.getElementById(id);
    assert.ok(el && el.textContent.trim().length > 20, `#${id} must be populated`);
  }

  assert.equal(document.querySelectorAll('#overview-harness-matrix .overview-row').length, 8);
  const wsRows = document.querySelectorAll('#overview-workstreams tbody tr');
  assert.ok(wsRows.length >= 3);

  // Clicking a workstream row jumps to Pipelines
  wsRows[1].click();
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'pipelines');
});

test('07_knowledge_entities_filters_svg_graph_and_reader', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const panelText = document.getElementById('panel-knowledge').textContent;
  assert.match(panelText, /Design Sample · Savant Knowledge Sector/i);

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

  // SVG node-link graph with nodes sized by link count
  const svgNodes = document.querySelectorAll('#knowledge-graph-canvas .kg-node');
  const svgEdges = document.querySelectorAll('#knowledge-graph-canvas .kg-edge');
  assert.ok(svgNodes.length >= 8, 'Graph must render nodes for entities');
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

test('08_system_panels_token_board_posture_and_provenance', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  const tokenBoard = document.getElementById('system-token-board');
  assert.match(tokenBoard.textContent, /●/);
  assert.match(tokenBoard.textContent, /▲/);
  assert.match(tokenBoard.textContent, /✕/);
  assert.match(tokenBoard.textContent, /✓/);

  const provRows = document.querySelectorAll('#system-provenance-register tbody tr');
  assert.ok(provRows.length >= 5);

  document.getElementById('btn-recheck-health').click();
  assert.notEqual(document.getElementById('health-webgl-status').textContent.trim(), '');
});

test('09_command_palette_and_topbar_inspector_toggle', () => {
  const { document, context } = createBrowserEnv();
  loadScripts(context);

  // Open command palette via rail button
  document.getElementById('rail-btn-command').click();
  const dialog = document.getElementById('command-palette');
  assert.equal(dialog.open, true);

  // Search for a knowledge document inside command palette
  const cmdInput = document.getElementById('command-palette-input');
  cmdInput.value = 'Machado';
  cmdInput.dispatchEvent(makeEvent('input'));
  const results = document.querySelectorAll('#command-palette-results .v4-cmd-item-btn');
  assert.ok(results.length >= 1, 'Command palette must search knowledge docs');
  results[0].click();
  assert.equal(document.getElementById('v4-viewport-shell').getAttribute('data-active-tab'), 'knowledge');

  // Switch to Orbital and toggle active inspector via #btn-topbar-inspector
  document.getElementById('tab-btn-orbital').click();
  const orbInsp = document.getElementById('harness-inspector');
  const topInspBtn = document.getElementById('btn-topbar-inspector');
  assert.equal(orbInsp.getAttribute('data-collapsed'), 'false');
  topInspBtn.click();
  assert.equal(orbInsp.getAttribute('data-collapsed'), 'true');
  topInspBtn.click();
  assert.equal(orbInsp.getAttribute('data-collapsed'), 'false');
});

console.log(`\nSUMMARY: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exitCode = 1;
