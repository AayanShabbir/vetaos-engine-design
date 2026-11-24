#!/usr/bin/env python3
"""Phase 4 Security & Behavioral Test Suite — Loopback-Only Read-Only Savant Bridge (server.py).

Verifies:
1. Binds strictly to 127.0.0.1 (rejects non-loopback --host like 0.0.0.0).
2. Serves static V3 assets cleanly (GET / -> 200).
3. Allowlisted read-only GET /api/savant/snapshot returns sanitized workspaces & tasks
   (with metadata_only=true, explicit fetched_at timestamp, and real depends_on edges).
4. Never exposes SAVANT_API_KEY, Authorization headers, comments, or raw secrets in response.
5. Rejects unauthorized cross-site Origin headers (e.g. https://evil.example) with 403.
6. Rejects write methods (POST/PUT/DELETE/PATCH) on /api/savant/* with 405.
7. Rejects arbitrary proxy URLs / path traversal (/api/savant/proxy?url=..., /../.env) with 400/403/404.
8. Returns honest structured unavailable JSON (HTTP 503) when upstream Savant is unreachable.
"""
from __future__ import annotations

import json
import os
import pathlib
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request

REPO = pathlib.Path(__file__).resolve().parent.parent
SERVER_PY = REPO / "server.py"


def check(name: str, cond: bool, detail: str, results: list[tuple[str, bool, str]]) -> None:
    results.append((name, cond, detail))
    print(f"{'PASS' if cond else 'FAIL'} [{name}] — {detail}")


def free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def http_req(url: str, method: str = "GET", headers: dict[str, str] | None = None) -> tuple[int, str, dict[str, str]]:
    req = urllib.request.Request(url, method=method, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            return r.status, r.read().decode("utf-8", errors="replace"), dict(r.headers)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", errors="replace"), dict(e.headers)


def main() -> int:
    results: list[tuple[str, bool, str]] = []

    if not SERVER_PY.exists():
        check("p4.server_exists", False, f"{SERVER_PY} does not exist yet", results)
        print("\nSUMMARY: 0 passed, 1 failed")
        return 1
    check("p4.server_exists", True, f"{SERVER_PY} exists", results)

    # 1. Non-loopback host MUST be rejected
    bad_host = subprocess.run(
        [sys.executable, str(SERVER_PY), "--host", "0.0.0.0", "--port", str(free_port())],
        capture_output=True,
        text=True,
        timeout=5,
    )
    check(
        "p4.reject_non_loopback_bind",
        bad_host.returncode != 0,
        f"--host 0.0.0.0 exited {bad_host.returncode}: {(bad_host.stderr or bad_host.stdout).strip()[:120]}",
        results,
    )

    # 2. Start live loopback server against real local Savant
    port = free_port()
    proc = subprocess.Popen(
        [sys.executable, str(SERVER_PY), "--host", "127.0.0.1", "--port", str(port)],
        cwd=str(REPO),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    base = f"http://127.0.0.1:{port}"
    try:
        # Wait for startup
        ready = False
        for _ in range(30):
            try:
                st, _, _ = http_req(base + "/")
                if st == 200:
                    ready = True
                    break
            except Exception:
                time.sleep(0.15)
        check("p4.static_root_serves", ready, f"GET {base}/ returned 200", results)

        # 3. Allowlisted GET /api/savant/snapshot
        st, body, hdrs = http_req(base + "/api/savant/snapshot", headers={"Origin": base})
        data = {}
        try:
            data = json.loads(body)
        except Exception:
            pass
        ws = data.get("workspaces") or []
        tasks = data.get("tasks") or []
        has_deps = any(bool(t.get("depends_on")) for t in tasks)
        check(
            "p4.snapshot_real_data",
            st == 200 and data.get("metadata_only") is True and len(ws) > 0 and len(tasks) > 0 and has_deps and bool(data.get("fetched_at")),
            f"status={st}, workspaces={len(ws)}, tasks={len(tasks)}, has_deps={has_deps}, metadata_only={data.get('metadata_only')}",
            results,
        )

        # 4. Zero secret leakage + comments stripped
        env_key = ""
        env_file = pathlib.Path.home() / ".hermes" / ".env"
        if env_file.exists():
            for line in env_file.read_text().splitlines():
                if line.startswith("SAVANT_API_KEY="):
                    env_key = line.split("=", 1)[1].strip().strip('"').strip("'")
        leaked = bool(env_key and env_key in body) or ("X-API-Key" in body) or any("comments" in t for t in tasks[:20])
        check(
            "p4.no_secrets_or_comments_leaked",
            not leaked,
            "SAVANT_API_KEY absent from response and task comments stripped",
            results,
        )

        # 5. Unauthorized Origin rejected with 403
        st_bad_origin, _, _ = http_req(base + "/api/savant/snapshot", headers={"Origin": "https://evil.example"})
        check(
            "p4.reject_unauthorized_origin",
            st_bad_origin == 403,
            f"Origin https://evil.example -> HTTP {st_bad_origin}",
            results,
        )

        # 6. Write methods rejected with 405
        st_post, _, _ = http_req(base + "/api/savant/snapshot", method="POST", headers={"Origin": base})
        st_del, _, _ = http_req(base + "/api/savant/snapshot", method="DELETE", headers={"Origin": base})
        check(
            "p4.reject_write_methods",
            st_post == 405 and st_del == 405,
            f"POST={st_post}, DELETE={st_del}",
            results,
        )

        # 7. Arbitrary proxy URL & path traversal rejected
        st_arb, _, _ = http_req(base + "/api/savant/proxy?url=http://169.254.169.254/latest")
        st_trav, _, _ = http_req(base + "/../../.hermes/.env")
        check(
            "p4.reject_arbitrary_proxy_and_traversal",
            st_arb in (400, 403, 404) and st_trav in (400, 403, 404),
            f"arbitrary_proxy={st_arb}, traversal={st_trav}",
            results,
        )
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()

    # 8. Unreachable upstream returns honest structured 503
    dead_port = free_port()
    port2 = free_port()
    proc2 = subprocess.Popen(
        [
            sys.executable,
            str(SERVER_PY),
            "--host",
            "127.0.0.1",
            "--port",
            str(port2),
            "--savant-url",
            f"http://127.0.0.1:{dead_port}",
        ],
        cwd=str(REPO),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    try:
        base2 = f"http://127.0.0.1:{port2}"
        for _ in range(30):
            try:
                st, _, _ = http_req(base2 + "/")
                if st == 200:
                    break
            except Exception:
                time.sleep(0.15)
        st_off, body_off, _ = http_req(base2 + "/api/savant/snapshot", headers={"Origin": base2})
        off_json = {}
        try:
            off_json = json.loads(body_off)
        except Exception:
            pass
        check(
            "p4.honest_offline_503",
            st_off == 503 and off_json.get("status") == "unavailable" and bool(off_json.get("error")),
            f"offline upstream -> HTTP {st_off}, payload={off_json}",
            results,
        )
    finally:
        proc2.terminate()
        try:
            proc2.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc2.kill()

    passed = sum(1 for _, ok, _ in results if ok)
    failed = sum(1 for _, ok, _ in results if not ok)
    print(f"\nSUMMARY: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
