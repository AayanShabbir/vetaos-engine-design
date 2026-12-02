#!/usr/bin/env python3
"""Gallery and token-sync checks for the R6 React design system."""
from __future__ import annotations

import json
import pathlib
import re
import unittest

REPO = pathlib.Path(__file__).resolve().parent.parent
LEGACY_GALLERY = REPO / "gallery.html"
WEB_INDEX = REPO / "web" / "index.html"
APP_TSX = REPO / "web" / "src" / "App.tsx"
GALLERY_PAGE = REPO / "web" / "src" / "gallery" / "GalleryPage.tsx"
GALLERY_CSS = REPO / "web" / "src" / "gallery" / "Gallery.module.css"
GALLERY_TEST = REPO / "web" / "src" / "gallery" / "GalleryPage.test.tsx"
TOKENS_JSON = REPO / "tokens.json"
TOKENS_CSS = REPO / "styles" / "tokens.css"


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
        cls.css_vars = css_root_vars(TOKENS_CSS.read_text(encoding="utf-8"))
        cls.json_vars = json_css_vars(json.loads(TOKENS_JSON.read_text(encoding="utf-8")))

    def test_legacy_gallery_pruned_and_react_route_registered(self) -> None:
        self.assertFalse(LEGACY_GALLERY.exists(), "Legacy gallery.html must be pruned at R6")
        app_text = APP_TSX.read_text(encoding="utf-8")
        self.assertIn('path="/gallery"', app_text)
        self.assertIn("GalleryPage", app_text)

    def test_gallery_sources_and_fonts_linked(self) -> None:
        index_text = WEB_INDEX.read_text(encoding="utf-8")
        self.assertIn('href="/assets/fonts/fonts.css"', index_text)
        self.assertTrue(GALLERY_PAGE.exists())
        self.assertTrue(GALLERY_CSS.exists())
        self.assertIn("./Gallery.module.css", GALLERY_PAGE.read_text(encoding="utf-8"))

    def test_gallery_frontend_test_counterpart_exists(self) -> None:
        # Rendered section/ID/orb assertions live in web/src/gallery/GalleryPage.test.tsx
        self.assertTrue(GALLERY_TEST.exists())
        test_text = GALLERY_TEST.read_text(encoding="utf-8")
        self.assertIn("GalleryPage", test_text)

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
