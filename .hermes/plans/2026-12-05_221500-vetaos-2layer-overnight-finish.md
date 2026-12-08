# VetaOS Design Finish — 2-Layer Overnight Autonomous Plan (v2 — Continuous-Planning Pass)

- **Plan status:** `WAIT` (planning & research pass only; no code, assets, Savant rules, or GitHub state mutated).
- **Canonical repo:** `/Users/aayan/code/vetaos-engine-design` (`AayanShabbir/vetaos-engine-design`, `main` at `c652918b3b0d7009113868d94118948a4fb926e7` at plan time).
- **Life worktree:** `/Users/aayan/code/ee-life-design` (branch `ee/life-design`, PR #57 at `5b74b3a1aab86259c5000125a18c882077d65ef8`).
- **Artifacts root:** `/Users/aayan/code/ee-artifacts/overnight-2layer-2026-12-05/` (`[CREATE]`).
- **Reference photos root:** `/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/Reference Images/engine-everywhere/` (`[CREATE]`).
- **Topology:** True 2-layer native delegation (`Root` -> `architect` -> `engineer` / `designer` / `verifier`), serial across phases (one git writer at a time).
- **Supersedes:** `2026-12-05-overnight-life-verification.md` (read-only Life check that blocked in 2 minutes) and v1 of this plan (which lacked Engine-HUD station reference photos, left the 2K flat solar system intact, and lacked per-phase JSON state / orphan-process guards). Preserves all locked owner decisions in `/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/31-Engine-Everywhere-Decisions.md` and protected-file rules.

---

## 1. Continuous-Planning Audit: Why v1 and Earlier Runs Failed

1. **Mac Playwright policy deadlock (4x failure):** Savant rule `rule.browser_automation_lightpanda` (priority 100) bans graphical browsers on this Mac with no carve-out for local repo Playwright test harnesses. `verifier` blocked on this in E1, E2, E3, and last night (`22:00` -> `22:02`).
2. **Stale reference photos:** Live inspection of `/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/Reference Images/` proved that `ref-life.png`, `ref-money.png`, `ref-fitness.png`, `ref-knowledge.png`, and `ref-settings.png` (all dated `2026-11-27`) are **old macOS/visionOS rounded-window mockups with traffic lights and Dock**, NOT the locked Engine-HUD dark chamfered planet-centered aesthetic. Only `ref-engine.png` (plus merged E3 School on Mars) matches the target aesthetic.
3. **Why the current Solar System looks cheap/low-detail (verified in `web/src/shell/solar/solarScene.ts` and `solarShaders.ts`):**
   - **Flat 2K single-diffuse JPGs only** (`2k_*.jpg`) with **zero `tex.anisotropy`** (so poles and Saturn's rings smear at oblique angles), zero normal/bump relief, zero cloud layers, zero specular ocean glint, zero Earth night city lights.
   - **Low-poly geometry:** `SphereGeometry(r, 48, 32)` and `RingGeometry(innerR, outerR, 64)` visibly facet at 600 CSS px (1200 physical px Retina) on station views.
   - **Close-mode shader downgrade:** In station close-up mode (`solarScene.ts:453-463, 554-558`), every planet drops its custom shader and reverts to a bare plastic `MeshStandardMaterial({ map: tex, roughness: 0.85 })`, and Saturn's ring uses `MeshBasicMaterial` on default planar `RingGeometry` UVs (which distorts a 1D radial strip texture!).
   - **Frozen Sun:** `createOverviewSunMaterial` has no `uTime` uniform — it is a static 2K JPG with a circular Gaussian billboard quad (`createOverviewCoronaMaterial`), no animated photosphere granulation, no active-region flares or coronal streamers.
   - **Flat 650-dot starfield:** Uniform `PointsMaterial({ size: 0.45 })` with no spectral colors, no magnitude hierarchy, and no Milky Way backdrop.
4. **Unfinished Life PR #57 UI bugs + stalled E4:**
   - Live captures of PR #57 show clipped Due Soon bottom card with no scroll cue, cut-off `1024x600` Row 2 agents (hiding DeepSeek's error state) and clipped Stocks card, cryptic `5R·1I·2E·1O` tally, and tight bottom strip padding. Local preview `127.0.0.1:4185` is currently down (`HTTP 000`).
   - E4 Money (`ee/e4` in `/Users/aayan/code/vetaos-engine-design`) has 4 modified + 3 untracked partial files from an HTTP 429 pause. E5–E8 and Z have not started.

---

## 2. Primary-Source Research: 4K Photorealistic Solar System at 60 FPS on Apple M2

*Research provenance: Perplexity MCP was unavailable (`MODULE_NOT_FOUND` on `@perplexity-ai/mcp-server`). All texture URLs, licenses, Three.js capabilities, and local encoders were verified directly against primary sources and this host.*

### A. Verified Open-License 4K/8K Texture Sources (Solar System Scope — CC BY 4.0)
Verified live via HTTP range/header checks (`2026-12-05`) on `https://www.solarsystemscope.com/textures/` (Attribution 4.0 International, `https://creativecommons.org/licenses/by/4.0/`):

| Body / Layer | Verified 8K/4K Source URL (HTTP 200) | Verified MIME | Local Shipped Asset Target (`4096x2048` WebP q=90 via local `cwebp`/`ffmpeg`) |
| :--- | :--- | :--- | :--- |
| **Sun** | `.../download/8k_sun.jpg` | `image/jpeg` | `4k_sun.webp` (`4096x2048`) |
| **Mercury** | `.../download/8k_mercury.jpg` | `image/jpeg` | `4k_mercury.webp` + Sobel-derived `4k_mercury_normal.webp` |
| **Venus** | `.../download/8k_venus_surface.jpg` + `4k_venus_atmosphere.jpg` | `image/jpeg` | `4k_venus_surface.webp` + drifting cloud shell `4k_venus_atmosphere.webp` |
| **Earth** | `.../download/8k_earth_daymap.jpg`, `8k_earth_nightmap.jpg`, `8k_earth_clouds.jpg`, `8k_earth_normal_map.tif`, `8k_earth_specular_map.tif` | `image/jpeg`, `image/tiff` | `4k_earth_day.webp`, `4k_earth_night.webp`, `4k_earth_clouds.webp`, `4k_earth_normal.webp`, `4k_earth_specular.webp` (leaves protected `web/public/assets/earth/*` and `web/public/js/earth.js` untouched!) |
| **Mars** | `.../download/8k_mars.jpg` | `image/jpeg` | `4k_mars.webp` + Sobel-derived `4k_mars_normal.webp` |
| **Jupiter** | `.../download/8k_jupiter.jpg` | `image/jpeg` | `4k_jupiter.webp` (`4096x2048` high-contrast storm/band detail) |
| **Saturn + Rings** | `.../download/8k_saturn.jpg` + `8k_saturn_ring_alpha.png` | `image/jpeg`, `image/png` | `4k_saturn.webp` + `4k_saturn_ring_alpha.webp` (`4096x256` RGBA lossless/near-lossless) |
| **Uranus & Neptune** | Verified `404` at 4K/8K; `2k_uranus.jpg` & `2k_neptune.jpg` are `HTTP 200` | `image/jpeg` | Keep `2k_uranus.webp` & `2k_neptune.webp` (not hero stations) + GLSL banded-atmosphere micro-detail + Rayleigh Fresnel rim |
| **Deep Space** | `.../download/8k_stars_milky_way.jpg` | `image/jpeg` | `4k_stars_milky_way.webp` (`4096x2048`, subtle low-exposure sky dome) |

- **Bundle & VRAM budget:** Downscaling 8K masters to crisp `4096x2048` WebP (`q=90`) keeps total `web/public/assets/planets/` disk weight around ~12–18 MB (vs >120 MB raw 8K) while exceeding 1:1 texel density even on a 600 CSS px (1200 physical px Retina) hero globe. Load focused planet 4K textures first, then remaining 4K textures asynchronously so first interactive frame stays fast.
- **Zero external runtime URLs:** All textures are downloaded at build/dev time into `web/public/assets/planets/` with full SHA-256 manifest (`manifest.json`) and CC BY 4.0 attribution (`LICENSES.md`), passing CI `forbidden-patterns`.

### B. Rendering & Shader Upgrade Architecture (Three.js r185 — Zero New npm Dependencies)
Verified present in `/Users/aayan/code/ee-life-design/web/public/vendor/three.core.min.js` (revision `185`): `ACESFilmicToneMapping`, `HalfFloatType`, `WebGLRenderTarget`, `ShaderMaterial`, `SRGBColorSpace`, `LinearSRGBColorSpace`, `RingGeometry`, `Points`.

1. **Renderer & Sampling Quality:**
   - Enable `renderer.toneMapping = THREE.ACESFilmicToneMapping`, `renderer.toneMappingExposure = 1.08`, `outputColorSpace = THREE.SRGBColorSpace`.
   - Apply `tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())` and trilinear mipmaps on every 4K color/normal/ring texture (matches `earth.js` discipline and eliminates oblique pole/ring blur).
   - Upgrade sphere geometry to `96x64` for planets, `128x64` for the Sun, and `128` radial segments for Saturn's rings.
2. **Hero Photorealistic Sun (Overview + E8 Engine Overview):**
   - Animated 3D simplex/fBM convective granulation & active-region plasma shader (`uTime` uniform, frozen cleanly under `prefers-reduced-motion`) blended with `4k_sun.webp` so surface granules boil and churn subtly at close range.
   - Physical wavelength-dependent limb darkening (white-gold core -> incandescent orange mid -> deep crimson chromosphere rim) + sunspot dark cores + filament brightening.
   - Multi-layer volumetric corona: inner turbulent chromosphere Fresnel shell + radial anisotropic coronal streamer rays modulated by low-frequency polar noise (replacing the flat circular Gaussian quad).
3. **Unified Hero Planet Shader (used in BOTH Overview AND Close Station Views):**
   - **Surface normal/bump micro-relief:** Tangent-space normal perturbation (`4k_*_normal.webp` on Earth, Mars, Mercury) so craters, Valles Marineris, and continents catch grazing sunlight near the terminator.
   - **Earth (Life overview + focus):** 4K day albedo + 4K normal + 4K ocean specular glint + 4K dark-side warm city lights across the night terminator + separate counter-rotating 4K cloud sphere (`1.014 * R`) with subtle cloud shadow offset + physical Rayleigh blue Fresnel atmosphere shell (`1.045 * R`).
   - **Venus (E5 Fitness):** 4K volcanic surface beneath a separate drifting thick golden-ivory 4K sulfuric cloud shell (`1.016 * R`) + dense golden-amber Mie/Rayleigh limb scattering.
   - **Mars (E3 School):** 4K albedo + 4K Sobel normal relief + dusty salmon-amber Rayleigh atmosphere haze + polar ice cap albedo sheen.
   - **Jupiter (E4 Money):** 4K Juno/Cassini equatorial belts & Great Red Spot with subtle differential zonal band shimmer + warm ochre-ivory atmospheric limb scatter.
   - **Saturn (E6 Knowledge):** 4K banded globe + **analytical ring-casts-shadow-on-Saturn** in the planet fragment shader + **radial-UV 4K ring shader in BOTH overview AND close mode** featuring Cassini/Encke division translucency, Mie forward/back-scatter, and **analytical Saturn-sphere-casts-shadow-on-ring** ray-sphere intersection (zero ShadowMap overhead).
   - **Mercury (E7 Settings):** 4K cratered albedo + 4K normal relief with high-contrast lunar-like rough diffuse terminator (no glossy plastic sheen).
4. **Deep-Space Sky & Starfield:**
   - Subtle `4k_stars_milky_way.webp` inner sky dome (`BackSide`, low exposure `0.18–0.26` so HUD glass legibility stays high).
   - 2,400 procedural multi-magnitude stars using a custom circular soft-point `ShaderMaterial` with realistic blackbody spectral colors (blue-white O/B, white A/F, warm yellow G, pale orange K/M) and gentle scintillation (frozen on reduced motion).
5. **60 FPS Apple M2 Guardrail:**
   - **No DPR-2 full-res `UnrealBloomPass` by default.** At `1920x1080` DPR 2 (`3840x2160`), multi-pass full-res bloom risks dipping below 58 fps on M2. Analytical volumetric corona + Fresnel glow + `ACESFilmicToneMapping` runs in a single forward pass at solid 60 fps. Only add a half-res selective bloom pass if the designer visual gate explicitly demands it AND Metal frame-pacing remains `>=58 fps` idle / `<=50 ms` worst frame.

---

## 3. Station Reference Photo Registry (Single Source of Visual Truth)

Old Nov-27 macOS/visionOS mockups (`Reference Images/ref-{life,money,fitness,knowledge,settings}.png`) are **retired for layout/chrome** (widget inventory only). Every overnight station phase locks to an approved Engine-HUD planet-centered reference photo stored in `/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/Reference Images/engine-everywhere/`:

| Station | Planet | Reference Photo Path | Status |
| :--- | :--- | :--- | :--- |
| **Engine Map** | Earth (close-up) | `/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/Reference Images/ref-engine.png` (plus live `/engine/map`) | **EXISTING (Approved)** |
| **School (E3)** | Mars | Live merged `/school` capture copied to `engine-everywhere/ref-school-mars.png` (`[CREATE]`) | **DERIVE FROM MERGED `main`** |
| **Life (P1)** | 4K Solar System | `engine-everywhere/ref-life-4k-solar.png` (`[CREATE]`) | **GENERATE IN `P0.5` + OWNER OK** |
| **Money (E4)** | Jupiter | `engine-everywhere/ref-money-jupiter.png` (`[CREATE]`) | **GENERATE IN `P0.5` + OWNER OK** |
| **Fitness (E5)** | Venus | `engine-everywhere/ref-fitness-venus.png` (`[CREATE]`) | **GENERATE IN `P0.5` + OWNER OK** |
| **Knowledge (E6)** | Saturn | `engine-everywhere/ref-knowledge-saturn.png` (`[CREATE]`) | **GENERATE IN `P0.5` + OWNER OK** |
| **Settings (E7)** | Mercury | `engine-everywhere/ref-settings-mercury.png` (`[CREATE]`) | **GENERATE IN `P0.5` + OWNER OK** |
| **Engine Overview (E8)** | 4K Sun | `engine-everywhere/ref-engine-sun.png` (`[CREATE]`) | **GENERATE IN `P0.5` + OWNER OK** |

---

## 4. Verified Profile Routes & Autonomy Safeguards

- **Verified profile routes (`~/.hermes/config.yaml` and `~/.hermes/profiles/<name>/config.yaml`):**
  - `default` (Root): `custom:agy-direct` (fallbacks: `openai-codex`, `anthropic`), `backend: profile_routes`, `max_spawn_depth: 2`, `orchestrator_enabled: true`.
  - `architect`: `openai-codex` (fallbacks: `anthropic`, `xai-oauth`), `backend: profile_routes`, `max_spawn_depth: 2`, `orchestrator_enabled: true`.
  - `engineer`: `custom:cliproxy` (fallback: `custom:cliproxy`), `backend: profile_routes`.
  - `designer`: `agy-direct` (fallbacks: `xai-oauth`, `openai-codex`, `anthropic`), `backend: profile_routes`.
  - `verifier`: `openai-codex` (fallbacks: `xai-oauth`, `agy-direct`, `anthropic`), `backend: profile_routes`.
- **Per-phase durable state (`phase-contract.md` §5):** Every phase writes `/Users/aayan/code/ee-artifacts/overnight-2layer-2026-12-05/state/<phase-id>.json` (`[CREATE]`) tracking `step`, `engineer_attempts`, `escalations`, `base_sha`, `head_sha`, `observed_routes[]`, `verdict`, and `next_action`. Every re-dispatch reads this file first and updates it last.
- **Route & quota enforcement:** Root inspects each child's actual `route` block (`provider`, `model`, `fallback_activated`) and logs it in `state/<phase-id>.json`. Configured subscription fallbacks (`anthropic`, `xai-oauth`, `agy-direct`) are permitted if a primary hits 429; metered API overage is never enabled. If all authorized lanes fail, the phase checkpoints `BLOCKED` cleanly without looping.
- **Clean server & load hygiene:** Every Playwright run starts its own `./start.sh` (`VETA_WEB_PORT=4185`) inside a `try/finally` that kills its server PID and Chrome PID on exit, and checks `uptime` 1-min load `< 4` before sampling rAF frames.
- **Bounded tool calls & zero tile bloat:** Keep every child tool call `< 120 s`. Visual QA inspects 3 full-res captures (`1440x900`, `1920x1080`, `1024x600`) + `ruler.json` directly against that station's approved `engine-everywhere/ref-*.png` — never 1,000+ cropped tiles.
- **Active-session keep-awake:** `caffeinate -dims -t 28800` verified via `pmset -g assertions` at `RUN` start, stopped cleanly in `P7` or on abort. Keep Mac plugged in, lid open, and this Hermes Desktop session active.

---

## 5. Phase Plan and Acceptance Matrix (Pre-Sleep Setup + Overnight Autonomous Chain)

### Stage 1 — Pre-Sleep Setup (~10–15 min interactive so overnight builds on approved targets)
`P0-Preflight` -> `P0.5-RefPack` (Root displays all 6 generated Engine-HUD reference photos in chat -> one thumbs-up locks the visual targets for the night).

### Stage 2 — Unattended 2-Layer Overnight Run (`P1A` -> `P7`)
Root advances one phase at a time serially; `architect` owns each phase and spawns `engineer`, `designer`, and `verifier` directly via native `delegate_task(profile=...)`.

| Phase ID | Owner Profile | Exact Deliverables | Red Check | Verification Command | Repair Cap | Escalation Cap |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `P0-Preflight` | Root (`default` / `custom:agy-direct`) | Updated `rule.browser_automation_lightpanda` (localhost Playwright QA carve-out), refreshed profile frames, `[CREATE] /Users/aayan/code/ee-artifacts/overnight-2layer-2026-12-05/{preflight.json,state/P0-Preflight.json}`, active `caffeinate` assertion | Confirm current `rule.browser_automation_lightpanda` lacks localhost QA carve-out; confirm real depth-2 `Root -> architect -> verifier` probe runs headed Playwright WebGL on `127.0.0.1` | `python3 /Users/aayan/.hermes/scripts/bootstrap_resolve.py verifier` (plus all profiles) + `preflight.json` readback showing exit 0, depth-2 route verified, ANGLE Metal frame rendered | Max 1 repair | Max 1 escalation |
| `P0.5-RefPack` | Root + `designer` (`agy-direct`) | `[CREATE] /Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/Reference Images/engine-everywhere/{ref-school-mars.png,ref-life-4k-solar.png,ref-money-jupiter.png,ref-fitness-venus.png,ref-knowledge-saturn.png,ref-settings-mercury.png,ref-engine-sun.png}` + manifest `INDEX.md` | Confirm old `Reference Images/ref-*.png` are stale macOS mockups (already verified) and every station gets an Engine-HUD chamfered planet-centered target photo matching `ref-engine.png` + `31-Engine-Everywhere-Decisions.md` | All 7 PNGs exist (`>100 KB` each), visually audited by Root via `vision_analyze`, presented via `MEDIA:` in chat, and approved by owner before Stage 2 starts | Max 1 regeneration per rejected image | Owner sign-off gate |
| `P1A-Solar4K` | `architect` (`openai-codex`) -> `engineer` (`custom:cliproxy`) + `designer` (`agy-direct`) + `verifier` (`openai-codex`) | 4K WebP planetary texture pipeline + normal maps + LICENSES/manifest update + unified hero Sun/planet/ring/starfield GLSL shaders (`web/src/shell/solar/{solarScene.ts,solarShaders.ts,solarConfig.ts}` + regenerated fallback WebPs) on `ee/life-design` (`/Users/aayan/code/ee-life-design`), `[CREATE] .../p1a-solar4k/{perf.json,renders/,report.md,state.json}` | Failing tests asserting 4K asset manifest (`4096x2048` hero maps, anisotropy enabled, >=96x64 geometry, animated Sun `uTime`, close-mode hero shader + radial Saturn ring shadow, `prefers-reduced-motion` freeze, protected `earth.js` untouched) | From `/Users/aayan/code/ee-life-design/web`: `env -u PYTHONPATH npm run typecheck && npm run lint && npm test -- --maxWorkers=2 && npm run build && npm run check:src && npm run gen:tokens:check`; headed Playwright DPR-2 renders of Overview + Sun + Mars + Jupiter + Venus + Saturn + Mercury compared against `ref-life-4k-solar.png`; real rAF `>=58 fps` idle, `>=50 fps` interaction, `<=50 ms` worst frame, load `<4`; Engine Earth pixel-identical check | Max 2 repairs | Max 1 escalation |
| `P1B-Life-PR57` | `architect` (`openai-codex`) -> `engineer` (`custom:cliproxy`) + `designer` (`agy-direct`) + `verifier` (`openai-codex`) | Updated PR #57 (`ee/life-design`) fixing Life clipping/1024px reachability/agent-count copy + verified DPR-2 perf & scroll evidence (`[CREATE] .../p1b-life/{perf.json,reachability.json,eyecheck/,report.md}`), squash-merged to `main` | Red tests + pre-fix captures reproducing clipped Due Soon card, cut-off `1024x600` agent grid & Stocks, cryptic `5R·1I·2E·1O` tally | Full frontend + backend pytest suite; Playwright headed DPR-2 rAF (`>=58 fps` idle, `>=50 fps` clicks, `<=50 ms` worst frame, load `<4`); `1024x600` wheel/keyboard reachability reaching last Due Soon item, last agent tile (incl. DeepSeek), and Stocks; `designer` check vs `ref-life-4k-solar.png`; CI 4/4 green; Root squash-merges PR #57 to `main` | Max 2 repairs | Max 1 escalation |
| `P2-E4-Money` | `architect` (`openai-codex`) -> `engineer` (`custom:cliproxy`) + `designer` (`agy-direct`) + `verifier` (`openai-codex`) | PR for Issue #45 (`ee/e4` in `/Users/aayan/code/vetaos-engine-design`, rebased onto merged `main` preserving existing partial work), `[CREATE] .../p2-e4/{eyecheck/,report.md}` | Base Money captures on merged `main` + failing test asserting 4K Jupiter planet-centered HUD layout matching `ref-money-jupiter.png`, Stocks/Budget/Paper-trade tabs, preserved testids, zero Apple rounded/blue tokens | Full frontend + pytest + 3-viewport Playwright `eyecheck` (`1440x900`, `1920x1080`, `1024x600`) with 0 console/request errors and 0 real overlaps/clips + `designer` check vs `ref-money-jupiter.png` + CI 4/4 green + Root squash-merge | Max 2 repairs | Max 1 escalation |
| `P3-E5-Fitness` | `architect` (`openai-codex`) -> `engineer` (`custom:cliproxy`) + `designer` (`agy-direct`) + `verifier` (`openai-codex`) | PR for Issue #46 (`ee/e5`), `[CREATE] .../p3-e5/{eyecheck/,report.md}` | Base Fitness captures + failing test asserting 4K Venus planet-centered HUD layout matching `ref-fitness-venus.png`, Summary/Workouts/Trends + chart labels + holographic body scan panel, preserved testids, 0 Apple tokens | Full frontend + pytest + 3-viewport Playwright `eyecheck` + 0 errors + `designer` check vs `ref-fitness-venus.png` + CI 4/4 green + Root squash-merge | Max 2 repairs | Max 1 escalation |
| `P4-E6-Knowledge` | `architect` (`openai-codex`) -> `engineer` (`custom:cliproxy`) + `designer` (`agy-direct`) + `verifier` (`openai-codex`) | PR for Issue #47 (`ee/e6`), `[CREATE] .../p4-e6/{eyecheck/,report.md}` | Base Knowledge captures + failing test asserting 4K Saturn (with ring shadows!) planet-centered HUD layout matching `ref-knowledge-saturn.png`, Graph/Outline/Properties + local HUD-tab strip + reader selection state, moved Knowledge cyan consumers, preserved testids | Full frontend + pytest + 3-viewport Playwright `eyecheck` + 0 errors + `designer` check vs `ref-knowledge-saturn.png` + CI 4/4 green + Root squash-merge | Max 2 repairs | Max 1 escalation |
| `P5-E7-Settings` | `architect` (`openai-codex`) -> `engineer` (`custom:cliproxy`) + `designer` (`agy-direct`) + `verifier` (`openai-codex`) | PR for Issue #48 (`ee/e7`), `[CREATE] .../p5-e7/{eyecheck/,report.md}` | Base Settings captures + failing test asserting 4K Mercury cratered-normal planet-centered HUD layout matching `ref-settings-mercury.png`, all 8 sidebar pages/aliases/switches preserved, Crystal/Frosted/Solid + reduced-motion computed changes | Full frontend + pytest + 3-viewport Playwright `eyecheck` + 0 errors + `designer` check vs `ref-settings-mercury.png` + CI 4/4 green + Root squash-merge | Max 2 repairs | Max 1 escalation |
| `P6-E8-EnginePolish` | `architect` (`openai-codex`) -> `engineer` (`custom:cliproxy`) + `designer` (`agy-direct`) + `verifier` (`openai-codex`) | PR for Issue #49 (`ee/e8`), `[CREATE] .../p6-e8/{perf.json,eyecheck/,report.md}` | Base Engine + School captures + failing test asserting Engine Overview switches to 4K animated Sun (`ref-engine-sun.png`), School Calendar/Courses empty-state fix, `#6fe3ff24` orbit-token warning resolved, unused `apple.css` pruned, Engine Map Earth unchanged | Full suite + Engine `eyecheck` + Map<->Overview warm transition `<400 ms` & idle `>=58 fps` + Earth pixel-preservation check + `designer` check vs `ref-engine-sun.png` + CI 4/4 green + Root squash-merge | Max 2 repairs | Max 1 escalation |
| `P6.5-SolarOverhaul` | `architect` (`openai-codex`) -> `designer` (`agy-direct`) + `engineer` (`custom:cliproxy`) + `verifier` (`openai-codex`) | Dedicated 4K Solar System & Planet Visual Overhaul PR (`ee/solar-overhaul` on merged `main`), `[CREATE] .../p6.5-solar-overhaul/{before/,after/,perf.json,report.md}` — fixes every observed solar-system visual flaw across ALL stations in one pass: (1) Overview orbital mechanics & framing: every planet sits strictly ON its orbit ellipse with matching ecliptic tilt, bigger dramatic hero framing matching `ref-life-4k-solar.png`, clean subtle station-planet hover/focus cues; (2) Hero Sun overhaul: razor-sharp multi-octave fine convective solar granulation (not chunky low-freq noise), white-gold core + fiery chromosphere (zero olive limb cast), crisp asymmetric coronal streamers; (3) Saturn overhaul: razor-sharp radial ringlet structure, unmistakable dark Cassini/Encke divisions, crisp opaque-looking ring crossings with sharp analytical ring-on-planet AND planet-on-ring shadows, remove dark polar blotch; (4) Planet & atmosphere polish: replace Venus hard lime-yellow rim with soft warm golden-amber scatter, orient Jupiter so the Great Red Spot is clearly visible in default/hero view, boost Earth specular ocean glint & crisp night lights, refine Mercury/Mars grazing normal relief; (5) Deep-space starfield & Milky Way depth: rich multi-magnitude spectral starfield with crisp depth hierarchy (zero boxy dots); (6) Eliminate carried-over P1A startup texture-upload hitch (`0` frames `>50 ms` on quiet host) and regenerate `fallback-*.webp` stills | Before captures of Overview + all 8 close-up planets (clean canvas + station context) + Designer visual critique spec + failing solar unit tests for orbit-plane alignment, ring shadow geometry, Venus rim tint, Jupiter GRS phase, and startup frame-pacing | Full frontend + pytest + protected-files (`earth.js` 0/5.18M px diff) + clean unobstructed AND in-station DPR-2 before/after captures of Overview + Sun + Mercury + Venus + Earth + Mars + Jupiter + Saturn audited by `designer` AND Root (`vision_analyze`) + Metal DPR-2 `>=58 fps` idle, `>=50 fps` interaction, `<=50 ms` worst frame including startup pacing on quiet host + CI 4/4 green + Root squash-merge | Max 2 repairs | Max 1 escalation |
| `P7-Z-FinalQA` | `architect` (`openai-codex`) -> `verifier` (`openai-codex`) + `designer` (`agy-direct`) + Root | Final QA evidence for Issue #24, `[CREATE] /Users/aayan/code/ee-artifacts/overnight-2layer-2026-12-05/{z-qa/,morning-handoff.md}`, updated `29-React-Rebuild-Log.md`, `caffeinate` stopped | Non-code audit: exact `main` SHA, clean tree, zero orphan preview/Chrome processes | Run `/Users/aayan/code/vetaos-engine-design/tests/interaction/mac/run.sh` (or `tests/interaction/run.cjs`) across `1280/1440/1920`, keyboard-only, reduced-motion, and full 4K Metal perf budgets (`>=58 fps` idle, `>=50 fps` interaction, `<=50 ms` worst frame); Root writes `morning-handoff.md` with before/after links for every station | Max 1 measurement retry | Owner only |

---

## 6. Risks, Tradeoffs, and Mitigations

- **Main tradeoff (2-stage launch vs immediate blind launch):** Pausing for 30 seconds after `P0.5-RefPack` so you actually see and approve the 6 Engine-HUD reference photos adds ~5 minutes before you go to sleep, but prevents 6 hours of overnight work from drifting away from your taste.
- **4K asset size & load time:** `4096x2048` WebP (`q=90`) keeps the full planetary pack ~12–18 MB (vs >120 MB raw 8K) and loads the focused planet first; if any station shows texture-upload jank on transition, `engineer` decodes via `createImageBitmap` / keeps all 4K textures resident in GPU memory once loaded (~220 MB VRAM total, trivial on unified Apple M2 memory).
- **Provider quota risk:** `architect` and `verifier` share `openai-codex` primary across 7 phases. Mitigated by strict max-2 repairs, 3-viewport visual QA (no 1,000-tile loops), authorized subscription fallbacks (`anthropic`, `xai-oauth`, `agy-direct`), and per-phase durable JSON checkpoints so completed stations stay merged on `main` even if quota pauses mid-run.
- **Protected-file guardrail:** `web/public/js/earth.js`, `server.py`, `tests/test_bridge_host_static_security.py`, `tests/test_capture_security.py`, and `web/public/assets/earth/*` are never modified; Earth's new 4K textures for `SolarStage` live strictly under `web/public/assets/planets/`.

---

## 7. `session-autonomy` v1.8.0 Handoff Block (`WAIT -> RUN`)

- **Current state:** `WAIT`. No code, assets, Savant rules, or GitHub state have been modified.
- **Owner gates before `RUN`:**
  1. Authorize `P0`: add the narrow localhost-repo Playwright QA carve-out to `rule.browser_automation_lightpanda` and refresh profile frames.
  2. Authorize `P0.5`: generate the 6 missing Engine-HUD reference photos (using `image_generate`) and present them in chat for a quick thumbs-up before Stage 2 starts.
  3. Authorize Stage 2 overnight policy: auto-squash-merge verified green PRs (`#57`, E4–E8) onto `main` overnight, and allow configured subscription fallbacks (`anthropic`, `xai-oauth`, `agy-direct`) if `openai-codex` hits 429 (never metered overage).
- **Trigger:** Confirm those three points and say `"run the plan"` (or `"run P0 and P0.5 first"` if you want to review the reference photos before authorizing Stage 2). Any material scope revision returns the plan to `PLAN`.
