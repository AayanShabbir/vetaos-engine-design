#!/usr/bin/env python3
"""Gallery and token-sync checks for the Pencil-canon design system."""
from __future__ import annotations

import json
import pathlib
import re
import unittest

REPO = pathlib.Path(__file__).resolve().parent.parent
GALLERY = REPO / "gallery.html"
TOKENS_JSON = REPO / "tokens.json"
TOKENS_CSS = REPO / "styles" / "tokens.css"

SECTIONS = [
    "button",
    "menubar",
    "dock",
    "spotlight",
    "glass-window",
    "card",
    "list-row",
    "status-chip",
    "selection",
    "metric-tile",
    "task-card",
    "athena-drawer",
    "chat-bar",
    "thinking-orb",
]

STYLESHEETS = [
    "assets/fonts/fonts.css",
    "styles/tokens.css",
    "styles/components.css",
]


def css_root_vars(css: str) -> dict[str, str]:
    """Values declared in the first :root block, which is the base theme."""
    head = css.split("}", 1)[0]
    return {
        m.group(1): re.sub(r"\s+", " ", m.group(2).strip())
        for m in re.finditer(r"(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);", head)
    }


def json_css_vars(data: dict) -> dict[str, str]:
    out: dict[str, str] = {}

    def walk(node: object) -> None:
        if not isinstance(node, dict):
            return
        ext = node.get("$extensions", {})
        veta = ext.get("vetaos", {}) if isinstance(ext, dict) else {}
        if "$value" in node and isinstance(veta, dict) and "cssVar" in veta:
            out[veta["cssVar"]] = re.sub(r"\s+", " ", str(node["$value"]).strip())
            return
        for key, value in node.items():
            if key in ("modes", "$extensions", "meta", "statusContract", "holographicStatusContract"):
                continue
            if isinstance(value, dict):
                walk(value)

    walk(data)
    return out


class GalleryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.html = GALLERY.read_text(encoding="utf-8") if GALLERY.exists() else ""
        cls.css_vars = css_root_vars(TOKENS_CSS.read_text(encoding="utf-8"))
        cls.json_vars = json_css_vars(json.loads(TOKENS_JSON.read_text(encoding="utf-8")))

    def test_gallery_exists(self) -> None:
        self.assertTrue(GALLERY.exists() and GALLERY.stat().st_size > 1000)

    def test_gallery_loads_three_stylesheets(self) -> None:
        for href in STYLESHEETS:
            with self.subTest(href=href):
                self.assertIn(f'href="{href}"', self.html)

    def test_gallery_has_every_component_section(self) -> None:
        for section in SECTIONS:
            with self.subTest(section=section):
                self.assertIn(f'id="{section}"', self.html)

    def test_tokens_json_matches_tokens_css(self) -> None:
        only_in_json = sorted(
            name for name in set(self.json_vars) - set(self.css_vars)
            if not self.json_vars[name].startswith("var(")
        )
        common = set(self.json_vars) & set(self.css_vars)
        drifted = sorted(
            name for name in common
            if "{" not in self.json_vars[name] and "var(" not in self.json_vars[name]
            and self.json_vars[name] != self.css_vars[name]
        )
        self.assertEqual(only_in_json, [], f"in tokens.json but not tokens.css: {only_in_json[:6]}")
        self.assertEqual(drifted, [], f"value drift: {drifted[:6]}")


if __name__ == "__main__":
    unittest.main()
