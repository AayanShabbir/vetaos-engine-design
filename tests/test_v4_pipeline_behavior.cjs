const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const net = require('node:net');
const { spawn } = require('node:child_process');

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

async function main() {
  const listener = net.createServer();
  await new Promise(resolve => listener.listen(0, '127.0.0.1', resolve));
  const port = listener.address().port;
  await new Promise(resolve => listener.close(resolve));
  const proc = spawn('python3', ['/Users/aayan/code/vetaos-engine-design/server.py', '--host', '127.0.0.1', '--port', String(port)], { stdio: 'ignore' });
  try {
    const base = `http://127.0.0.1:${port}`;
    let snapshot;
    for (let i = 0; i < 40; i++) {
      try { const response = await fetch(base + '/api/savant/snapshot'); snapshot = await response.json(); assert.equal(response.status, 200); break; }
      catch (error) { if (error.name === 'AssertionError' || i === 39) throw error; await new Promise(r => setTimeout(r, 100)); }
    }
    assert.equal(snapshot.status, 'ok');
    const ws = snapshot.workspaces.find(w => w.name === 'Veta OS');
    assert.ok(ws, 'real Veta OS workspace');
    const tasks = snapshot.tasks.filter(t => t.workspace_id === ws.workspace_id);
    const prefixTasks = tasks.filter(t => (t.title || '').startsWith('cursor-bridge-perfect-v1 C'));
    assert.ok(prefixTasks.length >= 2, 'real task names used for identity checks');

    const elements = new Map();
    const document = {
      readyState: 'loading',
      getElementById(id) { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); },
      createElement(tag) { return new Element(tag); },
      createElementNS(ns, tag) { return new Element(tag); },
      querySelectorAll() { return []; },
      addEventListener() {}
    };
    const context = vm.createContext({ document, window: { innerWidth: 1440, innerHeight: 900, dispatchEvent() {}, addEventListener() {} }, CustomEvent: class {}, requestAnimationFrame() {}, fetch: async () => ({ ok: true, json: async () => snapshot }), console });
    vm.runInContext(fs.readFileSync('/Users/aayan/code/vetaos-engine-design/js/v4-pipelines.js', 'utf8'), context);
    const run = code => vm.runInContext(code, context);
    await run('refresh()');
    run(`selectWorkspace(${JSON.stringify(ws.workspace_id)})`);
    const layout = run('pipelineState.layoutCache');
    const expected = tasks.flatMap(t => (t.depends_on || []).filter(id => tasks.some(a => a.task_id === id) && id !== t.task_id).map(id => `${id}->${t.task_id}`));
    assert.deepEqual(Array.from(layout.edges, e => `${e.sourceId}->${e.targetId}`).sort(), [...new Set(expected)].sort(), 'edge direction follows depends_on');
    console.log(`PASS real snapshot: ${tasks.length} tasks; ${expected.length} resolved dependency edges`);
    const graphNodes = elements.get('pipeline-svg').children.flatMap(function visit(node) { return [node, ...node.children.flatMap(visit)]; }).filter(node => node.getAttribute('data-task-node'));
    for (const task of prefixTasks.filter(t => graphNodes.some(n => n.getAttribute('data-task-node') === t.task_id))) {
      const node = graphNodes.find(n => n.getAttribute('data-task-node') === task.task_id);
      const visible = node.children.filter(n => n.attrs.class === 'pipeline-node-title').map(n => n.textContent).join(' ');
      assert.match(visible, /^C\d+\b/, 'card displays distinctive task identifier before repeated project prefix');
      assert.equal(node.getAttribute('aria-label').startsWith(task.title), true, 'accessible name retains full task title');
    }
    console.log('PASS distinct task titles');
    context.fetch = async () => ({ ok: false, status: 503, json: async () => ({ status: 'unavailable', error: 'Savant upstream unreachable' }) });
    await run('refresh()');
    assert.match(elements.get('pipeline-inspector-subtitle').textContent, /unavailable|offline/i, 'offline inspector must not say live');
    assert.equal(elements.get('pipeline-inspector-content').hidden, true);
    assert.equal(elements.get('pipeline-canvas-overlay').hidden, false);
    assert.equal(elements.get('pipeline-utility-bar').hidden, true, 'offline graph controls hidden');
    console.log('PASS offline inspector and controls');
  } finally {
    proc.kill('SIGTERM');
    await new Promise(resolve => proc.once('exit', resolve));
    console.log('owned server terminated');
  }
}
function contextTitle(run, title) { return run(`wrapTitleLines(${JSON.stringify(title)}, 24)`); }
main().catch(error => { console.error(error); process.exitCode = 1; });
