#!/usr/bin/env python3
"""VetaOS Engine Spatial Holographic Shell Verification Suite (Phase h2-spatial-shell-and-dock).

Written red-first before editing index.html, styles/engine.css, or js/shell.js.
Verifies:
1. <html> defaults: data-theme="dark", data-glass="crystal", data-fringe="vivid",
   data-tilt="3d", data-sky="hubble", data-earth-backdrop="on".
2. Deep-space Hubble backdrop (#sky-backdrop) inside #v4-viewport-shell bound to
   var(--hv-backdrop-image) with [data-sky="aurora"] and [data-sky="void"] rules.
3. Persistent 3D Earth backdrop (#earth-stage + #earth-webgl-canvas + #earth-markers-layer +
   #earth-fallback) directly inside #v4-viewport-shell OUTSIDE #panel-orbital, with
   [data-earth-backdrop="off"] support.
4. SVG energy tether mount (<svg id="tether-svg">) inside #v4-viewport-shell.
5. Legacy #v4-nav-rail removed; bottom-center Spatial Prism Dock (#prism-dock-wrap containing
   #dock-fan, #dock-ruler, and <nav id="prism-dock" role="tablist" aria-orientation="horizontal">
   containing #dock-lens) is the single navigation source with 6 [data-v4-tab] buttons
   (id="tab-btn-<tab>", role="tab", aria-controls="panel-<tab>", aria-selected, roving tabindex).
6. Minimal floating chamfered top telemetry hairline (#v4-topbar) containing
   #v4-active-tab-name, #data-provenance-pill ("Design Sample"), #topbar-metrics (5 .topbar-metric
   items with tabular-nums), optics quick-toggles (#btn-glass-mode, #btn-fringe-mode,
   #btn-tilt-mode, #btn-sky-mode, #btn-theme-toggle), #command-palette-trigger, and
   #btn-topbar-inspector.
7. Zero fake macOS chrome and zero v6 pastel/twilight bokeh classes.
8. Strict CSS hygiene in styles/engine.css: zero raw hex or rgb/rgba literals outside comments,
   45-deg chamfer clip-path: polygon( using --hv-chamfer-*, tilted wings (.hv-wing-left /
   .hv-wing-right) using var(--hv-tilt-left) / var(--hv-tilt-right) flattening to rotateY(0deg),
   backdrop-filter + -webkit-backdrop-filter + @supports fallback, zero backdrop-filter on dense
   rows, :focus-visible ring, tabular-nums, viewport lock with internal scroll panes, and
   responsive breakpoints covering 1440x900, 1280x800, and 960x760.
9. All 6 tab panel landmarks preserved + Optics Lab controls (crystal/frosted/solid,
   vivid/subtle/off, 3d/flat, hubble/aurora/void, dark/light, accessibility switches).
10. <dialog id="command-palette">, 4 preserved module script tags, zero Savant backend URLs,
    zero external font URLs.
"""
from __future__ import annotations

import pathlib
import re
import sys
import unittest
from html.parser import HTMLParser

REPO = pathlib.Path("/Users/aayan/code/vetaos-engine-design")
INDEX_HTML = REPO / "index.html"
ENGINE_CSS = REPO / "styles/engine.css"


class DOMNode:
    def __init__(self, tag: str, attrs: dict[str, str | None], parent: DOMNode | None) -> None:
        self.tag = tag.lower()
        self.attrs = attrs
        self.parent = parent
        self.children: list[DOMNode] = []
        self.text_parts: list[str] = []

    @property
    def id(self) -> str:
        return self.attrs.get("id") or ""

    @property
    def classes(self) -> set[str]:
        raw = self.attrs.get("class") or ""
        return {c for c in raw.split() if c}

    def full_text(self) -> str:
        parts = list(self.text_parts)
        for ch in self.children:
            parts.append(ch.full_text())
        return " ".join("".join(parts).split())

    def ancestors(self) -> list[DOMNode]:
        out: list[DOMNode] = []
        cur = self.parent
        while cur is not None:
            out.append(cur)
            cur = cur.parent
        return out

    def descendants(self) -> list[DOMNode]:
        out: list[DOMNode] = []
        for ch in self.children:
            out.append(ch)
            out.extend(ch.descendants())
        return out


VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}


class TreeBuilder(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.root = DOMNode("document", {}, None)
        self.stack: list[DOMNode] = [self.root]
        self.by_id: dict[str, DOMNode] = {}

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k.lower(): v for k, v in attrs}
        node = DOMNode(tag, attr_map, self.stack[-1])
        self.stack[-1].children.append(node)
        if node.id and node.id not in self.by_id:
            self.by_id[node.id] = node
        if tag.lower() not in VOID_TAGS:
            self.stack.append(node)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k.lower(): v for k, v in attrs}
        node = DOMNode(tag, attr_map, self.stack[-1])
        self.stack[-1].children.append(node)
        if node.id and node.id not in self.by_id:
            self.by_id[node.id] = node

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        for idx in range(len(self.stack) - 1, 0, -1):
            if self.stack[idx].tag == t:
                del self.stack[idx:]
                break

    def handle_data(self, data: str) -> None:
        if self.stack:
            self.stack[-1].text_parts.append(data)


def strip_css_comments(text: str) -> str:
    return re.sub(r"/\*.*?\*/", "", text, flags=re.S)


def extract_css_blocks(css_text: str) -> list[tuple[str, str]]:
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
        if sel.startswith("@media") or sel.startswith("@supports"):
            blocks.append((sel, body))
            for sub_sel, sub_body in extract_css_blocks(body):
                blocks.append((f"{sel} :: {sub_sel}", sub_body))
        else:
            blocks.append((sel, body))
        i = j
    return blocks


def find_by_class(root: DOMNode, cls: str) -> list[DOMNode]:
    return [n for n in root.descendants() if cls in n.classes]


def evaluate_all_checks() -> list[tuple[str, bool, str]]:
    results: list[tuple[str, bool, str]] = []

    def record(name: str, ok: bool, detail: str) -> None:
        results.append((name, ok, detail))

    html_raw = INDEX_HTML.read_text(encoding="utf-8") if INDEX_HTML.exists() else ""
    css_raw = ENGINE_CSS.read_text(encoding="utf-8") if ENGINE_CSS.exists() else ""
    css_nocomment = strip_css_comments(css_raw)

    parser = TreeBuilder()
    parser.feed(html_raw)
    by_id = parser.by_id

    # a. Root defaults
    html_nodes = [n for n in parser.root.children if n.tag == "html"]
    html_el = html_nodes[0] if html_nodes else None
    expected_html_attrs = {
        "data-theme": "dark",
        "data-glass": "crystal",
        "data-fringe": "vivid",
        "data-tilt": "3d",
        "data-sky": "hubble",
        "data-earth-backdrop": "on",
    }
    actual_html_attrs = {k: (html_el.attrs.get(k) if html_el else None) for k in expected_html_attrs}
    root_ok = html_el is not None and actual_html_attrs == expected_html_attrs
    record("html_root_defaults", root_ok, f"attrs={actual_html_attrs}")

    # b. Deep-space Hubble backdrop (#sky-backdrop) + aurora / void variants
    shell = by_id.get("v4-viewport-shell")
    sky_backdrop = by_id.get("sky-backdrop")
    orbital_panel = by_id.get("panel-orbital")
    sky_dom_ok = (
        shell is not None
        and sky_backdrop is not None
        and shell in sky_backdrop.ancestors()
        and (orbital_panel is None or orbital_panel not in sky_backdrop.ancestors())
    )
    sky_css_hubble = bool(
        re.search(r"#sky-backdrop[^{]*\{[^}]*var\(--hv-backdrop-image\)", css_nocomment, re.S)
    )
    sky_css_aurora = bool(re.search(r'\[data-sky=["\']aurora["\']\][^{]*#sky-backdrop', css_nocomment))
    sky_css_void = bool(re.search(r'\[data-sky=["\']void["\']\][^{]*#sky-backdrop', css_nocomment))
    record(
        "sky_backdrop_and_variants",
        sky_dom_ok and sky_css_hubble and sky_css_aurora and sky_css_void,
        f"dom={sky_dom_ok}, hubble_var={sky_css_hubble}, aurora={sky_css_aurora}, void={sky_css_void}",
    )

    # c. Persistent 3D Earth backdrop outside #panel-orbital
    earth_stage = by_id.get("earth-stage")
    earth_children_ok = all(
        cid in by_id and earth_stage is not None and earth_stage in by_id[cid].ancestors()
        for cid in ("earth-webgl-canvas", "earth-markers-layer", "earth-fallback")
    )
    earth_sibling_ok = (
        shell is not None
        and earth_stage is not None
        and earth_stage.parent is shell
        and (orbital_panel is None or orbital_panel not in earth_stage.ancestors())
    )
    earth_off_css = "data-earth-backdrop" in css_nocomment and "off" in css_nocomment
    record(
        "persistent_earth_backdrop",
        earth_children_ok and earth_sibling_ok and earth_off_css,
        f"sibling_in_shell={earth_sibling_ok}, children={earth_children_ok}, backdrop_off_css={earth_off_css}",
    )

    # d. SVG energy tether mount (<svg id="tether-svg">) inside #v4-viewport-shell
    tether_svg = by_id.get("tether-svg")
    tether_ok = (
        shell is not None
        and tether_svg is not None
        and tether_svg.tag == "svg"
        and shell in tether_svg.ancestors()
    )
    record("svg_tether_mount", tether_ok, f"present={tether_svg is not None}, tag={tether_svg.tag if tether_svg else None}")

    # e. Legacy #v4-nav-rail removed; Spatial Prism Dock is single navigation source
    legacy_rail_removed = "v4-nav-rail" not in by_id and "v4-nav-rail" not in html_raw
    dock_wrap = by_id.get("prism-dock-wrap")
    dock_fan = by_id.get("dock-fan")
    dock_ruler = by_id.get("dock-ruler")
    prism_dock = by_id.get("prism-dock")
    dock_lens = by_id.get("dock-lens")

    dock_structure_ok = (
        shell is not None
        and dock_wrap is not None
        and shell in dock_wrap.ancestors()
        and dock_fan is not None
        and dock_wrap in dock_fan.ancestors()
        and dock_ruler is not None
        and dock_wrap in dock_ruler.ancestors()
        and prism_dock is not None
        and prism_dock.tag == "nav"
        and dock_wrap in prism_dock.ancestors()
        and prism_dock.attrs.get("role") == "tablist"
        and prism_dock.attrs.get("aria-orientation") == "horizontal"
        and dock_lens is not None
        and prism_dock in dock_lens.ancestors()
    )

    expected_tabs = ["orbital", "pipelines", "fleet", "overview", "knowledge", "system"]
    all_tab_triggers = [n for n in parser.root.descendants() if "data-v4-tab" in n.attrs]
    dock_tabs = [n for n in (prism_dock.descendants() if prism_dock else []) if "data-v4-tab" in n.attrs]
    found_tabs = [n.attrs.get("data-v4-tab") for n in dock_tabs]

    tab_aria_errors: list[str] = []
    for btn in dock_tabs:
        tab_name = btn.attrs.get("data-v4-tab") or ""
        if btn.id != f"tab-btn-{tab_name}":
            tab_aria_errors.append(f"bad id {btn.id!r} for {tab_name}")
        if btn.attrs.get("role") != "tab":
            tab_aria_errors.append(f"{tab_name} missing role=tab")
        if btn.attrs.get("aria-controls") != f"panel-{tab_name}":
            tab_aria_errors.append(f"{tab_name} bad aria-controls={btn.attrs.get('aria-controls')!r}")
        expected_sel = "true" if tab_name == "orbital" else "false"
        if btn.attrs.get("aria-selected") != expected_sel:
            tab_aria_errors.append(f"{tab_name} aria-selected={btn.attrs.get('aria-selected')!r} != {expected_sel!r}")
        expected_tabindex = "0" if tab_name == "orbital" else "-1"
        if btn.attrs.get("tabindex") != expected_tabindex:
            tab_aria_errors.append(f"{tab_name} tabindex={btn.attrs.get('tabindex')!r} != {expected_tabindex!r}")

    record(
        "prism_dock_single_navigation",
        legacy_rail_removed
        and dock_structure_ok
        and len(all_tab_triggers) == 6
        and found_tabs == expected_tabs
        and len(tab_aria_errors) == 0,
        f"rail_removed={legacy_rail_removed}, structure={dock_structure_ok}, tabs={found_tabs}, total_triggers={len(all_tab_triggers)}, aria_errors={tab_aria_errors or 'none'}",
    )

    # f. Minimal floating chamfered top telemetry hairline (#v4-topbar)
    topbar = by_id.get("v4-topbar")
    tab_title = by_id.get("v4-active-tab-name")
    prov_pill = by_id.get("data-provenance-pill")
    metrics_strip = by_id.get("topbar-metrics")
    metric_items = find_by_class(metrics_strip, "topbar-metric") if metrics_strip else []
    cmd_trigger = by_id.get("command-palette-trigger")
    insp_toggle = by_id.get("btn-topbar-inspector")
    quick_toggle_ids = ("btn-glass-mode", "btn-fringe-mode", "btn-tilt-mode", "btn-sky-mode", "btn-theme-toggle")
    quick_toggles = [by_id.get(tid) for tid in quick_toggle_ids]

    topbar_ancestors_ok = (
        topbar is not None
        and all(
            el is not None and topbar in el.ancestors()
            for el in (tab_title, prov_pill, metrics_strip, cmd_trigger, insp_toggle, *quick_toggles)
        )
    )
    prov_sample_ok = prov_pill is not None and "design sample" in prov_pill.full_text().lower()
    topbar_css_ok = bool(
        re.search(r"(?:#v4-topbar|\.v4-topbar)\s*\{[^}]*(?:min-)?height\s*:\s*var\(--topbar-height\)", css_nocomment, re.S)
    )
    tabular_css_ok = bool(
        re.search(r"\.topbar-metric[^{]*\{[^}]*font-variant-numeric\s*:\s*tabular-nums", css_nocomment, re.S)
    )
    record(
        "floating_chamfered_topbar",
        topbar is not None
        and "v4-liquid-glass" in topbar.classes
        and topbar_ancestors_ok
        and prov_sample_ok
        and len(metric_items) == 5
        and topbar_css_ok
        and tabular_css_ok,
        f"ancestors={topbar_ancestors_ok}, sample_pill={prov_sample_ok}, metrics={len(metric_items)}, height_var={topbar_css_ok}, tabular={tabular_css_ok}",
    )

    # g. Zero fake macOS chrome and zero v6 pastel/twilight bokeh classes
    banned_chrome_hits = re.findall(
        r"apple-menu|traffic-light|window-controls|bottom-dock|os-dock|twilight-bokeh|city-bokeh|v6-pill|white-pill|pastel-twilight",
        html_raw + "\n" + css_nocomment,
        re.I,
    )
    record(
        "no_fake_os_chrome_or_v6_slop",
        len(banned_chrome_hits) == 0,
        f"banned_hits={banned_chrome_hits or 'none'}",
    )

    # h. CSS hygiene: zero raw hex/rgb, chamfer clip-path, tilted wings, glass filters, zero row blur, responsive
    raw_hex = re.findall(r"#[0-9a-fA-F]{3,8}\b", css_nocomment)
    raw_rgb = re.findall(r"\brgba?\s*\(", css_nocomment, re.I)

    blocks = extract_css_blocks(css_raw)
    liquid_glass_blocks = [
        body for sel, body in blocks
        if ".v4-liquid-glass" in sel and "::" not in sel and "is-refracting" not in sel
    ]
    has_backdrop = any(
        "backdrop-filter:" in re.sub(r"\s+", " ", b)
        and ("var(--hv-glass-filter)" in b or "var(--glass-filter-liquid)" in b)
        for b in liquid_glass_blocks
    )
    has_webkit_backdrop = any(
        "-webkit-backdrop-filter:" in re.sub(r"\s+", " ", b)
        for b in liquid_glass_blocks
    )
    has_supports_fallback = "@supports not (backdrop-filter:" in css_nocomment

    has_chamfer_clip = bool(
        re.search(r"clip-path\s*:\s*polygon\([^;]*var\(--hv-chamfer-", css_nocomment, re.S)
    )
    has_wing_left = bool(re.search(r"\.hv-wing-left\s*\{[^}]*var\(--hv-tilt-left\)", css_nocomment, re.S))
    has_wing_right = bool(re.search(r"\.hv-wing-right\s*\{[^}]*var\(--hv-tilt-right\)", css_nocomment, re.S))
    has_wing_flatten = bool(
        re.search(r"\.hv-wing-left:hover[^}]*rotateY\(0deg\)", css_nocomment, re.S)
        and re.search(r"\.hv-wing-right:hover[^}]*rotateY\(0deg\)", css_nocomment, re.S)
    )

    row_blur_violations: list[str] = []
    for sel, body in blocks:
        if any(row_cls in sel for row_cls in (".dense-row", ".harness-row", ".fleet-row", ".overview-row", ".knowledge-row")):
            if "backdrop-filter" in body:
                row_blur_violations.append(sel)

    has_focus_visible = ":focus-visible" in css_nocomment
    has_tabular = "font-variant-numeric: tabular-nums" in re.sub(r"\s+", " ", css_nocomment)
    has_viewport_lock = bool(re.search(r"overflow\s*:\s*hidden", css_nocomment))
    has_scroll_panes = bool(re.search(r"overflow-y\s*:\s*auto", css_nocomment))
    has_responsive_1440 = "1440px" in css_nocomment or "1599px" in css_nocomment
    has_responsive_1280 = "1280px" in css_nocomment or "1279px" in css_nocomment
    has_responsive_960 = "960px" in css_nocomment or "959px" in css_nocomment

    css_hygiene_ok = (
        len(raw_hex) == 0
        and len(raw_rgb) == 0
        and has_backdrop
        and has_webkit_backdrop
        and has_supports_fallback
        and has_chamfer_clip
        and has_wing_left
        and has_wing_right
        and has_wing_flatten
        and len(row_blur_violations) == 0
        and has_focus_visible
        and has_tabular
        and has_viewport_lock
        and has_scroll_panes
        and has_responsive_1440
        and has_responsive_1280
        and has_responsive_960
    )
    record(
        "css_token_hygiene_chamfers_wings_and_responsive",
        css_hygiene_ok,
        (
            f"hex={len(raw_hex)}, rgb={len(raw_rgb)}, backdrop={has_backdrop}/{has_webkit_backdrop}, "
            f"supports={has_supports_fallback}, chamfer={has_chamfer_clip}, wings={has_wing_left}/{has_wing_right}/{has_wing_flatten}, "
            f"row_blur={row_blur_violations or 'none'}, focus={has_focus_visible}, tabular={has_tabular}, "
            f"lock={has_viewport_lock}, resp={has_responsive_1440}/{has_responsive_1280}/{has_responsive_960}"
        ),
    )

    # i. All 6 tab panel landmarks + tilted wings + Optics Lab controls
    required_panels_and_ids = {
        "panel-orbital": ["harness-dock", "orbital-ticker", "orbital-controls", "harness-inspector"],
        "panel-pipelines": ["pipeline-left-nav", "pipeline-flow-canvas", "pipeline-svg", "pipeline-task-inspector"],
        "panel-fleet": ["fleet-roster", "fleet-table-wrap", "fleet-inspector"],
        "panel-overview": ["overview-workstreams", "overview-status-queue", "overview-run-stream", "overview-harness-matrix", "overview-schedule"],
        "panel-knowledge": ["knowledge-sidebar", "knowledge-list", "knowledge-graph-canvas", "knowledge-reader"],
        "panel-system": ["system-optics-studio", "system-token-board", "system-security-posture", "system-provenance-register"],
    }
    missing_landmarks: list[str] = []
    for panel_id, child_ids in required_panels_and_ids.items():
        panel_node = by_id.get(panel_id)
        if panel_node is None:
            missing_landmarks.append(f"missing #{panel_id}")
            continue
        for cid in child_ids:
            cnode = by_id.get(cid)
            if cnode is None or panel_node not in cnode.ancestors():
                missing_landmarks.append(f"#{cid} missing inside #{panel_id}")

    wings_left = find_by_class(parser.root, "hv-wing-left")
    wings_right = find_by_class(parser.root, "hv-wing-right")
    wings_ok = len(wings_left) >= 3 and len(wings_right) >= 3

    knowledge_panel = by_id.get("panel-knowledge")
    knowledge_label_ok = (
        knowledge_panel is not None
        and "savant knowledge sector" in knowledge_panel.full_text().lower()
        and "design sample" in knowledge_panel.full_text().lower()
    )

    system_studio = by_id.get("system-optics-studio")
    studio_desc = system_studio.descendants() if system_studio else []
    studio_glass_vals = {n.attrs.get("data-glass-preset") for n in studio_desc if "data-glass-preset" in n.attrs}
    studio_fringe_vals = {n.attrs.get("data-fringe-preset") for n in studio_desc if "data-fringe-preset" in n.attrs}
    studio_tilt_vals = {n.attrs.get("data-tilt-preset") for n in studio_desc if "data-tilt-preset" in n.attrs}
    studio_sky_vals = {n.attrs.get("data-sky-preset") for n in studio_desc if "data-sky-preset" in n.attrs}
    studio_theme_vals = {n.attrs.get("data-theme-choice") for n in studio_desc if "data-theme-choice" in n.attrs}
    studio_switches = {
        sw_id for sw_id in (
            "sys-switch-earth-backdrop",
            "sys-switch-motion",
            "sys-switch-contrast",
            "sys-switch-transparency",
        )
        if sw_id in by_id and system_studio is not None and system_studio in by_id[sw_id].ancestors()
    }

    optics_lab_ok = (
        {"crystal", "frosted", "solid"}.issubset(studio_glass_vals)
        and {"vivid", "subtle", "off"}.issubset(studio_fringe_vals)
        and {"3d", "flat"}.issubset(studio_tilt_vals)
        and {"hubble", "aurora", "void"}.issubset(studio_sky_vals)
        and {"dark", "light"}.issubset(studio_theme_vals)
        and len(studio_switches) == 4
    )

    record(
        "six_tab_landmarks_wings_and_optics_lab",
        len(missing_landmarks) == 0 and wings_ok and knowledge_label_ok and optics_lab_ok,
        (
            f"missing={missing_landmarks or 'none'}, wings={len(wings_left)}L/{len(wings_right)}R, "
            f"knowledge_label={knowledge_label_ok}, optics_lab={optics_lab_ok}"
        ),
    )

    # j. Dialog, scripts & zero Savant backend URLs or external font URLs
    dialog_ok = "command-palette" in by_id and by_id["command-palette"].tag == "dialog"
    required_scripts = ["./js/shell.js", "./js/earth.js", "./js/tabs.js", "./js/pipelines.js"]
    script_srcs = [n.attrs.get("src") for n in parser.root.descendants() if n.tag == "script" and n.attrs.get("src")]
    scripts_ok = all(s in script_srcs for s in required_scripts)

    savant_leaks = re.findall(r"127\.0\.0\.1:8090|/api/savant|mcp__savant", html_raw + "\n" + css_raw)
    ext_fonts = re.findall(r"https?://fonts\.(?:googleapis|gstatic)\.com", html_raw + "\n" + css_raw, re.I)

    record(
        "dialog_scripts_and_zero_savant_urls",
        dialog_ok and scripts_ok and len(savant_leaks) == 0 and len(ext_fonts) == 0,
        f"dialog={dialog_ok}, scripts={scripts_ok}, savant_leaks={savant_leaks or 'none'}, ext_fonts={ext_fonts or 'none'}",
    )

    return results


class GlassShellTests(unittest.TestCase):
    """Unittest suite for Phase h2 Spatial Earth + Holographic Liquid-Glass Shell."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.results = {name: (ok, detail) for name, ok, detail in evaluate_all_checks()}

    def _assert_check(self, name: str) -> None:
        self.assertIn(name, self.results, f"Missing check result for {name}")
        ok, detail = self.results[name]
        self.assertTrue(ok, f"[{name}] {detail}")

    def test_html_root_defaults(self) -> None:
        self._assert_check("html_root_defaults")

    def test_sky_backdrop_and_variants(self) -> None:
        self._assert_check("sky_backdrop_and_variants")

    def test_persistent_earth_backdrop(self) -> None:
        self._assert_check("persistent_earth_backdrop")

    def test_svg_tether_mount(self) -> None:
        self._assert_check("svg_tether_mount")

    def test_prism_dock_single_navigation(self) -> None:
        self._assert_check("prism_dock_single_navigation")

    def test_floating_chamfered_topbar(self) -> None:
        self._assert_check("floating_chamfered_topbar")

    def test_no_fake_os_chrome_or_v6_slop(self) -> None:
        self._assert_check("no_fake_os_chrome_or_v6_slop")

    def test_css_token_hygiene_chamfers_wings_and_responsive(self) -> None:
        self._assert_check("css_token_hygiene_chamfers_wings_and_responsive")

    def test_six_tab_landmarks_wings_and_optics_lab(self) -> None:
        self._assert_check("six_tab_landmarks_wings_and_optics_lab")

    def test_dialog_scripts_and_zero_savant_urls(self) -> None:
        self._assert_check("dialog_scripts_and_zero_savant_urls")


def run_checks() -> int:
    results = evaluate_all_checks()
    for name, ok, detail in results:
        print(f"{'PASS' if ok else 'FAIL'} [{name}] — {detail}")
    passed = sum(1 for _, ok, _ in results if ok)
    failed = len(results) - passed
    print(f"\nSUMMARY: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run_checks())
