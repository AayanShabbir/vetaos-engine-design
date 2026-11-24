# VetaOS Engine V3 — Asset, Data & Geographic Provenance

Recorded during Phase 0 preflight on branch `v3-orbital-earth` (base commit `1c1de40`).

## 1. Preserved Untouched Baselines (Read-Only)
- `/Users/aayan/.pencil/documents/aa96e498-10c1-401b-81e5-26938af87411/Vetaos.pen`
  - SHA-256: `3f28fee12eabdd67334378d4e56a62bc762787d70f136b638472d0a43dd53636`
- `/Users/aayan/code/vetaos-facade/` (all 9 files hashed in Phase 0, preserved untouched).
- `main` branch at `1c1de40` (rejected V2 baseline preserved untouched on `main`).

## 2. Earth Textures (`assets/earth/`)
- Source: `mrdoob/three.js` (`examples/textures/planets/`), based on NASA Visible Earth imagery.
- License: MIT License (`assets/earth/LICENSE-threejs.txt`, SHA-256 prefix `8b378ebe60e2fe50`).
- Verified local files:
  - `earth_atmos_2048.jpg` — 2048×1024 JPEG, 512,606 bytes, `sha256:2faa400d1eade3bc`
  - `earth_specular_2048.jpg` — 2048×1024 JPEG, 223,421 bytes, `sha256:2df48906732d7a45`
  - `earth_normal_2048.jpg` — 2048×1024 JPEG, 336,774 bytes, `sha256:3fc43e9639c34e82`
  - `earth_clouds_1024.png` — 1024×512 PNG, 226,113 bytes, `sha256:5f9612e4f4040975`
  - `earth_lights_2048.png` — 2048×1024 PNG, 410,160 bytes, `sha256:0564fa57f5fade2f`

## 3. Self-Hosted Fonts (`assets/fonts/`)
- Source: Google Fonts (`Sora`, `IBM Plex Sans`, `IBM Plex Mono`, latin `.woff2` subsets).
- License: SIL Open Font License 1.1 (OFL-1.1).
- Local stylesheet: `assets/fonts/fonts.css` (9 `@font-face` declarations).

## 4. Harness Sprites & Emblems (`assets/sprites/`)
- **Thinking Orbs State Sprites (`assets/sprites/orbs/`)**:
  - Copied from Pencil `research-assets/thinking-orbs/sprites/` (`@libraries-dev/thinking-orbs` v0.3.2).
  - License: MIT License (`assets/sprites/orbs/LICENSE-thinking-orbs.txt`, Copyright 2026 Jakub Antalik).
  - Files: `dark-working-64.png`, `dark-composing-64.png`, `dark-connecting-64.png`, `dark-listening-64.png`, `dark-searching-64.png`, `dark-shaping-64.png`, `dark-solving-64.png`, `dark-weaving-64.png`, `dark-breathing-64.png`.
- **Brand Monogram SVGs (`assets/sprites/brands/`)**:
  - Copied from Pencil `research-assets/brand-icons/` (Simple Icons).
  - License: CC0 1.0 Universal (`assets/sprites/brands/LICENSE-simple-icons-CC0.md`; third-party trademarks remain property of their respective owners).
  - Files: `anthropic.svg`, `googlegemini.svg`, `perplexity.svg`, `x.svg`.
- **Withheld Assets (NOT Copied)**:
  - `research-assets/clawd/` animated GIFs were **withheld** because `Vetaos.pen` frame `SeOu2` notes: *"Anthropic trademark and character rights are separate and unverified... Not yet integrated or cleared for product use."* Per plan safeguards, uncleared third-party character sprites are not copied.

## 5. Geographic Anchors (Publicly Attributable — Never Fabricated Inference Coordinates)
Each harness explicitly discloses `locationType`, `precision`, and `source`:

| Harness | Display Location | Coordinates | Location Type | Precision | Source / Note |
|---|---|---|---|---|---|
| Claude | San Francisco, CA | 37.7749° N, 122.4194° W | Public corporate HQ (inference region unverified) | City-level HQ | Anthropic public HQ (`en.wikipedia.org/wiki/Anthropic`) |
| Codex | San Francisco, CA | 37.7640° N, 122.4110° W | Public corporate HQ (compute region unverified) | City-level HQ | OpenAI public HQ (`en.wikipedia.org/wiki/OpenAI`); slightly offset in SF cluster for visual clarity |
| Gemini | London, UK | 51.5349° N, 0.1257° W | Public research HQ (inference region unverified) | City-level HQ | Google DeepMind HQ in London (`en.wikipedia.org/wiki/Google_DeepMind`) |
| xAI | Memphis, TN | 35.1495° N, 90.0490° W | Publicly announced data center (Colossus); active inference routing unverified | City-level facility | Public Colossus cluster (`en.wikipedia.org/wiki/XAI_(company)`) |
| Perplexity | San Francisco, CA | 37.7910° N, 122.4020° W | Public corporate HQ (inference region unverified) | City-level HQ | Perplexity AI HQ (`en.wikipedia.org/wiki/Perplexity_AI`); SF cluster offset |
| DeepSeek | Hangzhou, China | 30.2741° N, 120.1551° E | Public corporate HQ (inference region unverified) | City-level HQ | Hangzhou DeepSeek AI Research Co. (`en.wikipedia.org/wiki/DeepSeek`) |
| OpenCode | Local runtime (unmapped) | None (`null`) | Local open-source agent; execution depends on host & user-selected provider | Unknown / Local | `github.com/anomalyco/opencode`, `opencode.ai` |
| GrokBot | Local host (private) | None (`null`) | Private local host; coordinates intentionally withheld | Private / Unmapped | Private rig/local location withheld per plan safeguard |

## 6. Savant API Truth Audit (Observed 2026-11-24)
- `GET http://127.0.0.1:8090/api/workspaces` -> HTTP 200: 28 workspaces (9 `open`, 19 `closed`). `status: "open"` is workspace metadata only, NOT live execution proof.
- `GET http://127.0.0.1:8090/api/tasks` -> HTTP 200: 366 tasks across workspaces (`done: 248, todo: 86, completed: 16, blocked: 13, in-progress: 2, ready: 1`), including real `depends_on` DAG links (e.g., `AGY Bridge Refactor Completion`: 45 tasks / 14 `depends_on` edges; `Veta OS`: 17 tasks / 4 `depends_on` edges).
- `GET http://127.0.0.1:8090/api/sessions` -> HTTP 200: `{"sessions": [], "total": 0}`.
- `GET /api/pipelines`, `/api/agents`, `/api/harnesses` -> HTTP 404.
- Conclusion: Savant provides real **workspace metadata** and **task dependency graphs**, NOT live harness assignments, live token burn, or live execution heartbeats. All missing telemetry fields MUST be labeled `Unavailable` / `Metadata only`, and any illustrative fixture MUST be labeled `SIMULATED DEMO`.

## 7. Runtime Route & Review Audit (Observed 2026-11-24)
- Live `delegate_task` uses `delegation.backend = profile_routes` with enum `academic | architect | designer | engineer | researcher | verifier` and NO per-task `model`/`provider` override parameter.
- Configured profile primaries (allowlisted non-secret inspection):
  - `designer`, `engineer`, `researcher`, `academic`, `default`: `agy-direct` / `gemini-4-hydrogen-high`
  - `architect`: `openai-codex` / `gpt-6.2-sol`
  - `verifier`: `anthropic` / `claude-haiku-5-5`
- **Terra independent review status**: **BLOCKED**. No installed profile resolves to Terra (`gpt-6.1-terra`) as primary, and modifying other Hermes profiles is prohibited. Safe independent build and Root/rig-browser verification proceed; final Terra independent-review gate remains explicitly open and blocked.
- **Browser/WebGL capture route**: Omarchy rig (`thedon`) via Chromium 154 + `playwright-core` (compliant with `rule.browser_automation_lightpanda`; zero Chromium execution on Mac).
