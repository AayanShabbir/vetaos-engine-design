#!/usr/bin/env python3
"""Phase 1 Behavioral Test Suite — VetaOS Engine V3 Visual Foundation.

Tests the V3 shell, self-hosted OFL typography, Obsidian Observatory design tokens,
zero-cyan-glow / zero-sub-11px discipline, accessibility toggles, and responsive DOM structure.
Intended to FAIL on unchanged V2 baseline (1c1de40) and PASS after Phase 1 implementation.
"""
from __future__ import annotations

import pathlib
import re
import subprocess
import sys

REPO = pathlib.Path(__file__).resolve().parent.parent
IMPECCABLE_BIN = pathlib.Path("/Users/aayan/.hermes/skills/impeccable/scripts/impeccable")


def check(name: str, cond: bool, detail: str, results: list[tuple[str, bool, str]]) -> None:
    results.append((name, cond, detail))
    status = "PASS" if cond else "FAIL"
    print(f"{status} [{name}] — {detail}")


def main() -> int:
    results: list[tuple[str, bool, str]] = []

    index_path = REPO / "index.html"
    tokens_path = REPO / "styles" / "tokens.css"
    engine_path = REPO / "styles" / "engine.css"
    fonts_css = REPO / "assets" / "fonts" / "fonts.css"

    index_html = index_path.read_text(encoding="utf-8") if index_path.exists() else ""
    tokens_css = tokens_path.read_text(encoding="utf-8") if tokens_path.exists() else ""
    engine_css = engine_path.read_text(encoding="utf-8") if engine_path.exists() else ""
    combined_css = tokens_css + "\n" + engine_css

    # 1. Self-hosted OFL fonts loaded (Sora + IBM Plex Sans + IBM Plex Mono), no Geist/Inter
    check(
        "p1.fonts_stylesheet_linked",
        "assets/fonts/fonts.css" in index_html and fonts_css.exists(),
        "index.html links local ./assets/fonts/fonts.css",
        results,
    )
    check(
        "p1.fonts_distinctive_no_geist",
        ("Sora" in combined_css and "IBM Plex Sans" in combined_css and "IBM Plex Mono" in combined_css)
        and not re.search(r"\bGeist\b", combined_css),
        "Sora + IBM Plex Sans + IBM Plex Mono used; zero Geist references",
        results,
    )

    # 2. V3 Orbital Observatory semantic shell anchors (replacing V2 crowded 3-col Mission Core)
    required_ids = [
        "v3-topbar",
        "hero-orbital",
        "earth-stage",
        "harness-dock",
        "harness-inspector",
        "orbital-controls",
        "section-pipelines",
        "btn-reduced-motion",
        "btn-high-contrast",
        "data-provenance-pill",
    ]
    missing_ids = [i for i in required_ids if f'id="{i}"' not in index_html]
    check(
        "p1.v3_shell_anchors",
        len(missing_ids) == 0,
        "all V3 shell anchors present" if not missing_ids else f"missing ids: {missing_ids}",
        results,
    )

    # 3. Rejected V2 clutter removed from hero
    v2_clutter = ["jarvis-shader-canvas", "readout-tests", "flight-recorder", "andromeda-overlay-v2"]
    found_clutter = [c for c in v2_clutter if c in index_html]
    check(
        "p1.no_v2_clutter",
        len(found_clutter) == 0,
        "zero rejected V2 center-clutter elements" if not found_clutter else f"still present: {found_clutter}",
        results,
    )

    # 4. Palette discipline: obsidian canvas + champagne amber accent, zero V2 neon cyan #6fe3ff
    check(
        "p1.obsidian_amber_palette",
        "#07090e" in tokens_css.lower() and "#e6b86a" in tokens_css.lower() and "#6fe3ff" not in combined_css.lower(),
        "obsidian (#07090e) + champagne amber (#e6b86a) tokens present; V2 #6fe3ff eliminated",
        results,
    )

    # 5. Accessibility & responsive rules present
    check(
        "p1.a11y_controls_and_css",
        'data-motion="reduced"' in combined_css
        and 'data-contrast="more"' in combined_css
        and ":focus-visible" in combined_css
        and "prefers-reduced-motion" in combined_css,
        "reduced-motion, high-contrast, prefers-reduced-motion, and :focus-visible rules defined",
        results,
    )
    check(
        "p1.responsive_breakpoints",
        "@media" in engine_css and ("1440px" in engine_css or "1500px" in engine_css or "1280px" in engine_css),
        "responsive breakpoints covering 1440x900 and smaller viewports defined",
        results,
    )

    # 6. Minimum functional font-size floor (>= 11px) in CSS
    small_px = []
    for m in re.finditer(r"font-size\s*:\s*([0-9.]+)px", combined_css):
        val = float(m.group(1))
        if val < 11.5:
            small_px.append(val)
    check(
        "p1.typography_min_11_5px",
        len(small_px) == 0,
        "zero font-size declarations below 11.5px" if not small_px else f"sub-11.5px sizes found: {small_px[:10]}",
        results,
    )

    # 7. Impeccable static detector returns 0 anti-patterns on index.html + CSS
    if IMPECCABLE_BIN.exists():
        proc = subprocess.run(
            [str(IMPECCABLE_BIN), "detect", "--no-advisory", str(index_path), str(tokens_path), str(engine_path)],
            capture_output=True,
            text=True,
            timeout=30,
        )
        out = (proc.stdout + "\n" + proc.stderr).strip()
        anti_match = re.search(r"(\d+)\s+anti-patterns?\s+found", out)
        count = int(anti_match.group(1)) if anti_match else (0 if proc.returncode == 0 else -1)
        check(
            "p1.impeccable_zero_antipatterns",
            count == 0,
            f"impeccable detect reported {count} anti-patterns (exit={proc.returncode})",
            results,
        )
    else:
        check("p1.impeccable_zero_antipatterns", False, "impeccable binary missing", results)

    passed = sum(1 for _, ok, _ in results if ok)
    failed = sum(1 for _, ok, _ in results if not ok)
    print(f"\nSUMMARY: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
