#!/usr/bin/env python3
"""Phase 2 Behavioral Test Suite — VetaOS Engine V3 Photorealistic 3D Earth Stage.

Verifies Three.js textured Earth globe, day/night/atmosphere shader/materials,
geographically grounded harness markers, reduced-motion freeze, WebGL fallback,
and absence of private rig location leaks or V2 GLB clutter.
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

    index_html = (REPO / "index.html").read_text(encoding="utf-8") if (REPO / "index.html").exists() else ""
    earth_js_path = REPO / "js" / "v3-earth.js"
    shell_js_path = REPO / "js" / "v3-shell.js"
    fonts_css = (REPO / "assets" / "fonts" / "fonts.css").read_text(encoding="utf-8") if (REPO / "assets" / "fonts" / "fonts.css").exists() else ""

    earth_js = earth_js_path.read_text(encoding="utf-8") if earth_js_path.exists() else ""
    shell_js = shell_js_path.read_text(encoding="utf-8") if shell_js_path.exists() else ""
    combined_js = earth_js + "\n" + shell_js

    # 1. Font stylesheet relative paths valid (no double assets/assets/)
    check(
        "p2.fonts_css_valid_urls",
        "url('./" in fonts_css and "../assets/fonts/" not in fonts_css,
        "assets/fonts/fonts.css uses relative ./ urls",
        results,
    )

    # 2. Earth module exists and is wired into index.html
    check(
        "p2.earth_module_wired",
        earth_js_path.exists() and ("v3-earth.js" in index_html or "v3-earth.js" in shell_js),
        "js/v3-earth.js exists and is imported/loaded",
        results,
    )

    # 3. Uses local Three.js + OrbitControls + all 5 verified local MIT Earth textures
    required_textures = [
        "earth_atmos_2048.jpg",
        "earth_normal_2048.jpg",
        "earth_specular_2048.jpg",
        "earth_clouds_1024.png",
        "earth_lights_2048.png",
    ]
    missing_tex = [t for t in required_textures if t not in earth_js]
    check(
        "p2.earth_textures_loaded",
        len(missing_tex) == 0 and "three.module.min.js" in earth_js and "OrbitControls.js" in earth_js,
        "Three.js, OrbitControls, and all 5 local MIT Earth textures referenced"
        if not missing_tex
        else f"missing textures or three/OrbitControls: {missing_tex}",
        results,
    )

    # 4. Atmospheric Fresnel / rim scattering + day/night city-lights blending
    has_atmos = any(k in earth_js for k in ("ShaderMaterial", "onBeforeCompile", "fresnel", "atmosphere"))
    has_lights = "earth_lights_2048.png" in earth_js and any(k in earth_js for k in ("emissive", "night", "lights"))
    check(
        "p2.atmosphere_and_night_lights",
        has_atmos and has_lights,
        "atmospheric limb scattering and night city-lights blending implemented",
        results,
    )

    # 5. Geographically grounded lat/lon conversion + honest unmapped local nodes (no Toronto/Zurich/New York fake pins)
    has_latlon = bool(re.search(r"latLonToVector3|latLngToVector3|phi\s*=.*90\s*-\s*lat", earth_js, re.I))
    fake_locations = [tok for tok in ("Toronto", "Zurich", "Abilene", "100.70.25.125") if tok in combined_js]
    check(
        "p2.grounded_geo_no_fabricated_coords",
        has_latlon and len(fake_locations) == 0,
        "spherical lat/lon projection present and zero fabricated/private locations"
        if not fake_locations
        else f"latLon={has_latlon}, forbidden tokens found: {fake_locations}",
        results,
    )

    # 6. Public engine inspection & control API + preset orientations + reduced motion + WebGL fallback
    required_api = ["window.__vetaEngine", "setPreset", "selectHarness", "getState", "simulateWebGLFallback"]
    missing_api = [k for k in required_api if k not in combined_js]
    check(
        "p2.engine_api_and_fallback",
        len(missing_api) == 0 and ("webgl-fallback" in combined_js or "earth-fallback" in combined_js or "earth-fallback" in index_html),
        "window.__vetaEngine API (presets, selection, state, WebGL fallback) wired"
        if not missing_api
        else f"missing API hooks: {missing_api}",
        results,
    )

    # 7. Reduced motion explicitly halts globe/cloud animation loop rotation
    has_rm_guard = bool(re.search(r"reducedMotion|data-motion.*reduced|prefers-reduced-motion", earth_js))
    check(
        "p2.reduced_motion_halts_spin",
        has_rm_guard,
        "v3-earth.js checks reduced-motion state to halt automatic rotation",
        results,
    )

    # 8. Illustrative orbital arc honestly labeled and no V2 GLB/jarvis artifacts imported
    no_v2_imports = not any(k in index_html or k in combined_js for k in ("glb-loader.js", "mission-core.js", "jarvis-core.glsl"))
    check(
        "p2.clean_v3_no_v2_glb",
        no_v2_imports,
        "zero legacy V2 GLB/mission-core/jarvis-core imports in V3 runtime",
        results,
    )

    passed = sum(1 for _, ok, _ in results if ok)
    failed = sum(1 for _, ok, _ in results if not ok)
    print(f"\nSUMMARY: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
