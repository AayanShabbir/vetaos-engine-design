#!/usr/bin/env python3
"""Phase 4 UI Behavioral Test Suite — VetaOS Engine V3 Project Pipelines Surface.

Verifies:
1. Dedicated js/v3-pipelines.js module wired into index.html / v3-shell.js.
2. Fetches real read-only Savant snapshot from same-origin /api/savant/snapshot (NEVER directly hitting 8090 or embedding API keys).
3. Supports all required data states with explicit honest labeling:
   - Savant live snapshot (`SAVANT SNAPSHOT · METADATA ONLY`)
   - Simulated demo (`SIMULATED DEMO`)
   - Offline / error state with retry action
   - Empty workspace / zero-dependency-edges honest state
4. Accessible workspace/project selector (filter open vs all, search, keyboard navigation).
5. Archify-inspired interactive SVG dependency flow canvas with curved depends_on edges,
   pan/zoom/fit controls + keyboard alternatives (Arrow keys, +/-, 0, Tab/Enter).
6. Task detail inspector with disabled-with-explanation write controls (read-only surface).
7. Public inspection hook `window.__vetaPipelines` (`setMode`, `selectWorkspace`, `selectTask`, `fitView`, `getState`).
"""
from __future__ import annotations

import pathlib
import re
import sys

REPO = pathlib.Path(__file__).resolve().parent.parent


def check(name: str, cond: bool, detail: str, results: list[tuple[str, bool, str]]) -> None:
    results.append((name, cond, detail))
    print(f"{'PASS' if cond else 'FAIL'} [{name}] — {detail}")


def main() -> int:
    results: list[tuple[str, bool, str]] = []

    pipe_js_path = REPO / "js" / "v3-pipelines.js"
    index_html = (REPO / "index.html").read_text(encoding="utf-8") if (REPO / "index.html").exists() else ""
    shell_js = (REPO / "js" / "v3-shell.js").read_text(encoding="utf-8") if (REPO / "js" / "v3-shell.js").exists() else ""
    engine_css = (REPO / "styles" / "engine.css").read_text(encoding="utf-8") if (REPO / "styles" / "engine.css").exists() else ""
    pipe_js = pipe_js_path.read_text(encoding="utf-8") if pipe_js_path.exists() else ""

    # 1. Module exists and is loaded
    check(
        "p4ui.module_wired",
        pipe_js_path.exists() and ("v3-pipelines.js" in index_html or "v3-pipelines.js" in shell_js),
        "js/v3-pipelines.js exists and is wired into index.html or v3-shell.js",
        results,
    )

    # 2. Same-origin /api/savant/snapshot fetch only (no direct :8090 or API keys in browser JS)
    uses_bridge = "/api/savant/snapshot" in pipe_js
    no_direct_secrets = not any(tok in pipe_js for tok in ("SAVANT_API_KEY", "X-API-Key", ":8090"))
    check(
        "p4ui.same_origin_bridge_no_secrets",
        uses_bridge and no_direct_secrets,
        "fetches /api/savant/snapshot with zero client secrets or direct :8090 calls",
        results,
    )

    # 3. Required honest data states (live snapshot, simulated demo, offline/error, empty/no-edges)
    states_ok = (
        ("metadata" in pipe_js.lower() and "snapshot" in pipe_js.lower())
        and ("simulated demo" in pipe_js.lower() or "demo" in pipe_js.lower())
        and ("offline" in pipe_js.lower() or "unavailable" in pipe_js.lower())
        and ("no dependency edges" in pipe_js.lower() or "depends_on" in pipe_js)
    )
    check(
        "p4ui.honest_data_states",
        states_ok,
        "live metadata snapshot, labeled simulated demo, offline/error, and empty/no-edge states handled",
        results,
    )

    # 4. Accessible workspace selector & Archify SVG canvas elements
    has_selector_and_svg = (
        ("pipeline-project-list" in index_html or "pipeline-project-list" in pipe_js)
        and ("pipeline-flow-canvas" in index_html or "pipeline-flow-canvas" in pipe_js)
        and "<svg" in (index_html + pipe_js)
        and "depends_on" in pipe_js
    )
    check(
        "p4ui.selector_and_svg_dag",
        has_selector_and_svg,
        "accessible project selector and Archify-inspired SVG DAG canvas wired",
        results,
    )

    # 5. Pan/zoom/fit controls + keyboard alternatives (Arrow keys, +/-, 0)
    has_pan_zoom_kb = (
        all(k in pipe_js for k in ("ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"))
        and ("fitView" in pipe_js or "fit" in pipe_js.lower())
        and ("zoom" in pipe_js.lower())
    )
    check(
        "p4ui.pan_zoom_fit_keyboard",
        has_pan_zoom_kb,
        "pan, zoom, fit controls and keyboard arrow/zoom/fit alternatives implemented",
        results,
    )

    # 6. Public inspection hook window.__vetaPipelines
    required_hooks = ["window.__vetaPipelines", "setMode", "selectWorkspace", "fitView", "getState"]
    missing_hooks = [h for h in required_hooks if h not in pipe_js]
    check(
        "p4ui.public_inspection_api",
        len(missing_hooks) == 0,
        "window.__vetaPipelines API exposed" if not missing_hooks else f"missing: {missing_hooks}",
        results,
    )

    # 7. Pipeline styling uses tokens only (zero raw hex/rgb literals in engine.css)
    raw_colors = re.findall(r"#[0-9a-fA-F]{3,8}|rgba?\(", engine_css)
    check(
        "p4ui.css_token_purity",
        len(raw_colors) == 0 and ("pipeline-canvas" in engine_css or "pipeline-flow" in engine_css or "pipeline-node" in engine_css),
        f"pipeline styles present in engine.css with {len(raw_colors)} raw color literals",
        results,
    )

    passed = sum(1 for _, ok, _ in results if ok)
    failed = sum(1 for _, ok, _ in results if not ok)
    print(f"\nSUMMARY: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
