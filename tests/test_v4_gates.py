#!/usr/bin/env python3
"""V4 Master Contract & Quality Gate Suite (Red-First on V3 Baseline)."""
from __future__ import annotations

import pathlib
import re
import sys

REPO = pathlib.Path(__file__).resolve().parent.parent


def read(rel: str) -> str:
    p = REPO / rel
    return p.read_text(encoding="utf-8") if p.exists() else ""


def check(name: str, ok: bool, detail: str, results: list[tuple[str, bool, str]]) -> None:
    results.append((name, ok, detail))
    print(f"{'PASS' if ok else 'FAIL'} [{name}] — {detail}")


def main() -> int:
    results: list[tuple[str, bool, str]] = []
    html = read("index.html")
    tokens = read("styles/tokens.css")
    css = read("styles/engine.css")
    sys_doc = read("VETAOS-UNIFIED-DESIGN-SYSTEM.md")
    tabs_js = read("js/v4-tabs.js")
    pipe_js = read("js/v4-pipelines.js") or read("js/v3-pipelines.js")

    # 1. Unified design system specification exists and covers Liquid Glass + unified tabs
    has_sys = (
        len(sys_doc) > 1500
        and "liquid glass" in sys_doc.lower()
        and ("tab" in sys_doc.lower() and "uniform" in sys_doc.lower())
    )
    check(
        "v4.unified_design_system_doc",
        has_sys,
        f"VETAOS-UNIFIED-DESIGN-SYSTEM.md present ({len(sys_doc)} chars) with Liquid Glass & uniform tab contract",
        results,
    )

    # 2. Apple HIG Liquid Glass optical tokens present (specular rim, blur/saturation, zero magenta/purple chrome)
    has_glass_tokens = (
        "--glass-liquid" in tokens
        and "--glass-specular" in tokens
        and "--apple-blue" in tokens.lower() or "#0091ff" in tokens.lower()
    )
    bad_magenta = bool(re.search(r"#(ff00ff|d946ef|a855f7|9333ea|8b3dff|c084fc)", tokens, re.I))
    check(
        "v4.apple_liquid_glass_tokens",
        has_glass_tokens and not bad_magenta,
        f"glass_tokens={has_glass_tokens}, magenta_or_purple_chrome={bad_magenta}",
        results,
    )

    # 3. Zero raw hex/rgb color literals in styles/engine.css
    css_no_comments = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    raw_colors = re.findall(r"(#[0-9a-fA-F]{3,8}\b|rgba?\s*\()", css_no_comments)
    check(
        "v4.css_zero_raw_colors",
        len(raw_colors) == 0,
        f"raw color literals in styles/engine.css: {len(raw_colors)}",
        results,
    )

    # 4. Unified multi-tab controller & command palette lens (js/v4-tabs.js + window.__vetaShell)
    has_unified_tabs = (
        len(tabs_js) > 1000
        and "v4-tabs.js" in html
        and ("data-v4-tab" in html or "data-station" in html)
        and ("__vetaTabs" in tabs_js or "__vetaShell" in tabs_js)
        and ("command-palette" in html or "v4-command" in html)
    )
    check(
        "v4.unified_tabs_and_command_lens",
        has_unified_tabs,
        f"js/v4-tabs.js ({len(tabs_js)} chars), wired in index.html={('v4-tabs.js' in html)}, unified tab hooks + command lens present={has_unified_tabs}",
        results,
    )

    # 5. Creative spatial pipelines replaces boxed 3-column static deck while preserving live Savant snapshot truth
    has_spatial_pipe = (
        "/api/savant/snapshot" in pipe_js
        and ":8090" not in pipe_js
        and "SAVANT_API_KEY" not in pipe_js
        and ("v4-pipeline" in html or "spatial-pipeline" in html or "pipeline-stage-canvas" in html)
    )
    check(
        "v4.spatial_pipelines_truthful_bridge",
        has_spatial_pipe,
        f"spatial pipeline canvas wired with same-origin /api/savant/snapshot and zero client secrets={has_spatial_pipe}",
        results,
    )

    # 6. 3D Orbital Earth preserved intact
    earth_ok = (REPO / "js/v3-earth.js").exists() and "v3-earth.js" in html and (REPO / "assets/earth/earth_atmos_2048.jpg").exists()
    check(
        "v4.orbital_earth_preserved",
        earth_ok,
        f"3D Earth module + MIT textures preserved={earth_ok}",
        results,
    )

    # 7. Safe-area / viewport-locked non-overlap layout rule (fixes V3 1440x900 scroll-under-topbar)
    safe_area_ok = ("scroll-margin-top" in css or "v4-viewport-shell" in html or "v4-stage-viewport" in html)
    check(
        "v4.safe_area_no_topbar_clip",
        safe_area_ok,
        f"viewport-locked or scroll-margin-top safe-area present={safe_area_ok}",
        results,
    )

    passed = sum(1 for _, ok, _ in results if ok)
    failed = len(results) - passed
    print(f"\nSUMMARY: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
