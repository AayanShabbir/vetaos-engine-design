const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const source = fs.readFileSync('js/domains.js', 'utf8');
const block = source.match(/schoolDueItems:\s*\[([\s\S]*?)\n\s*\],/);
assert(block, 'schoolDueItems found');
const items = vm.runInNewContext('[' + block[1] + ']');
const listeners = {};
const context = { window: { addEventListener() {} }, document: { addEventListener() {} }, URLSearchParams, location: { search: '' } };
vm.runInNewContext(fs.readFileSync('js/r18-school-quicklook.js', 'utf8'), context);
for (const item of items) {
  assert(context.window.VetaSchoolQuickLook.classify(item), item.id + ' missing type');
  assert(context.window.VetaSchoolQuickLook.prompt(item).length > 30, item.id + ' missing prompt');
}
assert.equal(context.window.VetaSchoolQuickLook.classify(items[1]), 'lab');
assert.equal(context.window.VetaSchoolQuickLook.classify(items[2]), 'quiz');
console.log('School Quick Look:', items.length, 'items have a type and prompt');
