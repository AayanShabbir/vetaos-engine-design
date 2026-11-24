#!/usr/bin/env python3
"""Run V4 multi-tab Chromium capture on Omarchy rig (thedon) for any repo/worktree dir."""
from __future__ import annotations

import argparse
import pathlib
import subprocess
import sys
import time
import urllib.request

MAIN_REPO = pathlib.Path("/Users/aayan/code/vetaos-engine-design")


def wait_http(url: str, timeout_s: float = 8.0) -> int:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as r:
                return r.status
        except Exception:
            time.sleep(0.15)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="Worktree or repo directory to serve")
    ap.add_argument("--out", required=True, help="Local directory to copy PNGs + report.json into")
    ap.add_argument("--prefix", required=True, help="Filename prefix (e.g. concept-a, p3-r1)")
    ap.add_argument("--live-port", type=int, default=8484)
    ap.add_argument("--off-port", type=int, default=8485)
    args = ap.parse_args()

    src = pathlib.Path(args.src).resolve()
    out = pathlib.Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)

    # Ensure live Savant tunnel is awake
    code = wait_http("http://127.0.0.1:8090/api/workspaces", timeout_s=2.0)
    if code == 0:
        subprocess.run(["launchctl", "kickstart", "-k", f"gui/{subprocess.check_output(['id', '-u']).decode().strip()}/com.veta.savant-tunnel"], check=False)
        time.sleep(2.0)

    live_proc = subprocess.Popen(
        [sys.executable, str(src / "server.py"), "--host", "127.0.0.1", "--port", str(args.live_port), "--savant-url", "http://127.0.0.1:8090"],
        cwd=str(src),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    off_proc = subprocess.Popen(
        [sys.executable, str(src / "server.py"), "--host", "127.0.0.1", "--port", str(args.off_port), "--savant-url", "http://127.0.0.1:19999"],
        cwd=str(src),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    try:
        st_live = wait_http(f"http://127.0.0.1:{args.live_port}/api/health")
        st_off = wait_http(f"http://127.0.0.1:{args.off_port}/api/health")
        print(f"[{args.prefix}] SERVERS_UP live={st_live} off={st_off}")

        # Push capture script once to rig
        subprocess.run(["ssh", "-o", "BatchMode=yes", "thedon", "mkdir -p /tmp/v4-harness /tmp/v4-cap-out"], check=True)
        subprocess.run(["scp", "-q", str(MAIN_REPO / "tests" / "v4_rig_capture.mjs"), "thedon:/tmp/v4-harness/v4_rig_capture.mjs"], check=True)

        remote_cmd = (
            f"rm -rf /tmp/v4-cap-out/{args.prefix} && mkdir -p /tmp/v4-cap-out/{args.prefix} && "
            f"node /tmp/v4-harness/v4_rig_capture.mjs "
            f"--url http://127.0.0.1:8496/ "
            f"--offline-url http://127.0.0.1:8497/ "
            f"--out /tmp/v4-cap-out/{args.prefix} "
            f"--prefix {args.prefix}"
        )
        res = subprocess.run(
            [
                "ssh", "-o", "BatchMode=yes",
                "-R", f"127.0.0.1:8496:127.0.0.1:{args.live_port}",
                "-R", f"127.0.0.1:8497:127.0.0.1:{args.off_port}",
                "thedon", "bash", "-lc", remote_cmd,
            ],
            text=True,
            capture_output=True,
            timeout=140,
        )
        print(res.stdout)
        if res.stderr:
            print("STDERR:", res.stderr[:600])
        if res.returncode != 0:
            return res.returncode

        subprocess.run(["scp", "-q", "-r", f"thedon:/tmp/v4-cap-out/{args.prefix}/.", str(out) + "/"], check=True)
        return 0
    finally:
        for p in (live_proc, off_proc):
            p.terminate()
            try:
                p.wait(timeout=3)
            except subprocess.TimeoutExpired:
                p.kill()


if __name__ == "__main__":
    sys.exit(main())
