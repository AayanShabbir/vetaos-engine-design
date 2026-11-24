#!/usr/bin/env python3
"""VetaOS Engine Glass Shell Verification Suite (Phase p2-glass-shell).

Written red-first before editing index.html or styles/engine.css.
Verifies:
1. Persistent 3D Earth backdrop (#earth-stage + #earth-webgl-canvas + #earth-markers-layer + #earth-fallback)
   sits directly inside #v4-viewport-shell OUTSIDE #panel-orbital, with [data-earth-backdrop="off"] support.
2. Slim 62px glass side rail (#v4-nav-rail) using var(--rail-width) with 6 destination tabs
   (orbital, pipelines, fleet, overview, knowledge, system) and bottom utility controls
   (#rail-btn-command, #btn-glass-mode, #btn-theme-toggle).
3. Compact 44px floating glass topbar (#v4-topbar) using var(--topbar-height), active tab title
   (#v4-active-tab-name), quiet Design Sample pill (#data-provenance-pill), 5-metric summary strip
   (#topbar-metrics with 5 .topbar-metric items), and Inspector toggle (#btn-topbar-inspector).
4. Zero fake macOS chrome (apple-menu, traffic-light, window-controls) and zero duplicate bottom docks.
5. Strict CSS hygiene in styles/engine.css: zero raw hex or rgb/rgba literals outside comments,
   backdrop-filter: var(--glass-filter-liquid) + -webkit-backdrop-filter + @supports fallback,
   zero backdrop-filter on dense list/table rows, :focus-visible, tabular-nums, flush-left layout,
   viewport lock (overflow: hidden) with internal scroll panes, and 1440x900 / 1920x1080 responsiveness.
6. Complete 6-tab HTML structure, <dialog id="command-palette">, preserved module script tags,
   and zero Savant backend URLs.
"""
from __future__ import annotations

import pathlib
import re
import sys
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


def run_checks() -> int:
    results: list[tuple[str, bool, str]] = []

    def record(name: str, ok: bool, detail: str) -> None:
        results.append((name, ok, detail))
        print(f"{'PASS' if ok else 'FAIL'} [{name}] — {detail}")

    html_raw = INDEX_HTML.read_text(encoding="utf-8") if INDEX_HTML.exists() else ""
    css_raw = ENGINE_CSS.read_text(encoding="utf-8") if ENGINE_CSS.exists() else ""
    css_nocomment = strip_css_comments(css_raw)

    parser = TreeBuilder()
    parser.feed(html_raw)
    by_id = parser.by_id

    # 1. Root defaults (data-theme="dark", data-glass="liquid")
    html_nodes = [n for n in parser.root.children if n.tag == "html"]
    html_el = html_nodes[0] if html_nodes else None
    root_ok = (
        html_el is not None
        and html_el.attrs.get("data-theme") == "dark"
        and html_el.attrs.get("data-glass") == "liquid"
    )
    record(
        "html_root_defaults",
        root_ok,
        f"data-theme={html_el.attrs.get('data-theme') if html_el else None}, data-glass={html_el.attrs.get('data-glass') if html_el else None}",
    )

    # 2. Persistent 3D Earth backdrop outside #panel-orbital
    shell = by_id.get("v4-viewport-shell")
    earth_stage = by_id.get("earth-stage")
    orbital_panel = by_id.get("panel-orbital")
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

    # 3. Slim 62px glass side rail (#v4-nav-rail) with 6 tabs + bottom utility controls
    rail = by_id.get("v4-nav-rail")
    expected_tabs = ["orbital", "pipelines", "fleet", "overview", "knowledge", "system"]
    rail_tabs = [n for n in (rail.descendants() if rail else []) if "data-v4-tab" in n.attrs]
    found_tabs = [n.attrs.get("data-v4-tab") for n in rail_tabs]
    rail_utils_ok = all(
        uid in by_id and rail is not None and rail in by_id[uid].ancestors()
        for uid in ("rail-btn-command", "btn-glass-mode", "btn-theme-toggle")
    )
    rail_css_ok = bool(re.search(r"(?:#v4-nav-rail|\.v4-nav-rail)\s*\{[^}]*width\s*:\s*var\(--rail-width\)", css_nocomment, re.S))
    rail_glass_ok = rail is not None and "v4-liquid-glass" in rail.classes
    record(
        "slim_glass_rail",
        rail_glass_ok and found_tabs == expected_tabs and rail_utils_ok and rail_css_ok,
        f"tabs={found_tabs}, utils={rail_utils_ok}, width_var={rail_css_ok}, glass={rail_glass_ok}",
    )

    # 4. Compact 44px floating glass topbar (#v4-topbar) with 5-metric strip & Inspector toggle
    topbar = by_id.get("v4-topbar")
    tab_title = by_id.get("v4-active-tab-name")
    prov_pill = by_id.get("data-provenance-pill")
    metrics_strip = by_id.get("topbar-metrics")
    metric_items = find_by_class(metrics_strip, "topbar-metric") if metrics_strip else []
    insp_toggle = by_id.get("btn-topbar-inspector")
    topbar_ancestors_ok = all(
        el is not None and topbar is not None and topbar in el.ancestors()
        for el in (tab_title, prov_pill, metrics_strip, insp_toggle)
    )
    prov_sample_ok = prov_pill is not None and "design sample" in prov_pill.full_text().lower()
    topbar_css_ok = bool(
        re.search(r"(?:#v4-topbar|\.v4-topbar)\s*\{[^}]*(?:min-)?height\s*:\s*var\(--topbar-height\)", css_nocomment, re.S)
    )
    tabular_css_ok = bool(
        re.search(r"\.topbar-metric[^{]*\{[^}]*font-variant-numeric\s*:\s*tabular-nums", css_nocomment, re.S)
    )
    record(
        "floating_glass_topbar",
        topbar is not None
        and "v4-liquid-glass" in topbar.classes
        and topbar_ancestors_ok
        and prov_sample_ok
        and len(metric_items) == 5
        and topbar_css_ok
        and tabular_css_ok,
        f"ancestors={topbar_ancestors_ok}, sample_pill={prov_sample_ok}, metrics={len(metric_items)}, height_var={topbar_css_ok}, tabular={tabular_css_ok}",
    )

    # 5. Zero fake macOS chrome and zero duplicate bottom docks
    banned_chrome_hits = re.findall(r"apple-menu|traffic-light|window-controls|bottom-dock|os-dock", html_raw + "\n" + css_nocomment, re.I)
    all_tab_triggers = [n for n in parser.root.descendants() if "data-v4-tab" in n.attrs]
    record(
        "no_fake_os_chrome_single_nav",
        len(banned_chrome_hits) == 0 and len(all_tab_triggers) == 6,
        f"banned_hits={banned_chrome_hits or 'none'}, total_nav_triggers={len(all_tab_triggers)}",
    )

    # 6. CSS hygiene: zero raw hex or rgb/rgba literals, real glass filters + fallback, zero row blur
    raw_hex = re.findall(r"#[0-9a-fA-F]{3,8}\b", css_nocomment)
    # Exclude url(#id) SVG fragment refs if any match hex (note: #v4-lg-refract has 'v', not pure hex)
    raw_rgb = re.findall(r"\brgba?\s*\(", css_nocomment, re.I)

    blocks = extract_css_blocks(css_raw)
    liquid_glass_blocks = [body for sel, body in blocks if ".v4-liquid-glass" in sel and "::" not in sel and "is-refracting" not in sel]
    has_backdrop = any("backdrop-filter: var(--glass-filter-liquid)" in re.sub(r"\s+", " ", b) for b in liquid_glass_blocks)
    has_webkit_backdrop = any("-webkit-backdrop-filter: var(--glass-filter-liquid)" in re.sub(r"\s+", " ", b) for b in liquid_glass_blocks)
    has_supports_fallback = "@supports not (backdrop-filter: blur(1px))" in css_nocomment or "@supports not (backdrop-filter:" in css_nocomment

    row_blur_violations: list[str] = []
    for sel, body in blocks:
        if any(row_cls in sel for row_cls in (".dense-row", ".harness-row", ".fleet-row", ".overview-row", ".knowledge-row")):
            if "backdrop-filter" in body:
                row_blur_violations.append(sel)

    has_focus_visible = ":focus-visible" in css_nocomment
    has_tabular = "font-variant-numeric: tabular-nums" in re.sub(r"\s+", " ", css_nocomment)
    has_viewport_lock = bool(re.search(r"overflow\s*:\s*hidden", css_nocomment))
    has_scroll_panes = bool(re.search(r"overflow-y\s*:\s*auto", css_nocomment))
    has_responsive = "1599px" in css_nocomment or "1440px" in css_nocomment or "1279px" in css_nocomment

    css_hygiene_ok = (
        len(raw_hex) == 0
        and len(raw_rgb) == 0
        and has_backdrop
        and has_webkit_backdrop
        and has_supports_fallback
        and len(row_blur_violations) == 0
        and has_focus_visible
        and has_tabular
        and has_viewport_lock
        and has_scroll_panes
        and has_responsive
    )
    record(
        "css_token_hygiene_and_glass_physics",
        css_hygiene_ok,
        f"hex={len(raw_hex)}, rgb={len(raw_rgb)}, backdrop={has_backdrop}/{has_webkit_backdrop}, supports={has_supports_fallback}, row_blur={row_blur_violations or 'none'}, focus={has_focus_visible}, tabular={has_tabular}, lock={has_viewport_lock}",
    )

    # 7. All 6 Tab Panel Landmarks & High-Density Containers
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

    knowledge_panel = by_id.get("panel-knowledge")
    knowledge_label_ok = knowledge_panel is not None and "savant knowledge sector" in knowledge_panel.full_text().lower() and "design sample" in knowledge_panel.full_text().lower()

    system_studio = by_id.get("system-optics-studio")
    studio_txt = system_studio.full_text().lower() if system_studio else ""
    studio_controls_ok = all(w in studio_txt for w in ("clear", "liquid", "tinted", "dark", "light", "motion"))

    record(
        "six_tab_high_density_landmarks",
        len(missing_landmarks) == 0 and knowledge_label_ok and studio_controls_ok,
        f"missing={missing_landmarks or 'none'}, knowledge_label={knowledge_label_ok}, studio_controls={studio_controls_ok}",
    )

    # 8. Dialog, scripts & zero Savant backend URLs
    dialog_ok = "command-palette" in by_id and by_id["command-palette"].tag == "dialog"
    required_scripts = ["./js/v3-shell.js", "./js/v3-earth.js", "./js/v4-tabs.js", "./js/v4-pipelines.js"]
    script_srcs = [n.attrs.get("src") for n in parser.root.descendants() if n.tag == "script" and n.attrs.get("src")]
    scripts_ok = all(s in script_srcs for s in required_scripts)

    savant_url_pattern = r"127\.0\.0\.1:8090|/api/savant|mcp__savant"
    savant_leaks = re.findall(savant_url_pattern, html_raw + "\n" + css_raw)
    ext_fonts = re.findall(r"https?://fonts\.(?:googleapis|gstatic)\.com", html_raw + "\n" + css_raw, re.I)

    record(
        "dialog_scripts_and_zero_savant_urls",
        dialog_ok and scripts_ok and len(savant_leaks) == 0 and len(ext_fonts) == 0,
        f"dialog={dialog_ok}, scripts={scripts_ok}, savant_leaks={savant_leaks or 'none'}, ext_fonts={ext_fonts or 'none'}",
    )

    passed = sum(1 for _, ok, _ in results if ok)
    failed = len(results) - passed
    print(f"\nSUMMARY: {passed} passed, {failed} failed")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run_checks())
