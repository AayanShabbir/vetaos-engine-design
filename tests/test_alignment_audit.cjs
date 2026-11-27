'use strict';
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const base = process.env.BASE_URL || 'http://127.0.0.1:18491/';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alignment-test-'));
try {
  for (const fixture of ['bad', 'good']) {
    const file = path.join(dir, fixture + '.json');
    const run = spawnSync(process.execPath, [path.join(__dirname, 'alignment_audit.cjs'), base, file, '--station', '/tests/fixtures/align_' + fixture + '.html', '--viewport', '1440x900'], { encoding: 'utf8', env: process.env });
    console.log(fixture, 'exit', run.status, run.stdout.trim(), run.stderr.trim());
    const report = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (fixture === 'bad') {
      assert.notEqual(run.status, 0);
      assert(report.content.nearMisses.length + report.chrome.nearMisses.length > 0);
      assert(report.emptyRegions.length > 0);
      assert(report.clipped.length > 0);
      assert.equal(report.pageScroll, true);
    } else { assert.equal(run.status, 0); assert.equal(report.pass, true); }
  }
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
