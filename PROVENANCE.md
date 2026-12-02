# VetaOS Engine — Asset, Data & Geographic Provenance

Legacy root app removed 2026-12-02 (see PR). Asset paths below now live under `web/public/`.

Recorded during Phase 0 preflight on branch `v3-orbital-earth` (base commit `1c1de40`).

## 1. Preserved Untouched Baselines (Read-Only)
- Pencil source: `Vetaos.pen` (read-only design DNA)
  - SHA-256: `3f28fee12eabdd67334378d4e56a62bc762787d70f136b638472d0a43dd53636`
- Sibling facade baseline: `../vetaos-facade/` (all 9 files hashed in Phase 0, preserved untouched).
- Pre-consolidation V2 tag: `v2-baseline` (`1c1de40`).

## 2. Earth Textures (`web/public/assets/earth/`)
- **Byte match, not chain of custody:** on 2026-11-24 all five files below matched the SHA-256 of the same-named files at `https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/`. This is a moving upstream branch; the recorded hashes identify the bytes checked. An identical upstream copy does not prove which copy was actually downloaded.
- The local repository-license copy is `web/public/assets/earth/LICENSE-threejs.txt` (SHA-256 `8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc`). It does not establish asset-specific image rights. The original imagery, any NASA relationship, derivatives, credits, and permissions for these five files remain unverified; do not infer public-domain or MIT coverage from a repository-level license.
- Verified local files:
  - `earth_atmos_2048.jpg` — 2048×1024 JPEG, 512,606 bytes, `sha256:2faa400d1eade3bc`
  - `earth_specular_2048.jpg` — 2048×1024 JPEG, 223,421 bytes, `sha256:2df48906732d7a45`
  - `earth_normal_2048.jpg` — 2048×1024 JPEG, 336,774 bytes, `sha256:3fc43e9639c34e82`
  - `earth_clouds_1024.png` — 1024×512 PNG, 226,113 bytes, `sha256:5f9612e4f4040975`
  - `earth_lights_2048.png` — 2048×1024 PNG, 410,160 bytes, `sha256:0564fa57f5fade2f`

## 3. Self-Hosted Fonts (`web/public/assets/fonts/`)
- `web/public/assets/fonts/fonts.css` labels nine local WOFF2 files as Sora, IBM Plex Sans and IBM Plex Mono; that declaration is not proof of their origin or terms. The stylesheet calls them Latin subsets.
- Google Fonts publishes OFL 1.1 records for [Sora](https://raw.githubusercontent.com/google/fonts/main/ofl/sora/OFL.txt), [IBM Plex Sans](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsans/OFL.txt), and [IBM Plex Mono](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexmono/OFL.txt). Those records establish terms for the respective upstream font software, not by themselves for the local binaries. Google Fonts CSS retrieved on 2026-11-24 and its current WOFF2 URLs did not yield SHA-256 matches to any local font. Earlier versions or another source remain possible; actual origin and an applicable license for each local binary remain **unverified**. No font-license copies have been added on the assumption of identity.
- Local SHA-256 values: Mono 400 `52de70091213c9eab340e2a7ac59e7b6b2b94e089bf69ef38479b22cfde4274c`, 500 `f17f51948d10b67d907393ccbac551912f2c2bd2c5af19be3aabe2f456f8fe54`, 600 `5b7716398b823c97f0553b4d0d45bdba9b8a6efe73c429d3fc1cbceadd64adb0`; Sans 400/500/600 all `056e4e2459f57a0033c8c9c844ff19d6e42ac8602027803d4345823bcc939818`; Sora 500/600/700 all `3902474d3ece89c8580d5ef3325cf58753e6e45a86f9957b4dacc4fce2e7fde1`. Duplicate hashes alone do not establish whether these are variable fonts. WOFF2 metadata inspection was blocked by missing Brotli support.
- Next: recover original download URLs or exact upstream bytes and their associated license, then add the verified license notices. Until then font redistribution rights are unresolved.

## 4. Harness Sprites & Emblems (`web/public/assets/sprites/`)
- **Thinking Orbs State Sprites (`web/public/assets/sprites/orbs/`)**:
  - Copied from Pencil `research-assets/thinking-orbs/sprites/` (`@libraries-dev/thinking-orbs` v0.3.2).
  - License: MIT License (`web/public/assets/sprites/orbs/LICENSE-thinking-orbs.txt`, Copyright 2026 Jakub Antalik).
  - Files: `dark-working-64.png`, `dark-composing-64.png`, `dark-connecting-64.png`, `dark-listening-64.png`, `dark-searching-64.png`, `dark-shaping-64.png`, `dark-solving-64.png`, `dark-weaving-64.png`, `dark-breathing-64.png`.
- **Brand Monogram SVGs (`web/public/assets/sprites/brands/`)**:
  - Copied from Pencil `research-assets/brand-icons/` (Simple Icons).
  - License: CC0 1.0 Universal (`web/public/assets/sprites/brands/LICENSE-simple-icons-CC0.md`; third-party trademarks remain property of their respective owners).
  - Files: `anthropic.svg`, `googlegemini.svg`, `perplexity.svg`, `x.svg`.
- **Living Companion & Harness Mascot Sprites (`web/public/assets/sprites/mascots/`)**:
  - Copied from Pencil `research-assets/clawd/` and `research-assets/sprites/` for local prototype preview per owner request.
  - License notice preserved at `web/public/assets/sprites/mascots/LICENSE-clawd.txt`; third-party character/trademark clearance remains required before external/product distribution.
  - Files: `clawd-idle.png`, `clawd-thinking.png`, `clawd-typing.png`, `clawd-error.png`, `grokbot-blob-orange.svg`, `grokbot-icon.svg`, `claude.svg`, `deepseek.svg`, `cursor.svg`, `lh-codex.svg`, `openai.svg`, `opencode.svg`.

- **Rights boundary:** the cited local CC0 text does not establish that the four local SVG bytes match any specific Simple Icons release, and is not permission to use a third party's trademarks or imply endorsement. Origin, any modifications, and trademark clearance for the intended product use remain unverified. Obtain source/version evidence and owner authorization or other appropriate clearance before relying on the marks.

### 4a. GLB models (`web/public/assets/models/`)

`claude.glb`, `codex.glb`, `deepseek.glb`, `engine-core.glb`, `gemini.glb`, `grokbot.glb`, `opencode.glb`, `perplexity.glb`, and `xai.glb` occur in Git commit `1c1de40` (whose message mentions Blender). Parsing each GLB's JSON asset header reports `Khronos glTF Blender I/O v5.2.41`, version `2.0`; no top-level `extras` or `images` were present. An exporter identifier and repository presence do not establish authorship, source materials, originality, license, or logo/character permissions. Those remain **unknown** for all nine models. Recover project source, authorship and rights evidence for each model, including rights to any represented brands, before distribution.

## 5. Geographic Anchors (Illustrative, Not Facility Coordinates)

The numeric values in code are visual city anchors, not independently sourced office, facility, or inference coordinates. The San Francisco anchors were chosen separately for display, not geocoded from verified addresses. Pins use these anchors in both globe and fallback; labels may be displaced for legibility. No accuracy radius is established. Company-city associations below are historical references from the previous provenance record, not newly verified sources; active execution location is unknown.

| Harness | Illustrative city | Previously cited association, not verified here |
|---|---|---|
| Claude | San Francisco | https://en.wikipedia.org/wiki/Anthropic |
| Codex | San Francisco | https://en.wikipedia.org/wiki/OpenAI |
| Perplexity | San Francisco | https://en.wikipedia.org/wiki/Perplexity_AI |
| Gemini | London | https://en.wikipedia.org/wiki/Google_DeepMind |
| xAI | Memphis | https://en.wikipedia.org/wiki/XAI_(company) |
| DeepSeek | Hangzhou | https://en.wikipedia.org/wiki/DeepSeek |
| OpenCode | Unmapped | Execution location unknown |
| GrokBot | Unmapped | Private location withheld |

Texture licensing note: the three.js MIT license in section 2 does not by itself establish rights in underlying NASA imagery or all redistributed texture assets; asset-specific provenance and reuse rights remain unverified.

## 6. Savant API Truth Audit (Observed 2026-11-24)
- `GET http://127.0.0.1:8090/api/workspaces` -> HTTP 200: 28 workspaces (9 `open`, 19 `closed`). `status: "open"` is workspace metadata only, NOT live execution proof.
- `GET http://127.0.0.1:8090/api/tasks` -> HTTP 200: 366 tasks across workspaces (`done: 248, todo: 86, completed: 16, blocked: 13, in-progress: 2, ready: 1`), including real `depends_on` DAG links (e.g., `AGY Bridge Refactor Completion`: 45 tasks / 14 `depends_on` edges; `Veta OS`: 17 tasks / 4 `depends_on` edges).
- `GET http://127.0.0.1:8090/api/sessions` -> HTTP 200: `{"sessions": [], "total": 0}`.
- `GET /api/pipelines`, `/api/agents`, `/api/harnesses` -> HTTP 404.
- Conclusion: Savant provides real **workspace metadata** and **task dependency graphs**, NOT live harness assignments, live token burn, or live execution heartbeats. All missing telemetry fields MUST be labeled `Unavailable` / `Metadata only`, and any illustrative fixture MUST be labeled `SIMULATED DEMO`.

## 8. Geist + Geist Mono (added 2026-11-27, Pencil canon v6)

- **Source:** npm package `geist` version `1.9.2` (`geist-sans/Geist-{Regular,Medium,SemiBold}.woff2` and `geist-mono/GeistMono-{Regular,Medium}.woff2`).
- **License:** SIL Open Font License 1.1, Copyright (c) 2023 Vercel, in collaboration with basement.studio. Full text copied to `web/public/assets/fonts/LICENSE-geist.txt`.
- **Subset:** each file was reduced to Latin, figures, arrows, box drawing and the glyphs the UI uses, with every layout feature kept:

```
env -u PYTHONPATH uv run -q --with fonttools --with brotli pyftsubset IN \
  --output-file=OUT --flavor=woff2 --layout-features='*' \
  --unicodes='U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2190-21FF,U+2212,U+2215,U+2318,U+2325,U+2303,U+21E7,U+2500-257F,U+25A0-25FF,U+2713,U+2715'
```

- **Shipped files:** `geist-400.woff2`, `geist-500.woff2`, `geist-600.woff2`, `geist-mono-400.woff2`, `geist-mono-500.woff2`, declared in `web/public/assets/fonts/fonts.css` as `Geist` and `Geist Mono` with `font-display: swap`.
- **Removed:** the earlier `sora-*.woff2` and `ibm-plex-*.woff2` files. Their origin was never verified (see section 3, kept as history), and `Vetaos.pen` names Geist as the only face.

## 7. Runtime Route & Review Audit (Observed 2026-11-24)
- Live `delegate_task` uses `delegation.backend = profile_routes` with enum `academic | architect | designer | engineer | researcher | verifier` and NO per-task `model`/`provider` override parameter.
- Configured profile primaries (allowlisted non-secret inspection):
  - `designer`, `engineer`, `researcher`, `academic`, `default`: `agy-direct` / `gemini-4-hydrogen-high`
  - `architect`: `openai-codex` / `gpt-6.2-sol`
  - `verifier`: `anthropic` / `claude-haiku-5-5`
- **Terra independent review status**: **BLOCKED**. No installed profile resolves to Terra (`gpt-6.1-terra`) as primary, and modifying other Hermes profiles is prohibited. Safe independent build and Root/rig-browser verification proceed; final Terra independent-review gate remains explicitly open and blocked.
- **Browser/WebGL capture route**: Omarchy rig (`thedon`) via Chromium 154 + `playwright-core` (compliant with `rule.browser_automation_lightpanda`; zero Chromium execution on Mac).
