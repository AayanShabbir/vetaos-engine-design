#!/usr/bin/env python3
"""Regression tests for capture response recording and acceptance."""
import importlib.util
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import MagicMock, patch

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('capture', ROOT / 'tests/run_v4_capture.py')
capture = importlib.util.module_from_spec(spec)
spec.loader.exec_module(capture)


class CaptureTests(unittest.TestCase):
    def test_response_listener_records_snapshot_403(self):
        script = r'''
const fs = require('fs');
const source = fs.readFileSync(process.argv[1], 'utf8');
const body = source.match(/page\.on\('response', \(res\) => \{([\s\S]*?)\n    \}\);/)[1];
const record = new Function('res', 'report', 'args', body);
const args = {offlineUrl: 'http://127.0.0.1:8485/'};
for (const [url, status, expected] of [
  ['http://127.0.0.1:8484/api/savant/snapshot', 403, 1],
  ['http://127.0.0.1:8484/assets/missing.js', 404, 1],
  ['http://127.0.0.1:8485/api/savant/snapshot', 503, 0],
  ['http://127.0.0.1:8485/api/savant/snapshot', 403, 1],
  ['http://127.0.0.1:8484/api/savant/snapshot', 503, 1]
]) {
  const report = {failedRequests: []};
  record({status: () => status, url: () => url}, report, args);
  if (report.failedRequests.length !== expected) {
    console.error(`status=${status} url=${url}: got ${report.failedRequests.length}, expected ${expected}`);
    process.exitCode = 1;
  }
}
'''
        subprocess.run(['node', '-e', script, str(ROOT / 'tests/v4_rig_capture.mjs')], check=True)

    def test_missing_or_invalid_failed_requests_rejected(self):
        for value in ('missing', None, {}, ''):
            with self.subTest(value=value), tempfile.TemporaryDirectory(dir='/Users/aayan/.hermes/profiles/engineer/cache/scratch') as tmp:
                report = {'audits': [{'navTabCount': 6}]}
                if value != 'missing':
                    report['failedRequests'] = value
                (pathlib.Path(tmp) / 'test-report.json').write_text(json.dumps(report))
                proc = MagicMock()
                proc.poll.return_value = None
                ssh = subprocess.CompletedProcess([], 0, stdout='', stderr='')
                argv = ['run_v4_capture.py', '--src', str(ROOT), '--out', tmp, '--prefix', 'test']
                with patch.object(sys, 'argv', argv), patch.object(capture, 'wait_http', return_value=200), patch.object(capture.subprocess, 'Popen', return_value=proc), patch.object(capture.subprocess, 'run', return_value=ssh):
                    self.assertNotEqual(capture.main(), 0)

    def test_requestfailed_is_recorded_for_all_pages(self):
        script = r'''
const fs = require('fs');
const source = fs.readFileSync(process.argv[1], 'utf8');
const match = source.match(/page\.on\('requestfailed', \(req\) => \{([\s\S]*?)\n    \}\);/);
if (!match) throw new Error('requestfailed listener missing');
for (const name of ['p1440', 'pOff']) {
  if (!source.includes(`${name}.on('requestfailed', recordFailure)`)) throw new Error(`${name} listener missing`);
}
const report = {failedRequests: []};
const record = new Function('req', 'report', match[1]);
for (const url of ['http://127.0.0.1:8484/assets/a.js', 'http://127.0.0.1:8485/api/savant/snapshot']) {
  record({url: () => url, failure: () => ({errorText: 'net::ERR_CONNECTION_RESET'})}, report);
}
if (report.failedRequests.length !== 2) throw new Error('network failures were ignored');
'''
        subprocess.run(['node', '-e', script, str(ROOT / 'tests/v4_rig_capture.mjs')], check=True)

    def test_capture_gate_rejects_http_404(self):
        with tempfile.TemporaryDirectory(dir='/Users/aayan/.hermes/profiles/engineer/cache/scratch') as tmp:
            report = {'failedRequests': [{'url': 'http://localhost/missing.js', 'status': 404}], 'audits': [{'navTabCount': 6}]}
            (pathlib.Path(tmp) / 'test-report.json').write_text(json.dumps(report))
            proc = MagicMock()
            proc.poll.return_value = None
            ssh = subprocess.CompletedProcess([], 0, stdout='', stderr='')
            argv = ['run_v4_capture.py', '--src', str(ROOT), '--out', tmp, '--prefix', 'test']
            with patch.object(sys, 'argv', argv), patch.object(capture, 'wait_http', return_value=200), patch.object(capture.subprocess, 'Popen', return_value=proc), patch.object(capture.subprocess, 'run', return_value=ssh):
                self.assertNotEqual(capture.main(), 0)


if __name__ == '__main__':
    unittest.main()
