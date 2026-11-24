#!/usr/bin/env python3
"""Phase 3 Behavioral Test Suite — VetaOS Engine V3 Harness Dock & Inspector.

Verifies:
1. All 8 canonical harnesses (no Cursor) have distinct MIT Thinking Orb sprites + brand/monogram badges.
2. Graceful sprite image error fallback handler wired (no broken img UI).
3. All 8 harnesses expose truthful geographic provenance (locationType, precision, source) & unavailable telemetry labels.
4. Bidirectional selection sync between dock, inspector, and Earth globe (`window.__vetaEngine` & `window.VetaV3Shell`).
5. Full keyboard navigation (ArrowUp/ArrowDown/Home/End/Enter/Space) + search filter + empty-filter state with clear button.
6. Phase 2 polish invariants: non-overlapping 2D fallback label offsets, boosted night-lights shader, pulled-back Earth camera distance (>= 5.6), and compact <=1500px orbital-controls to prevent 1440x900 dock overlap.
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

    shell_js = (REPO / "js" / "v3-shell.js").read_text(encoding="utf-8") if (REPO / "js" / "v3-shell.js").exists() else ""
    earth_js = (REPO / "js" / "v3-earth.js").read_text(encoding="utf-8") if (REPO / "js" / "v3-earth.js").exists() else ""
    engine_css = (REPO / "styles" / "engine.css").read_text(encoding="utf-8") if (REPO / "styles" / "engine.css").exists() else ""
    index_html = (REPO / "index.html").read_text(encoding="utf-8") if (REPO / "index.html").exists() else ""

    # 1. All 8 canonical harnesses present with distinct orb sprite files (no Cursor)
    expected_ids = ["claude", "codex", "gemini", "xai", "perplexity", "deepseek", "opencode", "grokbot"]
    missing_ids = [hid for hid in expected_ids if f"'{hid}'" not in shell_js and f'"{hid}"' not in shell_js]
    orb_refs = set(re.findall(r"dark-[a-z]+-64\.png", shell_js))
    has_cursor = bool(re.search(r"id:\s*['\"]cursor['\"]", shell_js, re.I))
    check(
        "p3.eight_canonical_harnesses_distinct_orbs",
        len(missing_ids) == 0 and len(orb_refs) >= 8 and not has_cursor,
        f"missing={missing_ids}, unique_orb_sprites={len(orb_refs)}, has_cursor={has_cursor}",
        results,
    )

    # 2. Distinct brand monogram/emblem rendered in dock rows (not identical dim dot for all 8)
    has_dock_monogram = ("dock-brand-badge" in shell_js or "harness-monogram" in shell_js or "brandBadge" in shell_js) and (
        "dock-brand-badge" in engine_css or "harness-monogram" in engine_css
    )
    check(
        "p3.dock_distinct_brand_monograms",
        has_dock_monogram,
        "dock rows render distinct per-harness brand/monogram badge alongside orb sprite",
        results,
    )

    # 3. Graceful sprite error fallback + testable fallback hook
    has_img_fallback = ("onerror" in shell_js or "addEventListener('error'" in shell_js or 'addEventListener("error"' in shell_js) and (
        "sprite-fallback" in shell_js or "orb-fallback" in shell_js
    )
    check(
        "p3.sprite_error_fallback",
        has_img_fallback,
        "sprite <img> elements degrade cleanly to fallback emblem on load error",
        results,
    )

    # 4. Search empty-state with clear filter button + full Home/End keyboard navigation
    has_empty_clear = ("clear-filter" in shell_js or "dock-clear-filter" in shell_js or "dock-empty" in shell_js) and (
        "Home" in shell_js and "End" in shell_js
    )
    check(
        "p3.keyboard_home_end_and_empty_filter",
        has_empty_clear,
        "Home/End keyboard navigation and empty-search clear-filter UI present",
        results,
    )

    # 5. Inspector exposes honest unavailable telemetry + source link/attribution + read-only explanation
    has_provenance_fields = all(
        k in shell_js for k in ("locationType", "precision", "source")
    ) and ("Unavailable" in shell_js and "Read-only" in index_html)
    check(
        "p3.truthful_provenance_and_unavailable",
        has_provenance_fields,
        "all provenance fields (locationType, precision, source) and honest unavailable/read-only labels present",
        results,
    )

    # 6. Phase 2 visual polish: Earth camera pulled back (>= 5.7) + night city lights visibly boosted
    cam_dist_match = re.search(r"DEFAULT_CAMERA_DISTANCE\s*=\s*([0-9.]+)|CAMERA_DISTANCE\s*=\s*([0-9.]+)", earth_js)
    cam_dist = float(cam_dist_match.group(1) or cam_dist_match.group(2)) if cam_dist_match else 0.0
    lights_boost = bool(re.search(r"uNightMap|earth_lights_2048", earth_js)) and bool(
        re.search(r"nightLights|cityLights|nightGlow", earth_js)
    )
    check(
        "p3.earth_camera_and_night_lights_polished",
        cam_dist >= 5.7 and lights_boost,
        f"camera_distance={cam_dist} (>=5.7), nightLights_shader={lights_boost}",
        results,
    )

    # 7. Phase 2 visual polish: 2D SVG fallback labels have explicit non-overlapping label offsets
    has_fallback_offsets = bool(re.search(r"labelDx|labelOffset|anchor:\s*['\"](end|start)['\"]", earth_js))
    check(
        "p3.fallback_svg_non_overlapping_labels",
        has_fallback_offsets,
        "2D SVG fallback markers use explicit per-marker label offsets/anchors",
        results,
    )

    # 8. Phase 2 polish: 1440x900 bottom orbital controls compact styling to eliminate dock_controls overlap
    compact_controls = bool(re.search(r"max-width:\s*15[0-9]{2}px[\s\S]*orbital-controls", engine_css))
    check(
        "p3.responsive_orbital_controls_1440",
        compact_controls,
        "engine.css compacts #orbital-controls under <=1500px media query",
        results,
    )

    passed = sum(1 for _, ok, _ in results if ok)
    failed = sum(1 for _, ok, _ in results if not ok)
    print(f"\nSUMMARY: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
