const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync('js/orb.js', 'utf8'), context);
const map = context.window.VetaOrbs.statusToOrbState;
for (const [status, state] of Object.entries({running:'thinking', working:'thinking', thinking:'thinking', error:'error', failed:'error', attention:'error', idle:'idle', offline:'idle'})) assert.equal(map(status), state, status);
console.log('orb status mapping passed');
