const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const listeners = {};
const captures = [];
const canvas = { addEventListener(type, fn) { listeners[type] = fn; }, setPointerCapture(id) { captures.push(id); }, classList: { add() {}, remove() {} } };
const document = { readyState: 'loading', getElementById(id) { return id === 'pipeline-flow-canvas' ? canvas : null; }, querySelectorAll() { return []; }, addEventListener() {} };
const context = vm.createContext({ document, window: {}, console });
vm.runInContext(fs.readFileSync(path.resolve(__dirname, '../js/v4-pipelines.js'), 'utf8'), context);
vm.runInContext('setupCanvasInteractions()', context);
const target = (kind) => ({ closest(selector) { return selector.split(',').some(s => s.trim() === kind) ? this : null; } });
const down = (kind, button = 0) => listeners.pointerdown({ target: target(kind), button, pointerId: 4, clientX: 10, clientY: 20 });
let failures = 0;
function check(name, fn) { try { fn(); console.log('PASS', name); } catch (e) { failures++; console.error('FAIL', name, e.message); } }
for (const kind of ['button', 'a[href]', 'input', 'select', 'textarea', '[contenteditable]', '[role="button"]', '.pipeline-node']) {
  check(`no capture from ${kind}`, () => { captures.length = 0; down(kind); assert.deepEqual(captures, []); listeners.pointerup(); });
}
for (const button of [0, 1]) {
  check(`background pointer button ${button} pans`, () => {
    captures.length = 0;
    const before = vm.runInContext('({ ...pipelineState.viewport })', context);
    down('svg', button);
    assert.deepEqual(captures, [4]);
    listeners.pointermove({ clientX: 40, clientY: 35 });
    listeners.pointerup();
    const after = vm.runInContext('({ ...pipelineState.viewport })', context);
    assert.equal(after.tx - before.tx, 30);
    assert.equal(after.ty - before.ty, 15);
  });
}
if (failures) process.exitCode = 1;
