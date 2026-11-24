const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');

class Element {
  constructor(tag = 'div') { this.tagName = tag; this.children = []; this.attrs = {}; this.hidden = false; this.textContent = ''; this.clientWidth = 1440; this.clientHeight = 900; this.offsetWidth = 340; this.classList = { toggle() {}, add() {}, remove() {} }; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k] ?? null; }
  appendChild(child) { this.children.push(child); return child; }
  append(...children) { children.forEach(child => this.appendChild(child)); }
  set innerHTML(value) { if (value === '') this.children = []; }
  querySelector() { return null; }
  addEventListener() {}
  focus() {}
}
const elements = new Map();
const svgTag = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<svg\b[^>]*\bid="pipeline-svg"[^>]*>/)[0];
const svg = new Element('svg');
for (const [, key, value] of svgTag.matchAll(/([\w-]+)="([^"]*)"/g)) svg.setAttribute(key, value);
elements.set('pipeline-svg', svg);
const document = {
  readyState: 'loading',
  getElementById(id) { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); },
  createElement(tag) { return new Element(tag); },
  createElementNS(ns, tag) { return new Element(tag); },
  querySelectorAll() { return []; },
  addEventListener() {}
};
const titles = ['alpha C1 Audit', 'alpha C2 Review', 'beta C1 Audit', 'beta C2 Review', 'C3 Audit', 'alpha C3 Audit', 'an-extremely-long-shared-prefix-alpha C9 Audit', 'an-extremely-long-shared-prefix-alpha C10 Review', 'an-extremely-long-shared-prefix-beta C9 Audit', 'an-extremely-long-shared-prefix-beta C10 Review'];
const fixture = { status: 'ok', workspaces: [{workspace_id: 'w', name: 'Test', status: 'open'}], tasks: titles.map((title, i) => ({ task_id: String(i), workspace_id: 'w', title, status: 'todo', depends_on: [] })) };
const context = vm.createContext({ document, window: { innerWidth: 1440, innerHeight: 900, dispatchEvent() {}, addEventListener() {} }, CustomEvent: class {}, requestAnimationFrame() {}, fetch: async () => ({ok: true, json: async () => fixture}), console });
vm.runInContext(fs.readFileSync(path.join(root, 'js/v4-pipelines.js'), 'utf8'), context);
const run = code => vm.runInContext(code, context);
const descendants = node => [node, ...node.children.flatMap(descendants)];
let failures = 0;
function check(name, fn) { try { fn(); console.log(`PASS ${name}`); } catch (e) { failures++; console.error(`FAIL ${name}: ${e.message}`); } }

(async () => {
  await run('refresh()');
  const nodes = descendants(svg).filter(n => n.getAttribute('data-task-node') !== null);
  check('distinct full identities remain distinct in displayed card titles', () => {
    assert.equal(nodes.length, titles.length);
    const displayed = nodes.map(n => n.children.filter(c => c.getAttribute('class') === 'pipeline-node-title').map(c => c.textContent).join(' '));
    assert.equal(new Set(displayed).size, titles.length, `colliding titles: ${JSON.stringify(displayed)}`);
    for (const n of nodes) assert.ok(n.getAttribute('aria-label').startsWith(titles[Number(n.getAttribute('data-task-node'))]));
  });
  check('truncated prefix collisions have deterministic accessible markers', () => {
    const longNodes = nodes.filter(n => Number(n.getAttribute('data-task-node')) >= 6);
    const visible = longNodes.map(n => n.children.filter(c => c.getAttribute('class') === 'pipeline-node-title').map(c => c.textContent).join(' '));
    assert.equal(new Set(visible).size, longNodes.length, `truncated collisions: ${JSON.stringify(visible)}`);
    for (let i = 0; i < longNodes.length; i++) {
      const marker = visible[i].match(/^#(\d+)\b/);
      assert.ok(marker, `missing visible marker: ${visible[i]}`);
      assert.ok(longNodes[i].getAttribute('aria-label').includes(`Card ${marker[1]}`));
    }
    const before = new Map(longNodes.map((n, i) => [n.getAttribute('data-task-node'), visible[i]]));
    fixture.tasks.reverse();
    run('renderPipelineGraph()');
    const rerendered = descendants(svg).filter(n => before.has(n.getAttribute('data-task-node')));
    assert.equal(rerendered.length, before.size);
    for (const n of rerendered) assert.equal(n.children.filter(c => c.getAttribute('class') === 'pipeline-node-title').map(c => c.textContent).join(' '), before.get(n.getAttribute('data-task-node')));
  });
  check('interactive SVG is a named group, not an image', () => {
    assert.equal(svg.getAttribute('role'), 'group', 'image role flattens interactive descendants');
    assert.ok(svg.getAttribute('aria-label'));
    assert.ok(nodes.length > 0 && nodes.every(n => n.getAttribute('role') === 'button' && n.getAttribute('tabindex') === '0'));
  });
  run("setMode('demo'); pipelineState.workspaceFilter = 'all'; selectWorkspace('demo-ws-inventory')");
  check('zero-edge demo explicitly identifies simulation', () => {
    const notice = elements.get('pipeline-canvas-notice-text').textContent;
    assert.match(notice, /simulat/i);
    assert.doesNotMatch(notice, /recorded in Savant/i);
    assert.match(notice, /no dependency edges/i);
  });
  run("setMode('live')");
  check('zero-edge live notice identifies Savant snapshot', () => {
    assert.match(elements.get('pipeline-canvas-notice-text').textContent, /recorded in Savant/i);
  });
  if (failures) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
