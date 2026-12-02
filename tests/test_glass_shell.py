#!/usr/bin/env python3
"""R6 React shell & Python bridge separation verification suite."""
from __future__ import annotations

import pathlib
import re
import unittest

REPO = pathlib.Path(__file__).resolve().parent.parent
WEB_INDEX = REPO / "web" / "index.html"
WEB_MAIN = REPO / "web" / "src" / "main.tsx"
EARTH_STAGE = REPO / "web" / "src" / "shell" / "EarthStage.tsx"
ROOT_EARTH_JS = REPO / "js" / "earth.js"
PUBLIC_EARTH_JS = REPO / "web" / "public" / "js" / "earth.js"

DELETED_LEGACY_REFS = (
    "js/assistant.js",
    "js/batch.js",
    "js/charts.js",
    "js/domains.js",
    "js/nav.js",
    "js/orb.js",
    "js/pipelines.js",
    "js/settings.js",
    "js/tabs.js",
    "js/wallpaper.js",
    "styles/apple.css",
    "styles/components.css",
    "styles/hud.css",
    "styles/layout.css",
    "styles/shell.css",
    "styles/shell-v2.css",
    "styles/r18-engine-pipelines.css",
)


class GlassShellTests(unittest.TestCase):
    """Verifies the R6 React shell entry, local vendor links, and Earth bridge parity."""

    def test_web_index_mounts_root_and_uses_local_assets_only(self) -> None:
        html = WEB_INDEX.read_text(encoding="utf-8")
        self.assertIn('<div id="root"></div>', html)
        self.assertIn('src="/src/main.tsx"', html)
        for href in (
            "/assets/fonts/fonts.css",
            "/vendor/uplot/uPlot.min.css",
            "/vendor/gridstack/gridstack.min.css",
        ):
            with self.subTest(href=href):
                self.assertIn(f'href="{href}"', html)
        for legacy in DELETED_LEGACY_REFS:
            with self.subTest(legacy=legacy):
                self.assertNotIn(legacy, html)

    def test_web_main_starts_react_app(self) -> None:
        main_src = WEB_MAIN.read_text(encoding="utf-8")
        self.assertIn("createRoot", main_src)
        self.assertIn("<App />", main_src)

    def test_earth_stage_loads_public_earth_js_and_matches_root_earth_js(self) -> None:
        stage_src = EARTH_STAGE.read_text(encoding="utf-8")
        self.assertRegex(stage_src, r"/js/earth\.js")
        self.assertRegex(stage_src, r"import\s*\(")
        self.assertTrue(ROOT_EARTH_JS.exists())
        self.assertTrue(PUBLIC_EARTH_JS.exists())
        self.assertEqual(
            ROOT_EARTH_JS.read_bytes(),
            PUBLIC_EARTH_JS.read_bytes(),
            "web/public/js/earth.js must remain byte-identical to js/earth.js",
        )

    def test_web_index_has_no_external_urls(self) -> None:
        html = WEB_INDEX.read_text(encoding="utf-8")
        urls = re.findall(r"https?://[^\s'\"<>]+", html, flags=re.I)
        self.assertEqual(urls, [])


if __name__ == "__main__":
    unittest.main()
