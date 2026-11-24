#!/usr/bin/env python3
"""VetaOS Engine Design System Verification Suite (Phase p1-design-system).

Verifies:
1. 7 required sections in DESIGN-SYSTEM.md and byte-identical VetaVault copy.
2. Valid W3C-style tokens.json (zero duplicate keys) synced 1:1 with styles/tokens.css.
3. Exact WCAG 2.x relative luminance contrast ratios (>= 4.5:1 text, >= 3.0:1 UI/borders/focus)
   across Dark (default) and Light (:root[data-theme="light"]) over composited glass & frosted plates.
4. Liquid Glass optical alpha bounds: Clear (0.22-0.30), Liquid (0.34-0.44), Tinted (0.66-0.76),
   plus solid reduced-transparency fallbacks.
5. Shell dimensions (--rail-width: 62px, --topbar-height: 44px, --hit-target-min: 28px) and
   offline-safe Geist + local IBM Plex fallback font stacks (zero external font URLs).
6. Unambiguous status-color-plus-shape map (no duplicate color roles, zero magenta/purple chrome).
7. Reduced-motion parity, compatibility CSS variable preservation, and zero Savant backend URLs.
"""
from __future__ import annotations

import json
import pathlib
import re
import sys
from typing import Any

REPO = pathlib.Path("/Users/aayan/code/vetaos-engine-design")
DESIGN_DOC = REPO / "DESIGN-SYSTEM.md"
VAULT_DOC = pathlib.Path("/Users/aayan/Documents/VetaVault/Knowledge/vetaos-design-system.md")
TOKENS_JSON = REPO / "tokens.json"
TOKENS_CSS = REPO / "styles/tokens.css"

REQUIRED_SECTIONS = [
    ("1. Foundations", ["foundations", "liquid glass", "clear", "liquid", "tinted", "reduced-transparency", "specular", "earth"]),
    ("2. Color & Accessibility Contract", ["color", "accessibility", "wcag", "dark", "light", "outlined cross"]),
    ("3. Typography & Information Density Grammar", ["typography", "geist", "24", "16", "13", "11", "32", "20", "15", "12", "tabular-nums", "sentence case", "hairline"]),
    ("4. Layout & Navigation Grammar", ["layout", "navigation", "62px", "44px", "orbital", "pipelines", "fleet", "overview", "knowledge", "system", "inspector"]),
    ("5. Component & 5-State Spec", ["component", "default", "hover", "empty", "error", "design sample", "simulated"]),
    ("6. Motion & Restraint Spec", ["motion", "cubic-bezier(0.22, 1, 0.36, 1)", "140ms", "200ms", "280ms", "transform", "opacity", "prefers-reduced-motion"]),
    ("7. Domain Boundary Note", ["domain boundary", "knowledge", "savant"]),
]

COMPAT_ALIASES = [
    "--bg-void",
    "--bg-depth",
    "--bg-slate-deep",
    "--bg-aurora-field",
    "--bg-aurora-pipelines",
    "--bg-pipeline-grid",
    "--bg-scrim",
    "--bg-backdrop-modal",
    "--bg-transparent",
    "--color-black",
    "--apple-blue",
    "--apple-blue-label",
    "--apple-blue-soft",
    "--apple-blue-border",
    "--apple-blue-glow",
    "--apple-amber",
    "--apple-amber-label",
    "--apple-amber-soft",
    "--apple-amber-border",
    "--apple-amber-glow",
    "--apple-green",
    "--apple-green-label",
    "--apple-green-soft",
    "--apple-green-border",
    "--apple-red",
    "--apple-red-label",
    "--apple-red-soft",
    "--apple-red-border",
    "--status-neutral",
    "--status-neutral-soft",
    "--status-neutral-border",
    "--glass-liquid-bg",
    "--glass-liquid-surface",
    "--glass-liquid-clear",
    "--glass-liquid-hover",
    "--glass-liquid-active",
    "--glass-solid-fallback",
    "--conduit-core",
    "--glass-specular",
    "--glass-rim-top",
    "--glass-filter-liquid",
    "--glass-filter-clear",
    "--glass-shadow-liquid",
    "--shadow-capsule",
    "--shadow-elevation",
    "--surface-content-thick",
    "--surface-content-regular",
    "--surface-content-hover",
    "--surface-recessed-bg",
    "--surface-node-bg",
    "--text-primary",
    "--text-secondary",
    "--text-tertiary",
    "--text-muted",
    "--text-inverse",
    "--border-hairline",
    "--border-outline-inactive",
    "--focus-ring-color",
    "--radius-capsule",
    "--radius-island",
    "--radius-panel",
    "--radius-row",
    "--radius-sm",
    "--radius-pill",
    "--space-hairline",
    "--space-1",
    "--space-2",
    "--space-3",
    "--space-4",
    "--space-5",
    "--space-6",
    "--space-8",
    "--font-display",
    "--font-ui",
    "--font-mono",
    "--motion-fast",
    "--motion-settle",
    "--ease-settle",
    "--rail-width",
    "--topbar-height",
    "--hit-target-min",
    "--pipeline-grid-dot",
    "--pipeline-depth-divider",
    "--pipeline-depth-header-bg",
    "--pipeline-edge-rest",
    "--pipeline-edge-active",
    "--pipeline-edge-done",
    "--pipeline-edge-todo",
    "--pipeline-chip-bg",
]

MODE_SELECTOR_MAP = {
    "light": ':root[data-theme="light"]',
    "glassClear": ':root[data-glass="clear"]',
    "glassLiquid": ':root[data-glass="liquid"]',
    "glassTinted": ':root[data-glass="tinted"]',
    "lightGlassClear": ':root[data-theme="light"][data-glass="clear"]',
    "lightGlassLiquid": ':root[data-theme="light"][data-glass="liquid"]',
    "lightGlassTinted": ':root[data-theme="light"][data-glass="tinted"]',
    "reducedTransparency": ':root[data-transparency="reduced"]',
    "lightReducedTransparency": ':root[data-theme="light"][data-transparency="reduced"]',
    "moreContrast": ':root[data-contrast="more"]',
    "lightMoreContrast": ':root[data-theme="light"][data-contrast="more"]',
    "reducedMotion": ':root[data-motion="reduced"]',
}


class TestFailure(Exception):
    pass


def no_dup_pairs_hook(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for k, v in pairs:
        if k in out:
            raise ValueError(f"Duplicate JSON key: {k}")
        out[k] = v
    return out


def strip_css_comments(text: str) -> str:
    return re.sub(r"/\*.*?\*/", "", text, flags=re.S)


def extract_css_blocks(css_text: str) -> list[tuple[str, str]]:
    """Return top-level and @media-nested (selector, body) pairs."""
    clean = strip_css_comments(css_text)
    blocks: list[tuple[str, str]] = []
    i = 0
    n = len(clean)
    while i < n:
        brace = clean.find("{", i)
        if brace == -1:
            break
        sel = clean[i:brace].strip()
        depth = 1
        j = brace + 1
        while j < n and depth > 0:
            if clean[j] == "{":
                depth += 1
            elif clean[j] == "}":
                depth -= 1
            j += 1
        body = clean[brace + 1 : j - 1]
        if sel.startswith("@media"):
            blocks.append((sel, body))
            for sub_sel, sub_body in extract_css_blocks(body):
                blocks.append((f"{sel} :: {sub_sel}", sub_body))
        else:
            blocks.append((sel, body))
        i = j
    return blocks


def parse_css_vars(body: str) -> dict[str, str]:
    vars_found: dict[str, str] = {}
    for m in re.finditer(r"(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);", body):
        vars_found[m.group(1)] = normalize_css_value(m.group(2))
    return vars_found


def normalize_css_value(val: str) -> str:
    val = re.sub(r"\s+", " ", val.strip())
    val = re.sub(r"\(\s+", "(", val)
    val = re.sub(r"\s+\)", ")", val)
    val = re.sub(r"\s*,\s*", ", ", val)
    return val


def resolve_css_var(var_name: str, env: dict[str, str], depth: int = 0) -> str:
    if depth > 12 or var_name not in env:
        return ""
    raw = env[var_name]
    def repl(m: re.Match[str]) -> str:
        ref = m.group(1)
        resolved = resolve_css_var(ref, env, depth + 1)
        return resolved if resolved else m.group(0)
    return re.sub(r"var\((--[a-zA-Z0-9_-]+)\)", repl, raw)


def parse_color(val: str) -> tuple[tuple[int, int, int], float]:
    v = val.strip()
    m_hex = re.fullmatch(r"#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?", v)
    if m_hex:
        h = m_hex.group(1)
        rgb = (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
        alpha = int(m_hex.group(2), 16) / 255.0 if m_hex.group(2) else 1.0
        return rgb, alpha
    m_rgba = re.fullmatch(r"rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)", v)
    if m_rgba:
        rgb = (int(round(float(m_rgba.group(1)))), int(round(float(m_rgba.group(2)))), int(round(float(m_rgba.group(3)))))
        alpha = float(m_rgba.group(4)) if m_rgba.group(4) is not None else 1.0
        return rgb, alpha
    raise ValueError(f"Unparseable color: {val!r}")


def srgb_to_linear(c: float) -> float:
    c = c / 255.0
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def relative_luminance(rgb: tuple[float, float, float]) -> float:
    return (
        0.2126 * srgb_to_linear(rgb[0])
        + 0.7152 * srgb_to_linear(rgb[1])
        + 0.0722 * srgb_to_linear(rgb[2])
    )


def contrast_ratio(c1: tuple[float, float, float], c2: tuple[float, float, float]) -> float:
    l1 = relative_luminance(c1)
    l2 = relative_luminance(c2)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def composite(fg_rgb: tuple[int, int, int], alpha: float, bg_rgb: tuple[int, int, int]) -> tuple[float, float, float]:
    return (
        alpha * fg_rgb[0] + (1.0 - alpha) * bg_rgb[0],
        alpha * fg_rgb[1] + (1.0 - alpha) * bg_rgb[1],
        alpha * fg_rgb[2] + (1.0 - alpha) * bg_rgb[2],
    )


def flatten_tokens_json_base(data: dict[str, Any]) -> dict[str, str]:
    """Collect every base token that carries $extensions.vetaos.cssVar."""
    out: dict[str, str] = {}

    def walk(node: Any) -> None:
        if not isinstance(node, dict):
            return
        ext = node.get("$extensions", {})
        veta = ext.get("vetaos", {}) if isinstance(ext, dict) else {}
        if "$value" in node and isinstance(veta, dict) and "cssVar" in veta:
            css_var = veta["cssVar"]
            if css_var in out:
                raise ValueError(f"Duplicate cssVar mapping in tokens.json: {css_var}")
            out[css_var] = normalize_css_value(str(node["$value"]))
            return
        for k, v in node.items():
            if k in ("modes", "$extensions", "meta", "statusContract"):
                continue
            if isinstance(v, dict):
                walk(v)

    walk(data)
    return out


def resolve_dtcg_refs(val: str, data: dict[str, Any], depth: int = 0) -> str:
    if depth > 12:
        return val

    def lookup(path: str) -> str:
        cur: Any = data
        for part in path.split("."):
            if not isinstance(cur, dict) or part not in cur:
                return ""
            cur = cur[part]
        if isinstance(cur, dict) and "$value" in cur:
            return str(cur["$value"])
        return ""

    def repl(m: re.Match[str]) -> str:
        raw = lookup(m.group(1))
        if not raw:
            return m.group(0)
        return resolve_dtcg_refs(raw, data, depth + 1)

    return re.sub(r"\{([a-zA-Z0-9_.-]+)\}", repl, val)


def run_checks() -> int:
    results: list[tuple[str, bool, str]] = []

    def record(name: str, ok: bool, detail: str) -> None:
        results.append((name, ok, detail))
        print(f"{'PASS' if ok else 'FAIL'} [{name}] — {detail}")

    # 1. Required files exist
    for label, path in [
        ("design_doc_exists", DESIGN_DOC),
        ("vault_doc_exists", VAULT_DOC),
        ("tokens_json_exists", TOKENS_JSON),
        ("tokens_css_exists", TOKENS_CSS),
    ]:
        record(label, path.exists() and path.stat().st_size > 200, f"{path} (exists={path.exists()}, size={path.stat().st_size if path.exists() else 0})")

    design_text = DESIGN_DOC.read_text(encoding="utf-8") if DESIGN_DOC.exists() else ""
    vault_text = VAULT_DOC.read_text(encoding="utf-8") if VAULT_DOC.exists() else ""
    tokens_json_raw = TOKENS_JSON.read_text(encoding="utf-8") if TOKENS_JSON.exists() else ""
    tokens_css_raw = TOKENS_CSS.read_text(encoding="utf-8") if TOKENS_CSS.exists() else ""

    # 2. Byte-identical DESIGN-SYSTEM.md and VetaVault copy + 7 required sections
    byte_identical = bool(design_text) and (DESIGN_DOC.read_bytes() == VAULT_DOC.read_bytes() if VAULT_DOC.exists() else False)
    record("docs_byte_identical", byte_identical, f"DESIGN-SYSTEM.md ({len(design_text)} chars) == VetaVault copy ({len(vault_text)} chars)")

    design_lower = design_text.lower()
    missing_sections: list[str] = []
    for sec_name, keywords in REQUIRED_SECTIONS:
        if not all(kw in design_lower for kw in keywords):
            missing = [kw for kw in keywords if kw not in design_lower]
            missing_sections.append(f"{sec_name} missing {missing}")
    record("docs_seven_sections", len(design_text) > 3000 and not missing_sections, f"missing={missing_sections or 'none'}")

    # 3. Parse tokens.json strictly (zero duplicate keys)
    tokens_data: dict[str, Any] = {}
    json_ok = False
    json_err = ""
    if tokens_json_raw:
        try:
            tokens_data = json.loads(tokens_json_raw, object_pairs_hook=no_dup_pairs_hook)
            json_ok = isinstance(tokens_data, dict) and "$schema" in tokens_data or "meta" in tokens_data
        except Exception as exc:
            json_err = str(exc)
    record("tokens_json_valid", json_ok, f"parsed={json_ok} err={json_err or 'none'}")

    # 4. Parse CSS blocks and check 1:1 sync between tokens.json and styles/tokens.css
    blocks = extract_css_blocks(tokens_css_raw) if tokens_css_raw else []
    root_blocks = [parse_css_vars(body) for sel, body in blocks if sel == ":root"]
    root_vars: dict[str, str] = {}
    for b in root_blocks:
        root_vars.update(b)

    selector_vars: dict[str, dict[str, str]] = {}
    for sel, body in blocks:
        selector_vars.setdefault(sel, {}).update(parse_css_vars(body))

    sync_errors: list[str] = []
    if json_ok and root_vars:
        try:
            json_base = flatten_tokens_json_base(tokens_data)
        except Exception as exc:
            json_base = {}
            sync_errors.append(str(exc))

        only_in_css = sorted(set(root_vars) - set(json_base))
        only_in_json = sorted(set(json_base) - set(root_vars))
        if only_in_css:
            sync_errors.append(f":root missing in tokens.json: {only_in_css[:8]}")
        if only_in_json:
            sync_errors.append(f"tokens.json missing in :root: {only_in_json[:8]}")

        for k in sorted(set(root_vars) & set(json_base)):
            css_resolved = normalize_css_value(resolve_css_var(k, root_vars))
            json_raw_val = json_base[k]
            json_resolved = normalize_css_value(resolve_dtcg_refs(json_raw_val, tokens_data))
            if css_resolved != json_resolved:
                sync_errors.append(f":root {k} mismatch: css={css_resolved!r} vs json={json_resolved!r}")

        modes = tokens_data.get("modes", {})
        for mode_key, css_sel in MODE_SELECTOR_MAP.items():
            mode_map = modes.get(mode_key)
            if not isinstance(mode_map, dict):
                sync_errors.append(f"modes.{mode_key} missing in tokens.json")
                continue
            css_map = selector_vars.get(css_sel, {})
            if not css_map:
                sync_errors.append(f"selector {css_sel} missing in styles/tokens.css")
                continue
            mode_flat = {
                k: normalize_css_value(resolve_dtcg_refs(str(v["$value"] if isinstance(v, dict) and "$value" in v else v), tokens_data))
                for k, v in mode_map.items()
            }
            m_only_css = sorted(set(css_map) - set(mode_flat))
            m_only_json = sorted(set(mode_flat) - set(css_map))
            if m_only_css or m_only_json:
                sync_errors.append(f"{mode_key} key drift css_only={m_only_css[:4]} json_only={m_only_json[:4]}")
            for k in sorted(set(css_map) & set(mode_flat)):
                env_merged = {**root_vars, **css_map}
                css_val = normalize_css_value(resolve_css_var(k, env_merged))
                if css_val != mode_flat[k]:
                    sync_errors.append(f"{mode_key} {k} mismatch: css={css_val!r} vs json={mode_flat[k]!r}")
    else:
        sync_errors.append("tokens.json or :root missing")

    record("tokens_1to1_sync", len(sync_errors) == 0, f"errors={sync_errors[:5] or 'none'}")

    # 5. Compatibility aliases preserved
    missing_aliases = [a for a in COMPAT_ALIASES if a not in root_vars]
    record("compat_aliases_preserved", len(missing_aliases) == 0, f"missing={missing_aliases or 'none'}")

    # 6. Liquid Glass optical alpha bounds
    alpha_errors: list[str] = []
    def check_alpha(label: str, env: dict[str, str], var_name: str, lo: float, hi: float) -> None:
        raw = resolve_css_var(var_name, env)
        if not raw:
            alpha_errors.append(f"{label} missing {var_name}")
            return
        try:
            _, a = parse_color(raw)
        except Exception as exc:
            alpha_errors.append(f"{label} {var_name}: {exc}")
            return
        if not (lo <= a <= hi):
            alpha_errors.append(f"{label} {var_name} alpha={a:.3f} outside [{lo:.2f}, {hi:.2f}]")

    light_vars = {**root_vars, **selector_vars.get(':root[data-theme="light"]', {})}
    dark_clear = {**root_vars, **selector_vars.get(':root[data-glass="clear"]', {})}
    dark_liquid = {**root_vars, **selector_vars.get(':root[data-glass="liquid"]', {})}
    dark_tinted = {**root_vars, **selector_vars.get(':root[data-glass="tinted"]', {})}
    light_clear = {**light_vars, **selector_vars.get(':root[data-theme="light"][data-glass="clear"]', {})}
    light_liquid = {**light_vars, **selector_vars.get(':root[data-theme="light"][data-glass="liquid"]', {})}
    light_tinted = {**light_vars, **selector_vars.get(':root[data-theme="light"][data-glass="tinted"]', {})}

    check_alpha("dark_default", root_vars, "--glass-liquid-bg", 0.34, 0.44)
    check_alpha("dark_liquid", dark_liquid, "--glass-liquid-bg", 0.34, 0.44)
    check_alpha("dark_clear", dark_clear, "--glass-liquid-bg", 0.22, 0.30)
    check_alpha("dark_tinted", dark_tinted, "--glass-liquid-bg", 0.66, 0.76)
    check_alpha("light_default", light_vars, "--glass-liquid-bg", 0.34, 0.44)
    check_alpha("light_liquid", light_liquid, "--glass-liquid-bg", 0.34, 0.44)
    check_alpha("light_clear", light_clear, "--glass-liquid-bg", 0.22, 0.30)
    check_alpha("light_tinted", light_tinted, "--glass-liquid-bg", 0.66, 0.76)
    check_alpha("dark_reading_plate", root_vars, "--surface-content-regular", 0.42, 0.56)
    check_alpha("light_reading_plate", light_vars, "--surface-content-regular", 0.42, 0.56)

    # Reduced transparency solid fallback (attribute + @media query)
    dark_red_trans = {**root_vars, **selector_vars.get(':root[data-transparency="reduced"]', {})}
    light_red_trans = {**light_vars, **selector_vars.get(':root[data-theme="light"][data-transparency="reduced"]', {})}
    check_alpha("dark_reduced_trans", dark_red_trans, "--glass-liquid-bg", 0.96, 1.00)
    check_alpha("light_reduced_trans", light_red_trans, "--glass-liquid-bg", 0.96, 1.00)
    if dark_red_trans.get("--glass-filter-liquid") != "none":
        alpha_errors.append("dark reduced transparency must set --glass-filter-liquid: none")
    if "@media (prefers-reduced-transparency: reduce)" not in tokens_css_raw:
        alpha_errors.append("missing @media (prefers-reduced-transparency: reduce)")

    record("liquid_glass_alpha_bounds", len(alpha_errors) == 0, f"errors={alpha_errors or 'none'}")

    # 7. Exact WCAG 2.x contrast verification for Dark and Light themes
    wcag_errors: list[str] = []

    def check_theme_wcag(theme_label: str, env: dict[str, str], worst_bg_rgb: tuple[int, int, int]) -> None:
        for surf_var in ("--glass-liquid-bg", "--surface-content-regular"):
            raw_surf = resolve_css_var(surf_var, env)
            if not raw_surf:
                wcag_errors.append(f"{theme_label} missing {surf_var}")
                continue
            s_rgb, s_a = parse_color(raw_surf)
            eff_bg = composite(s_rgb, s_a, worst_bg_rgb)

            for text_var in (
                "--text-primary",
                "--text-secondary",
                "--text-tertiary",
                "--apple-blue-label",
                "--apple-amber-label",
                "--apple-green-label",
                "--apple-red-label",
            ):
                raw_fg = resolve_css_var(text_var, env)
                if not raw_fg:
                    wcag_errors.append(f"{theme_label} missing {text_var}")
                    continue
                fg_rgb, fg_a = parse_color(raw_fg)
                bg_rounded: tuple[int, int, int] = (round(eff_bg[0]), round(eff_bg[1]), round(eff_bg[2]))
                eff_fg = composite(fg_rgb, fg_a, bg_rounded) if fg_a < 1.0 else fg_rgb
                cr = contrast_ratio(eff_fg, eff_bg)
                if cr < 4.5:
                    wcag_errors.append(f"{theme_label} {text_var} on {surf_var} CR={cr:.2f} < 4.50")

            for ui_var in (
                "--focus-ring-color",
                "--border-outline-inactive",
                "--apple-blue-border",
                "--apple-amber-border",
                "--apple-green-border",
                "--apple-red-border",
            ):
                raw_ui = resolve_css_var(ui_var, env)
                if not raw_ui:
                    wcag_errors.append(f"{theme_label} missing {ui_var}")
                    continue
                ui_rgb, ui_a = parse_color(raw_ui)
                bg_rounded_ui: tuple[int, int, int] = (round(eff_bg[0]), round(eff_bg[1]), round(eff_bg[2]))
                eff_ui = composite(ui_rgb, ui_a, bg_rounded_ui) if ui_a < 1.0 else ui_rgb
                cr = contrast_ratio(eff_ui, eff_bg)
                if cr < 3.0:
                    wcag_errors.append(f"{theme_label} {ui_var} on {surf_var} CR={cr:.2f} < 3.00")

    # Worst-case atmospheric Earth/cloud backdrop behind Dark vs Light glass
    check_theme_wcag("dark", root_vars, (74, 101, 132))     # sunlit Earth/atmosphere cap #4a6584
    check_theme_wcag("light", light_vars, (156, 176, 201)) # cool ocean/slate midtone #9cb0c9

    record("wcag_aa_contrast_dark_and_light", len(wcag_errors) == 0, f"errors={wcag_errors[:6] or 'none'}")

    # 8. Shell dimensions & offline-safe Geist + local fallback fonts
    shell_errors: list[str] = []
    if root_vars.get("--rail-width") != "62px":
        shell_errors.append(f"--rail-width={root_vars.get('--rail-width')} != 62px")
    if root_vars.get("--topbar-height") != "44px":
        shell_errors.append(f"--topbar-height={root_vars.get('--topbar-height')} != 44px")
    if root_vars.get("--hit-target-min") != "28px":
        shell_errors.append(f"--hit-target-min={root_vars.get('--hit-target-min')} != 28px")

    font_ui = root_vars.get("--font-ui", "")
    font_display = root_vars.get("--font-display", "")
    font_mono = root_vars.get("--font-mono", "")
    if not font_ui.startswith(("'Geist'", '"Geist"', "Geist")) or "IBM Plex Sans" not in font_ui:
        shell_errors.append(f"--font-ui invalid: {font_ui!r}")
    if not font_display.startswith(("'Geist'", '"Geist"', "Geist")) or "Sora" not in font_display:
        shell_errors.append(f"--font-display invalid: {font_display!r}")
    if "IBM Plex Mono" not in font_mono:
        shell_errors.append(f"--font-mono invalid: {font_mono!r}")

    for fname, txt in [("styles/tokens.css", tokens_css_raw), ("tokens.json", tokens_json_raw), ("DESIGN-SYSTEM.md", design_text)]:
        if re.search(r"https?://fonts\.(googleapis|gstatic)\.com|@import\s+url\(['\"]?https?://", txt, re.I):
            shell_errors.append(f"external font URL found in {fname}")

    record("shell_dimensions_and_fonts", len(shell_errors) == 0, f"errors={shell_errors or 'none'}")

    # 9. Single unambiguous status-color-plus-shape map + zero magenta/purple chrome
    status_errors: list[str] = []
    status_contract = tokens_data.get("statusContract", {}) if isinstance(tokens_data, dict) else {}
    required_roles = {
        "blue": ("interactive", "focus", "active", "running"),
        "amber": ("attention", "blocked", "stale"),
        "red": ("failed", "error"),
        "green": ("healthy", "done", "connected"),
    }
    if not isinstance(status_contract, dict) or set(required_roles) - set(status_contract):
        status_errors.append("statusContract missing required roles (blue/amber/red/green)")
    else:
        seen_colors: set[str] = set()
        for role, expected_states in required_roles.items():
            entry = status_contract.get(role, {})
            color_ref = str(entry.get("color", ""))
            shape = str(entry.get("shape", "")).lower()
            states_str = " ".join(entry.get("states", [])).lower()
            if not color_ref or color_ref in seen_colors:
                status_errors.append(f"duplicate or empty color for role {role}")
            seen_colors.add(color_ref)
            if not shape:
                status_errors.append(f"missing shape glyph for {role}")
            if role == "red" and "cross" not in shape:
                status_errors.append("red role must specify outlined cross shape")
            for st in expected_states:
                if st not in states_str:
                    status_errors.append(f"role {role} missing state {st}")

    banned_magenta = re.findall(r"#(?:ff00ff|d946ef|a855f7|9333ea|8b3dff|c084fc)\b", tokens_css_raw + "\n" + tokens_json_raw, re.I)
    if banned_magenta:
        status_errors.append(f"banned magenta/purple hexes found: {banned_magenta}")

    record("status_color_shape_and_no_magenta", len(status_errors) == 0, f"errors={status_errors or 'none'}")

    # 10. Reduced-motion parity + zero Savant backend URLs
    motion_ok = (
        "@media (prefers-reduced-motion: reduce)" in tokens_css_raw
        and ':root[data-motion="reduced"]' in tokens_css_raw
        and root_vars.get("--ease-settle") == "cubic-bezier(0.22, 1, 0.36, 1)"
    )
    record("reduced_motion_and_easing", motion_ok, f"motion_ok={motion_ok}, ease={root_vars.get('--ease-settle')}")

    savant_leaks: list[str] = []
    for fname, txt in [
        ("styles/tokens.css", tokens_css_raw),
        ("tokens.json", tokens_json_raw),
        ("DESIGN-SYSTEM.md", design_text),
        ("vetaos-design-system.md", vault_text),
    ]:
        if re.search(r"127\.0\.0\.1:8090|/api/savant|mcp__savant", txt):
            savant_leaks.append(fname)
    record("zero_savant_backend_urls", len(savant_leaks) == 0, f"leaks={savant_leaks or 'none'}")

    passed = sum(1 for _, ok, _ in results if ok)
    failed = len(results) - passed
    print(f"\nSUMMARY: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run_checks())
