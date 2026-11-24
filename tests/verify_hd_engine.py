#!/usr/bin/env python3
"""Deterministic red-green verification gate for VetaOS Engine HD Holographic + Archify redesign.

Pure Python 3 stdlib (zero external packages).
Exit 0 only when ALL checks pass; prints structured PASS/FAIL lines and exits 1 otherwise.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent


class CheckRunner:
    def __init__(self) -> None:
        self.passed = 0
        self.failed = 0

    def check(self, name: str, condition: bool, detail: str = "") -> bool:
        if condition:
            self.passed += 1
            suffix = f" — {detail}" if detail else ""
            print(f"PASS [{name}]{suffix}")
            return True
        self.failed += 1
        suffix = f" — {detail}" if detail else ""
        print(f"FAIL [{name}]{suffix}")
        return False


def http_get(url: str, timeout: float = 5.0) -> tuple[int, str, str]:
    req = urllib.request.Request(url, headers={"User-Agent": "vetaos-verify/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            status = getattr(resp, "status", 200)
            body = resp.read().decode("utf-8", errors="replace")
            return status, body, ""
    except urllib.error.HTTPError as exc:
        return exc.code, "", f"HTTP {exc.code}: {exc.reason}"
    except urllib.error.URLError as exc:
        return 0, "", f"URL error: {exc.reason}"
    except Exception as exc:  # pragma: no cover
        return 0, "", f"Error: {exc}"


def extract_local_assets(html: str) -> list[str]:
    assets: list[str] = []
    # Match <link href="..."> and <script src="...">
    for match in re.finditer(r"""<(?:link|script)\b[^>]*?\b(?:href|src)=["']([^"']+)["']""", html, re.I):
        ref = match.group(1).strip()
        if not ref or ref.startswith(("http://", "https://", "data:", "blob:", "#")):
            continue
        assets.append(ref)
    # Match <script type="importmap">{ ... }</script>
    for match in re.finditer(
        r"""<script\b[^>]*\btype=["']importmap["'][^>]*>(.*?)</script>""", html, re.I | re.S
    ):
        try:
            data = json.loads(match.group(1))
        except json.JSONDecodeError:
            continue
        imports = data.get("imports", {})
        if isinstance(imports, dict):
            for target in imports.values():
                if isinstance(target, str) and not target.startswith(("http://", "https://")):
                    assets.append(target)
    # Deduplicate while preserving order
    seen: set[str] = set()
    unique: list[str] = []
    for item in assets:
        if item not in seen:
            seen.add(item)
            unique.append(item)
    return unique


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify VetaOS Engine HD Holographic & Archify build.")
    parser.add_argument("--url", default="http://127.0.0.1:8474/", help="Base URL serving vetaos-engine-design")
    args = parser.parse_args()

    base_url = args.url.rstrip("/") + "/"
    runner = CheckRunner()

    # 1. Fetch index.html
    status, index_html, err = http_get(base_url)
    if not runner.check("http.index", status == 200 and len(index_html) > 200, err or f"HTTP {status} ({len(index_html)} bytes)"):
        print(f"\nSUMMARY: {runner.passed} passed, {runner.failed} failed")
        return 1

    # Fetch all local references found in index.html
    html_assets = extract_local_assets(index_html)
    for rel in html_assets:
        full_url = urllib.parse.urljoin(base_url, rel)
        st, _, a_err = http_get(full_url)
        runner.check(f"http.ref:{rel}", st == 200, a_err or f"HTTP {st}")

    # Fetch all required HD modules, stylesheets, vendor files, and shaders
    required_paths = [
        "styles/tokens.css",
        "styles/engine.css",
        "vendor/three.module.min.js",
        "vendor/three.core.min.js",
        "vendor/OrbitControls.js",
        "shaders/jarvis-core.glsl",
        "shaders/holo-scan.glsl",
        "shaders/liquid-glass.glsl",
        "shaders/liquid-glass-refract.glsl",
        "shaders/engine-core-v2.glsl",
        "js/data.js",
        "js/mission-core.js",
        "js/tethers.js",
        "js/archify-pipelines.js",
        "js/views.js",
        "js/app.js",
    ]
    fetched: dict[str, str] = {}
    for rel in required_paths:
        st, body, r_err = http_get(urllib.parse.urljoin(base_url, rel))
        if runner.check(f"http.required:{rel}", st == 200 and len(body) > 0, r_err or f"HTTP {st}"):
            fetched[rel] = body

    # 2. Assert ZERO live references to earth-hologram.js or cobe.mjs in index.html and js/
    legacy_hits: list[str] = []
    if re.search(r"earth-hologram|cobe\.mjs|\bcobe\b", index_html, re.I):
        legacy_hits.append("index.html")
    js_dir = REPO_ROOT / "js"
    if js_dir.is_dir():
        for js_file in sorted(js_dir.glob("*.js")):
            content = js_file.read_text(encoding="utf-8", errors="replace")
            if re.search(r"earth-hologram|cobe\.mjs|\bcobe\b", content, re.I):
                legacy_hits.append(f"js/{js_file.name}")
    for rel, body in fetched.items():
        if rel.startswith("js/") and re.search(r"earth-hologram|cobe\.mjs|\bcobe\b", body, re.I):
            if rel not in legacy_hits:
                legacy_hits.append(rel)
    runner.check(
        "legacy.no_cobe_or_earth",
        len(legacy_hits) == 0,
        "clean" if not legacy_hits else f"found legacy references in: {', '.join(legacy_hits)}",
    )

    # 3. Assert index.html loads required JS modules & vendor/three.module.min.js
    for mod in (
        "js/mission-core.js",
        "js/tethers.js",
        "js/archify-pipelines.js",
        "js/views.js",
        "js/app.js",
        "vendor/three.module.min.js",
    ):
        runner.check(
            f"html.loads:{mod}",
            mod in index_html,
            "referenced in index.html" if mod in index_html else "missing from index.html",
        )

    # 4. Assert shaders/jarvis-core.glsl is served & referenced by js/mission-core.js
    jarvis_glsl = fetched.get("shaders/jarvis-core.glsl", "")
    mission_core_js = fetched.get("js/mission-core.js", "")
    runner.check(
        "shader.jarvis_uniforms",
        all(u in jarvis_glsl for u in ("u_ultron", "u_progress", "u_tests", "u_budget")),
        "jarvis-core.glsl exposes u_ultron/u_progress/u_tests/u_budget",
    )
    runner.check(
        "shader.mission_core_ref",
        "jarvis-core.glsl" in mission_core_js,
        "js/mission-core.js loads shaders/jarvis-core.glsl",
    )

    # 5. Assert canonical oerZo 8-harness roster in js/data.js + SIMULATED labeling + zero Cursor
    data_js = fetched.get("js/data.js", "")
    canonical_harnesses = [
        "Claude",
        "Codex",
        "Gemini",
        "xAI",
        "Perplexity",
        "GrokBot",
        "OpenCode",
        "DeepSeek",
    ]
    missing_harnesses = [h for h in canonical_harnesses if h not in data_js]
    runner.check(
        "data.canonical_roster",
        len(missing_harnesses) == 0,
        "all 8 canonical oerZo harnesses present" if not missing_harnesses else f"missing: {missing_harnesses}",
    )
    cursor_hit = bool(re.search(r"""\bCursor\b""", data_js))
    runner.check(
        "data.no_cursor_harness",
        not cursor_hit,
        "zero Cursor entries in js/data.js" if not cursor_hit else "unexpected 'Cursor' entry in js/data.js",
    )
    runner.check(
        "data.simulated_label",
        "SIMULATED" in data_js and "SIMULATED" in index_html,
        "explicit SIMULATED banner metadata present in data.js and index.html",
    )
    required_data_exports = [
        "HARNESSES",
        "DECISIONS",
        "REPO_CONSTELLATION",
        "FLIGHT_RECORDER_TICKS",
        "ROOT_PLANS",
        "ANALYTICS",
        "AUTONOMY_MODEL",
    ]
    missing_exports = [sym for sym in required_data_exports if not re.search(rf"\bexport\s+(?:const|let|function)\s+{sym}\b", data_js)]
    runner.check(
        "data.exports",
        len(missing_exports) == 0,
        "all reconciled HD exports present" if not missing_exports else f"missing exports: {missing_exports}",
    )

    # Verify 90-tick flight recorder representation in data.js
    tick_ids = re.findall(r"""tick\s*:\s*\d+|id\s*:\s*['"]t-\d+['"]""", data_js)
    has_90_ticks = len(tick_ids) >= 90 or bool(re.search(r"Array\.from\(\s*\{\s*length\s*:\s*90\s*\}", data_js))
    runner.check(
        "data.flight_recorder_90_ticks",
        has_90_ticks,
        f"90-tick timeline present (matched {len(tick_ids)} explicit / generated 90)",
    )

    # 6. Above-the-fold DOM anchors in index.html
    has_top_nav = "glass-nav" in index_html and "nav-capsule" in index_html
    no_left_rail = not bool(re.search(r"""\b(?:station-rail|left-rail)\b""", index_html))
    runner.check("dom.top_liquid_glass_nav", has_top_nav and no_left_rail, "top Liquid Glass capsule nav, no left rail")

    above_fold_anchors = {
        "dom.left_harnesses_wing": ["panel-harnesses", "island-harnesses"],
        "dom.mission_core": ["mission-core"],
        "dom.core_3d_canvas": ["core-3d-canvas"],
        "dom.jarvis_shader_canvas": ["jarvis-shader-canvas"],
        "dom.repo_constellation": ["repo-constellation"],
        "dom.readouts_4": ["readout-tests", "readout-diff", "readout-burn", "readout-gates"],
        "dom.flight_recorder": ["flight-recorder"],
        "dom.right_decisions_wing": ["panel-decisions", "island-decisions"],
        "dom.tether_svg_layer": ["tether-layer"],
        "dom.view_pipelines_bridge": ["btn-scroll-pipelines", "View pipelines"],
    }
    for check_name, tokens in above_fold_anchors.items():
        ok = all(tok in index_html for tok in tokens)
        runner.check(check_name, ok, f"tokens={tokens}")

    # 7. Below-the-fold Archify Pipelines deck anchors
    archify_js = fetched.get("js/archify-pipelines.js", "")
    runner.check(
        "pipelines.section_and_tabs",
        "section-pipelines" in index_html and "pipeline-root-tabs" in index_html,
        "section-pipelines and pipeline-root-tabs present",
    )
    root_plan_names = [
        "Release 0.9",
        "Interface review · PR 482",
        "Auth migration",
        "Docs refresh",
        "Pricing experiment",
    ]
    missing_plans = [p for p in root_plan_names if p not in (data_js + archify_js)]
    runner.check(
        "pipelines.5_root_plans",
        len(missing_plans) == 0,
        "all 5 Root Plans present" if not missing_plans else f"missing: {missing_plans}",
    )
    has_archify_dag = ("archify-dag" in index_html or "archify-dag" in archify_js) and "<svg" in (index_html + archify_js)
    has_v_gates = all(f"V-{i}" in (data_js + archify_js) for i in range(1, 7))
    has_phase_boundaries = "phase" in archify_js.lower() and "boundary" in archify_js.lower()
    runner.check(
        "pipelines.archify_dag_gates",
        has_archify_dag and has_v_gates and has_phase_boundaries,
        "Archify SVG DAG, phase boundaries, and V-1..V-6 verifier gates present",
    )
    dag_controls_src = index_html + archify_js
    has_dag_controls = all(k in dag_controls_src.lower() for k in ("zoom", "fit", "live", "still"))
    runner.check(
        "pipelines.dag_controls",
        has_dag_controls,
        "pan/zoom/fit and Live/Still controls present",
    )
    runner.check(
        "pipelines.task_composer",
        "task-designer" in index_html and "design a task" in (index_html + archify_js).lower(),
        "DESIGN A TASK composer present",
    )
    analytics_src = (data_js + archify_js).lower()
    analytics_cards = ["throughput", "pass rate", "spend", "better-interface"]
    missing_cards = [c for c in analytics_cards if c not in analytics_src]
    runner.check(
        "pipelines.analytics_4_cards",
        len(missing_cards) == 0,
        "4 Analytics cards (Throughput, Pass rate, Spend, better-interface) present"
        if not missing_cards
        else f"missing: {missing_cards}",
    )

    # 8. Companion views & accessibility toggles / CSS
    views_js = fetched.get("js/views.js", "")
    tokens_css = fetched.get("styles/tokens.css", "")
    engine_css = fetched.get("styles/engine.css", "")

    companion_views = ["view-harnesses", "view-decisions", "view-telemetry", "view-autonomy"]
    missing_views = [v for v in companion_views if v not in index_html]
    runner.check(
        "views.companion_sections",
        len(missing_views) == 0 and len(views_js) > 100,
        "all 4 companion view anchors + js/views.js present" if not missing_views else f"missing: {missing_views}",
    )
    runner.check(
        "a11y.motion_toggle",
        "btn-reduced-motion" in index_html and 'data-motion="reduced"' in (tokens_css + engine_css),
        "Reduced Motion toggle & [data-motion='reduced'] rules present",
    )
    runner.check(
        "a11y.contrast_toggle",
        "btn-high-contrast" in index_html and 'data-contrast="more"' in (tokens_css + engine_css),
        "High Contrast toggle & [data-contrast='more'] rules present",
    )
    runner.check(
        "a11y.focus_visible",
        ":focus-visible" in engine_css,
        ":focus-visible rules present in styles/engine.css",
    )

    print(f"\nSUMMARY: {runner.passed} passed, {runner.failed} failed")
    return 0 if runner.failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
