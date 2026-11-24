#!/usr/bin/env python3
"""Phase 5 Integrated Audit Runner.

Starts Mac loopback server.py (live + offline ports), runs preserved legacy V2 test
(read-only comparison), tunnels ports via ephemeral SSH reverse-forward to Omarchy rig
(thedon) for real GPU Chromium WebGL + Pipelines captures, copies PNGs/reports back,
verifies untouched baseline hashes of Vetaos.pen and vetaos-facade, and stops servers.
"""
from __future__ import annotations

import hashlib
import json
import pathlib
import subprocess
import sys
import time
import urllib.request

REPO = pathlib.Path(__file__).resolve().parent.parent
EV5 = REPO / "evidence" / "phase5"
EV5.mkdir(parents=True, exist_ok=True)


def wait_http(url: str, timeout_s: float = 8.0) -> int:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                return r.status
        except Exception:
            time.sleep(0.15)
    return 0


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    live_proc = subprocess.Popen(
        [sys.executable, str(REPO / "server.py"), "--host", "127.0.0.1", "--port", "8474", "--savant-url", "http://127.0.0.1:8090"],
        cwd=str(REPO),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    off_proc = subprocess.Popen(
        [sys.executable, str(REPO / "server.py"), "--host", "127.0.0.1", "--port", "8475", "--savant-url", "http://127.0.0.1:19999"],
        cwd=str(REPO),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    try:
        st_live = wait_http("http://127.0.0.1:8474/api/health")
        st_off = wait_http("http://127.0.0.1:8475/api/health")
        print(f"SERVERS_UP: live_8474={st_live}, off_8475={st_off}")

        # Verify live snapshot on Mac
        with urllib.request.urlopen("http://127.0.0.1:8474/api/savant/snapshot", timeout=10) as r:
            snap = json.loads(r.read().decode("utf-8"))
        print("LIVE_SNAPSHOT_SUMMARY:", json.dumps(snap.get("summary")), "fetched_at:", snap.get("fetched_at"))

        # Run preserved legacy V2 test (read-only) against live 8474
        leg = subprocess.run([sys.executable, str(REPO / "tests" / "verify_hd_engine.py")], capture_output=True, text=True, timeout=30)
        (EV5 / "legacy-v2-test.log").write_text(leg.stdout + "\n" + leg.stderr, encoding="utf-8")
        print(f"LEGACY_V2_EXIT={leg.returncode}")
        for line in leg.stdout.splitlines():
            if line.startswith(("PASS", "FAIL", "SUMMARY")):
                print("  [legacy]", line)

        # Sync latest repo files to rig
        subprocess.run(
            ["rsync", "-az", "--delete", "--exclude", ".git", "--exclude", "evidence", f"{REPO}/", "thedon:/tmp/vetaos-v3-render/"],
            check=True,
        )

        # Run rig Chromium captures over ephemeral SSH reverse tunnel
        remote_script = r"""
set -euo pipefail
cd /tmp/vetaos-v3-render
rm -rf /tmp/vetaos-v3-captures
mkdir -p /tmp/vetaos-v3-captures

curl -s -o /dev/null -w "TUNNEL_LIVE_HTTP=%{http_code}\n" http://127.0.0.1:8476/api/savant/snapshot
curl -s -o /dev/null -w "TUNNEL_OFFLINE_HTTP=%{http_code}\n" http://127.0.0.1:8477/api/savant/snapshot

node tests/rig_capture.mjs --url http://127.0.0.1:8476/ --out /tmp/vetaos-v3-captures --phase final

cat <<'JS' > /tmp/vetaos-extra-captures.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/zapitking/.hermes/work/figma-cua/node_modules/playwright-core');

const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader-webgl', '--enable-webgl', '--ignore-gpu-blocklist'],
});
try {
  // 1. Offline/503 state at 1920x1080
  const c1 = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  const p1 = await c1.newPage();
  await p1.goto('http://127.0.0.1:8477/', { waitUntil: 'networkidle' });
  await p1.locator('#section-pipelines').scrollIntoViewIfNeeded();
  await p1.waitForTimeout(700);
  await p1.screenshot({ path: '/tmp/vetaos-v3-captures/final-1920x1080-pipelines-offline.png' });
  const offInfo = await p1.evaluate(() => ({
    pipeState: window.__vetaPipelines?.getState?.(),
    pill: document.getElementById('data-provenance-pill')?.innerText,
  }));
  console.log('OFFLINE_CHECK:', JSON.stringify(offInfo));
  await c1.close();

  // 2. Live 1440x900 pipelines
  const c2 = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await c2.newPage();
  await p2.goto('http://127.0.0.1:8476/', { waitUntil: 'networkidle' });
  await p2.locator('#section-pipelines').scrollIntoViewIfNeeded();
  await p2.waitForTimeout(800);
  await p2.screenshot({ path: '/tmp/vetaos-v3-captures/final-1440x900-pipelines-live.png' });
  await c2.close();

  // 3. Live AGY Bridge Refactor Completion (14 edges) at 1920x1080
  const c3 = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  const p3 = await c3.newPage();
  await p3.goto('http://127.0.0.1:8476/', { waitUntil: 'networkidle' });
  await p3.locator('#section-pipelines').scrollIntoViewIfNeeded();
  await p3.waitForTimeout(800);
  await p3.evaluate(() => window.__vetaPipelines?.selectWorkspace?.('1622386534017794301'));
  await p3.waitForTimeout(600);
  await p3.screenshot({ path: '/tmp/vetaos-v3-captures/final-1920x1080-pipelines-agy-14edges.png' });
  const agyInfo = await p3.evaluate(() => window.__vetaPipelines?.getState?.());
  console.log('AGY_14EDGES_CHECK:', JSON.stringify(agyInfo));
  await c3.close();
} finally {
  await b.close();
}
JS
node /tmp/vetaos-extra-captures.mjs
"""
        ssh_res = subprocess.run(
            [
                "ssh",
                "-o",
                "BatchMode=yes",
                "-R",
                "127.0.0.1:8476:127.0.0.1:8474",
                "-R",
                "127.0.0.1:8477:127.0.0.1:8475",
                "thedon",
                "bash -s",
            ],
            input=remote_script,
            text=True,
            capture_output=True,
            timeout=120,
        )
        print(ssh_res.stdout)
        if ssh_res.stderr:
            print("SSH_STDERR:", ssh_res.stderr[:800])
        if ssh_res.returncode != 0:
            return ssh_res.returncode

        # Copy captured evidence back
        subprocess.run(["scp", "-q", "-r", "thedon:/tmp/vetaos-v3-captures/.", str(EV5) + "/"], check=True)

        # Verify untouched baseline hashes
        pen_sha = sha256_file(pathlib.Path("/Users/aayan/.pencil/documents/aa96e498-10c1-401b-81e5-26938af87411/Vetaos.pen"))
        pen_ok = pen_sha == "3f28fee12eabdd67334378d4e56a62bc762787d70f136b638472d0a43dd53636"
        expected_facade = {
            "DESIGN-SPEC.md": "62f78c29174572275bc0874a33fce284de8db4f20463956488b1f4cd530bdf23",
            "index.html": "30a462a9d0126a14334801d25945dba7f025f73b9d36b314a4cbb0a0c39cfadd",
            "js/app.js": "1f05780dea4fe6aab51fc7cf250705eb22263e2cfbc64b565fdacc5ce71707d9",
            "js/fixtures.js": "936fcb9d5ba8a29fb20d97e70c57c9d8be677506d1a3a5b4cd982bcfd993e091",
            "js/renderers.js": "566eef5d4c2e7684176c73148b5f99ba2bea0823a9d7dd0a7659cd35637e3386",
            "js/store.js": "ddf13574394569cbeff38cd36cf5c3cb093af4a9654bcc0973fcc13d9c42c90a",
            "styles/app.css": "32f523fc125a92dcd990982bd4bfcc1c1c3882ef1aca58af095d190925677ceb",
            "styles/tokens.css": "2ec73ec8e70d513495bff0758e9cc314fb924a55e18ac00ab91b307b9d8f5160",
            "tests/facade.test.mjs": "7d33d58a009e1c07a08f07c66384ea2746b11ac217fe0cf48e99bcf440b8db60",
        }
        facade_root = pathlib.Path("/Users/aayan/code/vetaos-facade")
        facade_ok = all(sha256_file(facade_root / rel) == h for rel, h in expected_facade.items())
        print(f"UNTOUCHED_BASELINES: Vetaos.pen={pen_ok} ({pen_sha[:16]}), vetaos-facade_9_files={facade_ok}")
        return 0 if (pen_ok and facade_ok) else 1
    finally:
        for p in (live_proc, off_proc):
            p.terminate()
            try:
                p.wait(timeout=3)
            except subprocess.TimeoutExpired:
                p.kill()


if __name__ == "__main__":
    sys.exit(main())
