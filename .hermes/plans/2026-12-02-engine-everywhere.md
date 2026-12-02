# VetaOS: Engine Everywhere (plan v1, 2026-12-02)

> **Read §10 and §9 first.** §10 (legacy app removed) wins over everything; §9 It is the execution contract after an independent review and overrides anything above that conflicts with it.


**This plan replaces K and D1–D7 of `2026-11-29-vetaos-react-rebuild.md`.** That plan still governs the method: the roles, CI, protected files, the eye check and the repair cap. Its phases G0–R6 are done. Its Z phase is kept and runs last.
Owner decisions come from a grilling session on 2026-12-02. The canonical record is the vault note `VetaOS Design/31-Engine-Everywhere-Decisions.md`.

## 0. Why this exists
- Aayan rejected the Penpot design kit (Phase K) because it was a from-scratch redesign. It is archived in `Design Kit/Archived - rejected 2026-12-02/` and is not a target.
- What he dislikes about the current Life/School/Money screens:
  - they look like macOS;
  - things overlap;
  - corners are inconsistent;
  - they don't feel like his reels.
- The Engine is "one of the best parts". The goal is to **make the whole app look like the Engine**, built from the app we have. That means no mockups, and no invented features.

## 1. Locked owner decisions (do not re-ask)
| # | Decision |
|---|---|
| L1 | **Engine look on every station.** It brings dark HUD glass, **45° chamfered corners**, Geist and Geist Mono type, HUD glows and rims. Apple contributes **motion and polish only**: spring easing, hover lift, press `scale(0.97)` and smoothness. No Apple rounded corners anywhere. |
| L2 | **The shell drops the macOS menubar and Dock everywhere.** Every station uses the Engine shell: the left icon rail plus the bottom status bar. |
| L3 | **The backdrop is a 3D solar system,** built in the style of the existing Earth (three.js, realistic textures). The Sun sits at the centre, with planets on slow orbits and a faint HUD orbit-ring overlay. The planets are realistic and textured. |
| L4 | **Station focus planet.** Life = Earth, School = Mars, Money = Jupiter, Fitness = Venus, Knowledge = Saturn, Settings = Mercury, Engine Overview = Sun (full system). **Engine Map keeps the existing close-up Earth (`EarthStage` plus `js/earth.js`), unchanged.** Today `EarthStage` is the backdrop on *every* Engine tab (it is active whenever the domain is `engine`; tethers show only on the orbital/Map tab). The other Engine tabs (Fleet, Pipelines, System, Workspaces) keep that Earth backdrop. Only Overview switches to the Sun view, in E8. |
| L5 | **Accent colour comes from the station's planet.** Status colours keep fixed meanings everywhere: working, idle, attention, offline. |
| L6 | **Layout may be rearranged** per station if it reads better in the Engine style. **Every existing widget, data field and `data-testid` stays.** No new features. |
| L7 | **Fix every overlap, clipping and bad wrap** found in each station's sweep, and show it in the before/after. |
| L8 | **Remove Cursor everywhere.** Nine harnesses remain: Claude, Codex, Perplexity, Gemini, Antigravity, DeepSeek, Grok, OpenCode, Hermes. |
| L9 | **Each harness gets an animated character.** It is drawn as a **smooth SVG vector sprite, animated frame by frame**: the brand mark becomes a tiny creature with eyes, sitting on a small chamfered HUD pad. The marks are as follows. **Claude** uses Claude Code's own little bot (Clawd), not the starburst. **Codex** uses the Codex dots logo. **Grok** uses the Grok bot. **Gemini** uses the 4-point spark. **Hermes** uses the winged helmet. The others use their own mark. Animation follows status: **Working** plays a busy loop, **Idle** breathes and blinks slowly, **Attention** bounces, **Offline** sleeps and dims. Every sprite also reacts on **hover**. |
| L10 | **Delivery.** Work goes straight into the app, one station at a time: **Life first, then the Engine sprites**, then the rest. Every PR gets the Code Verifier and the eye check before merge. **Aayan gets a before/after screenshot** of each. He does not approve each merge. |

## 2. Root decisions (low stakes; change only with a reason in the PR)
| # | Decision |
|---|---|
| R-a | **Planets get a new module, `web/src/shell/SolarStage.tsx`, plus `web/src/shell/solar/*`.** It uses the vendored `/vendor/three.module.min.js`, loaded by dynamic import the way `EarthStage` does. **`js/earth.js` is never edited** (protected). |
| R-b | **One WebGL scene at a time.** `SolarStage` is mounted on the non-Engine stations, and from E8 on Engine Overview. `EarthStage` keeps the other Engine tabs exactly as today. When one scene mounts, the other's render loop stops and its canvas is hidden. Moving between non-Engine stations re-focuses the camera with a spring fly-to, without remounting. Test: at most one `requestAnimationFrame` loop runs per route (Vitest with a rAF spy). | *(Superseded in detail by §9 B2: persistent Earth host, one active render loop, scene-specific scheduler test instead of a global rAF spy.)*
| R-c | **Motion safety.** `prefers-reduced-motion` freezes the orbits and the sprites on a still frame. The scene pauses on `visibilitychange` when hidden. If WebGL is unavailable, a static pre-rendered backdrop PNG per planet is used, generated once and stored locally. |
| R-d | **Textures are local files only.** The CI forbidden-patterns job rejects external URLs. Prefer NASA/JPL public domain. Solar System Scope (CC BY 4.0) is fine with attribution. Record each texture's source and licence in `web/public/assets/planets/LICENSES.md`. Keep each texture at 2048 px or less and the total under 12 MB. |
| R-e | **Sprites are original vector drawings** in each brand's spirit. Do not trace or embed official raster art. They live in `web/public/assets/sprites/harness/<id>/` or as React SVG components, whichever fits the existing `HarnessOrb`. Frame-by-frame animation means a CSS `steps()` animation over SVG frame groups, or SMIL-free JS frame switching. No GIF and no Lottie dependency. |
| R-f | **Tokens.** `tokens.json` is protected. New tokens go in `web/src/tokens/hud.css`: the planet accents (`--planet-earth` …) and the chamfer sizes. The `apple.css` tokens are retired only when the last user of each is converted. The Phase K cross-world leaks are fixed along the way: `EngineChrome.module.css:62` uses `--apple-system-blue`, and `apple.css:203-205` holds cyan. |
| R-g | **One shared chamfer primitive.** Reuse the existing `web/src/components/chamfer.module.css` (`.chamfer` plus `.chSm/.chMd/.chLg/.chXl`, driven by `--hv-chamfer-*`, already imported by 9 files). Wrap it in a panel component only if 3 or more stations need the same markup. No station hand-rolls its own `clip-path` polygon. Nested chamfers: inner cut = max(4px, outer cut − padding). Add a unit test next to `radius.test.ts`. |
| R-h | **The rail.** The universal left rail is today's Engine `#prism-dock`: a vertical `role=tablist` in `EngineChrome.tsx` (about lines 140–180), currently `hidden={!isEngine}`. On non-Engine stations it lists the 7 stations, taking over the Dock's job. On Engine it lists the Engine sectors plus one entry back to the stations. `Esc` still leaves the Engine to the previous station; keep the `engine-back` behaviour and testid, though its visual may fold into the rail. The bottom bar is today's `#engine-statusbar`; on non-Engine stations it shows clock, active runs and harness dots in the same format. |
| R-i | **MenuBar contents must survive its removal.** The command palette trigger (`#command-palette-trigger`, `openCommandPalette`) and everything else in `MenuBar.tsx` and `Dock.tsx` move into the rail or status bar. Inventory both files in the E1 PR before deleting anything. Global shortcuts live in `hooks/useKeyboardShortcuts.ts` and must keep working. |

## 3. Ground truth (verified 2026-12-02 by Root)
- **Repo:** `/Users/aayan/code/vetaos-engine-design`, GitHub `AayanShabbir/vetaos-engine-design`. `main` = `bd53f795b7836dae2599698df4379af621da5f58`, clean. Rollback tag `archive/pre-react` → `3a73983`.
- **Shell** (`web/src/shell/`):
  - `MenuBar.tsx` and `Dock.tsx` are being removed from station routes.
  - `ViewportShell.tsx` renders, in order: `Wallpaper`, `EarthStage`, `MenuBar`, `<main>` holding `StationSwitcher`, `EngineChrome`, `Dock`, `Spotlight`, `AthenaDrawer`, `CommandPalette`.
  - `EngineChrome.tsx` holds `#engine-back`, the vertical `#prism-dock` sector rail (hidden outside Engine) and `#engine-statusbar`. These become the universal shell (R-h).
  - Other shell parts: `ViewportShell.tsx`, `Wallpaper.tsx`, `StationWindow.tsx`, `StationSwitcher.tsx`, `CommandPalette.tsx`, `Spotlight.tsx`, `AthenaDrawer.tsx`.
  - `EarthStage.tsx` (473 lines) wraps `js/earth.js` (1180 lines, three.js, five textures of 2048 px or less in `web/public/assets/earth/`). It is active on every Engine tab.
  - `web/scripts/eyecheck.ts` already accepts `--ref` (line 108).
- **Stations** (`web/src/stations/`): life, school, money, fitness, knowledge, settings, plus engine with fleet, map, overview, pipelines, system and workspaces.
- **Harness data:** `web/src/data/harnesses.ts` `HARNESS_SPECS` (10 entries including cursor). Logos are in `web/public/assets/harness-logos/*.svg`. Mascot hints are in `web/src/data/engineProvenance.ts:357,407` (`grokbot-*.svg`, which are referenced but not present in `public/assets/sprites`). The "thinking orbs" PNG sprite set is in `public/assets/sprites/orbs/` (MIT).
- **Tests that pin things this plan changes** (none are protected, so update them in the same PR):
  - `web/src/shell/__tests__/{MenuBar,Dock,StationSwitcher}.test.tsx`
  - `web/src/components/__tests__/GlassSurface.test.tsx`
  - `tests/test_design_system.py`
  - `tests/test_charts.cjs`
  - `tests/test_engine_ui.cjs:780` (lists Cursor)
  - `tests/test_earth_location_mapping.cjs:45` (the unmapped list includes `cursor`)
- **Protected, never edit:** `server.py`, `js/earth.js`, `tests/test_bridge_host_static_security.py`, `tests/test_capture_security.py`, `tests/interaction/mac/run.sh`, `tokens.json`, `.github/workflows/ci.yml`, plus the retained root `index.html`, `js/shell.js`, `styles/engine.css` and `styles/tokens.css`. These root files are served by `server.py` and pinned by the security test.
- **Baseline:** CI 4/4 green. 36 files / 219 Vitest tests, 33 pytest tests, 0 forbidden patterns, `check:src` unreachable = 0.
- **Running the app on this Mac:** the default `python3` is 3.9 and Homebrew `node` is 26, and both are wrong. Use:
  `cd web && npm run build && cd .. && env -u PYTHONPATH PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/bin:/bin" VETA_WEB_PORT=4180 ./start.sh` (Node 22 from `~/.local/bin`, Python 3.14 from Homebrew).
- **GitHub issues:**
  - #16 (K) and #17–#23 (D1–D7) are superseded by this plan. Close them as "not planned" with a link (E0).
  - #24 (Z) stays.

## 4. Phases (one PR each, branch `ee/<phase>`)
Each phase runs these steps in order:
1. Engineer builds on the branch and opens the PR.
2. CI is green.
3. Code Verifier posts `VERIFY: PASS/FAIL`.
4. Eye 1 (designer profile) plus Eye 2 (Root, different model) post `EYECHECK: PASS/FAIL`.
5. Root squash-merges.
6. Root sends the before/after to Aayan.
7. Root writes the log row.

| Phase | Scope | Depends on |
|---|---|---|
| **E0** | Commit this plan and the launch prompt (docs-only PR). Close #16–#23 as superseded. Open issues E1–E8 with their pass criteria. | — |
| **E1** (one PR, three ordered commits — §9 S1) | **Shell, solar system and Life.** (a) Remove MenuBar and Dock from all routes, so `EngineChrome` rail plus status bar is the shell everywhere. Every station stays reachable from the rail, and the keyboard shortcuts and command palette still work. (b) `SolarStage` with the Sun and 8 planets, orbit rings, per-route focus and fly-to, reduced-motion freeze, hidden-tab pause and a WebGL fallback. (c) Shared `HudPanel` chamfer primitive and the planet accent tokens. (d) Life restyled to Engine (Earth accent), with the overlap sweep. Other stations sit on the new shell and backdrop with their old panels until their phase. That interim state is accepted. | E0 |
| **E2** | **Harness sprites.** Remove Cursor from data, logos, tests, the Earth unmapped list (in `engineProvenance.ts`, not `earth.js`) and docs. Build 9 animated SVG characters wired to `holoStatus` and hover, used everywhere a harness logo or orb appears today (Fleet roster, Overview matrix, Map markers if they come from React, Settings harness list). | E0 (runs in parallel with E1 review) |
| **E3** | School (Mars accent), restyle and overlap sweep | E1 |
| **E4** | Money (Jupiter) | E1 |
| **E5** | Fitness (Venus) | E1 |
| **E6** | Knowledge (Saturn) | E1 |
| **E7** | Settings (Mercury) | E1 |
| **E8** | Engine polish: Overview focuses the Sun, plus an overlap sweep of Fleet, Pipelines, System and Workspaces. Map is untouched except for the sprite swap from E2. Retire unused `apple.css` tokens and the dead shell parts (`MenuBar`, `Dock`, `Wallpaper` if unused), keeping `check:src` at 0 unreachable. | E1–E7 |
| **Z** | As in the old plan (#24): headed click journeys, speed, rubric and walkthrough. | E8 |

**One checkpoint with Aayan:** E1 sets the look for every later station. After E1 merges, send the before/after and **start E2 right away**. Hold E3 until Aayan reacts to E1, or until 12 hours pass with no reply; then proceed. If he asks for changes, they become an E1 follow-up PR before E3.

## 5. Definition of done (per phase; objective checks only — taste is Aayan's)
1. CI is 4/4 green on the exact head SHA. `git diff origin/main -- <protected files>` is empty.
2. **The eye check, with `ruler.json` at 0 near misses**, on every route the phase touches, at 1440×900 and 1920×1080:
   - no overlapping boxes;
   - no clipped or truncated text;
   - no text under 11 px;
   - no 1–3 px edge misses;
   - nested chamfers follow R-g.
3. **Pixel parity is retired for E phases.** The reference is the **before still from `main`**, taken just before the branch and passed to `eyecheck.ts --ref` (already supported). Root keeps those stills for the before/after.
4. 0 console, page, request and CSP errors on every route, including during route changes, and on Map after leaving and returning (the Earth resumes).
5. Every `data-testid` on `main` is still present, except testids belonging to removed MenuBar, Dock and Cursor elements. Those are listed in the PR.
6. **Two-world check:** no Apple `#0A84FF` or Apple rounded radii on converted surfaces. Accents come only from `--planet-*` tokens plus status colours.
7. **Motion:** reduced-motion freezes the orbits and sprites, and a hidden tab stops the render loop. Both are shown by a Vitest or Playwright check.
8. **Performance** (E1 and E8 only): headed React journeys against the running `start.sh` URL, exactly as in §9 B1. Do **not** use `tests/interaction/mac/run.sh` (it serves the legacy root app). Idle ≥ 50 fps on `/`; warm route change < 400 ms. Headless frame rates are never valid evidence.
9. **E2 only:** `grep -ri cursor web/src tests` shows no harness references (UI-cursor CSS such as `cursor: pointer` is fine). There are 9 sprites, each with 4 statuses plus a hover state, shown on a `/gallery` section.

## 6. Roles, lanes and budget
- **Engineer:** `profile: engineer`. **Code Verifier:** `profile: verifier`, fresh, getting only the PR, this plan and §5. **Eye 1:** `profile: designer`, given 2x tiles plus `ruler.json`, never whole screenshots alone. **Eye 2:** Root, on a model different from Eye 1. Record each child's model and provider from its log.
- **Lanes seen working on 2026-12-02** (re-check before each dispatch):
  - verifier `openai-codex/gpt-6.1-terra`;
  - designer `agy-direct/gemini-4-hydrogen-high`;
  - engineer `gemini-4-hydrogen-medium`.
  - `hermes quota status` showed OpenRouter at USD 9.11. Run `quota:quota-check` before long dispatches. On a 429 or outage, re-dispatch once, then report. Never downgrade silently.
- **Repairs:** at most 2 repair loops per phase. A failed phase is a result: write it up, continue with independent phases, and bring the evidence to Aayan.
- **Writers:** one writer on the repo and exactly one delegated child at a time; phases run serially (§9 B6).
- **Child commands:** keep each child tool call under 2 minutes. The Mac has no `timeout` command. Long jobs run with `background=true` and notify on exit.
- **Interactive servers:** servers started from inside Hermes have died silently twice. For anything Aayan should click, give him the `start.sh` command to run in his own terminal.

## 7. Traps
- **Vision downscales whole screenshots,** so judge from 2x tiles plus `ruler.json`. On 2026-12-02 the Phase K self-reports said "PASS" while Eye 1 found 29 defects.
- **Do not chase synthetic edge cases.** Verifiers probe real product behaviour. (Aayan, 2026-12-02: "why r u going in repair loops, why are u wasting urself".)
- **Two WebGL contexts at once,** with SolarStage plus Earth both live on Map, will tank the frame rate on this Mac. R-b exists for that.
- **`earth.js` registers `window` listeners.** The R5B lifecycle tests (`engineEarthLifecycle.test.tsx`) must stay green when the shell changes.
- **Removing MenuBar may break the keyboard shortcuts and the command palette** it hosted. Re-home them in `EngineChrome` and keep their tests.
- **A green exit can hide failures:** an exit code piped through `tail` reports `tail`'s status, not the test's. Save output and `$?` to a file.
- **Mascots are brand-adjacent.** Use original drawings (R-e) and no official raster art.

## 8. Reporting
- After each merge, append a row to `VetaOS Design/29-React-Rebuild-Log.md` with:
  - phase;
  - PR URL;
  - merge SHA;
  - VERIFY result and comment link;
  - EYECHECK result and comment link;
  - lanes used;
  - open minor findings.
- Send Aayan the before/after images in chat, one short paragraph per phase.
- The final report separates VERIFIED / FAILED / UNVERIFIED / BLOCKED / WAITING-ON-AAYAN.

## 9. Execution contract v2 (from the independent review, 2026-12-02; WINS over §1–§8 and the launch prompt where they conflict)

Source: architect review `/Users/aayan/.hermes/cache/scratch/ee-plan-review.md` (gpt-6.2-sol, read-only, every claim cited file:line). Root accepted all blockers and should-fixes. Owner decisions L1–L10 are unchanged; the one interpretation Root made is **C-1** below.

**C-1 (Root interpretation of L8, recorded for Aayan):** "Remove Cursor everywhere" means everything that ships and renders in the React app (data, roster, sprites, React assets, current docs). It does **not** mean editing frozen legacy files (`js/shell.js`, `tokens.json`, generated token CSS, retained root assets) — those are protected and Cursor in them is never rendered by the React app. If Aayan wants a physical purge of legacy files too, that is a separate decision.

### B1 — Headed gates run the retained root app, not React, and do not gate performance

Before E0, prove an authorized headed browser lane on the target Mac (real Chrome/Metal) and an artifact path both Eyes can read. If policy disallows it or a graphical session is unavailable, stop at preflight and name the missing authority/runtime. Do not substitute legacy HTML, headless FPS, or another host for the Mac budget. On Mac, export `PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/bin:/bin"` before install/build/run; use `env -u PYTHONPATH` for Node/Python and verify Node 22/Python ≥3.10. From the checkout, run `(cd web && env -u PYTHONPATH npm run build)` then `env -u PYTHONPATH VETA_WEB_PORT=4180 ./start.sh`. Serve before and after sequentially on this port (stop only run-owned processes); check `/api/health` and assert `/engine/map` loads the Vite React bundle and renders the React panel before collecting evidence. Record served git SHA, origin, browser, renderer mode, viewport, and `uptime` load.

E1 and E8: run React JSON journeys against that running URL, not `npm run test:headed` or protected `run.sh`. From repo root use `env -u PYTHONPATH PLAYWRIGHT_CORE="$PWD/web/node_modules/playwright-core" CHROMIUM_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" NODE_OPTIONS="--require $PWD/tests/interaction/mac/shim.cjs" node tests/interaction/run.cjs http://127.0.0.1:4180/ <journey.json> <out-dir> --viewports 1440x900,1920x1080`. Run one journey/viewport per tool call if necessary. E1 adds an explicit headed measurement/assertion in the unprotected React journey/harness: on a quiet machine (load <4), measure a 2-second idle rAF window after `/` reports a textured WebGL frame; require ≥50 fps. For warmed Life→School, Life→Map and Map→Life, measure click to the first frame where the target URL and active panel agree, the exit/entrance transition is done, and the requested camera focus is settled (Map: active Earth frame); require <400 ms for each. E8 adds warmed Map↔Overview. Emit raw values and fail the gate on missing data, wrong renderer, or a threshold miss; harness exit and log flags are not substitutes. Do not measure cold texture loading as a warm route transition. Z uses this same React runner and its separate ≥58 idle / ≥50 interaction / ≤50 ms worst-frame budget. Keep the protected Mac wrapper unchanged.

### B2 — Earth is a persistent singleton; visibility is not a lifecycle barrier

`ViewportShell` owns one backdrop arbiter. Use one stable `EarthStage` host/canvas for the document; do not conditionally unmount/remount it by station or tab. Preserve its DOM IDs and `VetaV3Shell` bridge. Defer production Earth import until first activation, share one in-flight load, reconcile against the latest route/visibility after import, and guard StrictMode and stale completions. Do not mount Solar's renderer during Earth import. Park the Earth singleton host across all shell routes (including in-app `/gallery` transitions if supported), or make gallery a document navigation; prove Map→gallery→Map attaches to the live canvas. Do not change `js/earth.js` or its byte-identical `web/public/js/earth.js` copy.

Use one active WebGL render loop, not a promise of only one allocated context. Compute ownership from resolved route, visibility and existing Earth backdrop preference: E1 uses Solar on six non-Engine stations and Earth on eligible Engine routes; E8 also gives Overview to Solar. Map always retains Earth and its normal 2D fallback. Respect Earth backdrop Off on the other Earth-backed Engine routes; keep their space plate. Before starting either producer, synchronously stop the old one; for Earth use `simulateWebGLFallback(true)` only when the arbiter observed working WebGL and mark that pause as arbiter-owned; use `false` only for that pause, never for native fallback. A late Earth import must be reconciled before Solar starts/resumes. Keep the page-wide hero transition separate from WebGL ownership; use a static image/last frame during the handoff, not two live loops. Remove domain-only pause ownership from `StationSwitcher`. Reuse Solar across Solar→Solar navigation, retarget a single spring, and cancel in-flight work at the boundary; release Solar resources on exit and handle loss/failure locally. Hidden document pauses the active producer and resumes only the current owner; reduced motion snaps to focus and freezes Solar orbits/character animation, including in-app Reduce motion. Preserve Map selection, zoom, presets, tethers and fallback.

Replace the 200 ms expectations with stop-before-start/last-route-wins assertions; keep and strengthen observer/cancellation/listener tests. Add a scene-specific fake scheduler test and real headed route probes for cold Life, cold Map, Map→Life→Map, quick reversals during import, same-Solar retarget without remount, hidden→visible, native no-WebGL and (E8) Map↔Overview. Verify no frame interval shows both producers, no post-inactivation render progression, no accumulated listeners, Map reuses the actual connected canvas and resumes real textured frames. Do not count global rAF calls as scenes.

### B3 — Rail/status migration has no destination or compatibility contract for existing controls

E1 replaces shell markup, not actions. Non-Engine: one Stations navigation rail with all seven actions from existing `STATIONS`, using `selectStation`, accessible names, active indication and IDs `domain-btn-*`; retain `dock-*` test IDs on replacement rail controls for compatibility. Engine: keep the five existing sector tabs and their roving keyboard behavior, `tab-btn-*` and `engine-tab-*`; keep Workspaces under Pipelines with `/engine/workspaces` deep-link and current in-product path. Put the distinct Back action next to, not inside, the sector `tablist`; retain `engine-back` and previous-station/last-sector behavior. Preserve main panel labeling and keyboard focus on navigation/overlay close. Use one footer on every station with the existing Engine metrics, rig dot and local time, plus the date/Ready/station label semantics from MenuBar. Re-home Athena and Search in this footer with their existing IDs, test IDs and `aria-controls`; keep `AthenaDrawer`, `Spotlight`, `CommandPalette` and `useKeyboardShortcuts` in `ViewportShell`. Spotlight remains Cmd/Ctrl+Space, Athena Cmd/Ctrl+J or click, palette Cmd/Ctrl+K or click, and Escape keeps the existing overlay priority before Back. Preserve Cmd/Ctrl+1–7, bare 1–6 behavior and the existing input guards.

For Life/School/Fitness/Money consolidate MenuBar shortcuts into the existing in-window tab controls; for Knowledge and Settings transfer `STATION_MENUS` actions into a local HUD-tab strip and keep the Settings sidebar routes and selection sync. Reuse equivalent Engine rail tabs rather than duplicating menus. The Life rail action replaces the brand Home link. Preserve URL/query/hash aliases, Back/Forward, current view indication and supported subviews. Migrate selectors and journeys for actions in the same PR that removes old chrome; retire only Mac presentation selectors/behaviors (magnification, bounce, old visibility and old geometry). In the PR include `old ID/testid → replacement ID/testid or presentation-only retirement`, with direct UI tests for station switching, all old subview actions and overlay mouse/keyboard paths. No non-Cursor widget, data field, actionable reachable state or meaningful test hook may vanish. Capture test IDs by rendered route/state as well as source, so template IDs are included.

### B4 — “Cursor everywhere” and “update those tests” conflict with frozen legacy contracts

Freeze `server.py`, `js/earth.js`, `web/public/js/earth.js`, `tests/test_bridge_host_static_security.py`, `tests/test_capture_security.py`, `tests/interaction/mac/run.sh`, `tokens.json`, `.github/workflows/ci.yml`, root `index.html`, `js/shell.js`, `styles/engine.css` and `styles/tokens.css`. Compare the full list against the exact PR base, and verify generated React token CSS with `npm run gen:tokens:check`. Never edit canonical/generated token definitions to erase historical names. E2 removes Cursor from the shipping React app, its active data, React public assets and current app docs, not from protected legacy sources/contracts, historical attribution or archived artifacts. Keep legacy-dependent assets needed by the protected fixture; remove `web/public/assets/harness-logos/cursor.svg` once unused. Explicitly allowlist only canonical/generated frozen token definitions, retained legacy material and non-harness pointer/chart/date references in the occurrence ledger. Require no rendered Cursor, including a representative incoming API record as specified in E2.

Keep the legacy Earth mapping CJS test and Python design-system, gallery, shell and bridge contracts unchanged unless an independent tested contract actually changes. Add a React-side test asserting the current provenance, roster and unmapped IDs. `test_engine_ui.cjs` and `test_charts.cjs` are existing legacy failures, not E1/E2 gates; do not repair them or weaken them to hide failure. Instead port needed behavior assertions into React tests/journeys. Report current CI checks and explicit local supplemental commands separately.

### B5 — E2 names too few data/asset consumers and leaves a behavior/data decision to the executor

Use one React inline-SVG character renderer inside the existing `HarnessOrb` boundary, retaining sizing (16/20/32/64), classes/IDs/test IDs needed by callers and accessible status text. Canonical states are working, idle, attention, offline; map old `thinking`→working and `error`→attention at the boundary. Implement the named poses and hover using CSS stepped frame visibility/opacity/transform; hover cannot mutate status, reduced motion freezes one representative status frame, and offscreen/hidden animation pauses. Use original drawings, no embedded official raster/SMIL/GIF/Lottie. Reuse the existing `/gallery` `#harness-orbs`/`#orb-gallery` for the 9×4 matrix (36 examples), and exercise hover and reduced-motion in browser evidence, not an added public route.

Inventory and update Fleet table/grid/inspector/roster, Overview matrix, System rig, Map roster/inspector and React unmapped cluster, Life Today, Settings Harnesses and gallery. Keep protected mapped 3D beacons, Earth fallback pins, tether geometry and Map layout unchanged. Keep the Pipelines DAG node geometry/status glyph (not an existing brand logo); remove Cursor-specific classes/tokens and normalize labels without restructuring the DAG. Update active roster/provenance/communications and counts: 9 total, 6 mapped, unmapped Antigravity/OpenCode/Hermes. Fix retained harness rows with stale Cursor/Grok mascot fields and update Knowledge prose, docs and tests. Remove Cursor-only roster/comm/sample-run entries; retain non-roster task files/IDs/edges/gates. In demo-only data reassign `demo-t04` and `demo-i01` to Antigravity (their recorded verifier is already Antigravity; this is a fixture reassignment, not an attribution of live work). Keep paired demo labels consistent. In live data do not relabel a real assignment as a different harness or delete the record: show `Unavailable harness` for retired Cursor attribution, without a sprite or selector option. Add one recorded incoming-payload test covering this. Review changed fleet filter counts from the fixture, not just the total. Verify no missing sprite assets or stale ten-harness copy, all nine names and four statuses per matrix, and no lost task/widget/test IDs outside the explicit Cursor exceptions.

### B6 — Pickup, authority, role sequencing and repair/owner stops contradict one another

Root is the integration owner; Engineer alone edits product code, Verifier independently proves behavior, Designer checks actual app captures, Root performs Eye 2 and merges. Authority: active host/tool policy and explicit owner authorization first; canonical OWNER decisions for product intent; this plan for E0–E8 and Z adaptations; OLD only for its protected constraints, CI pattern, eye checklist and Z rubric, as revised here. Code establishes facts, not new product decisions. Do not execute OLD G0–R6, K, D1–D7, mock design, Midjourney handoff, pixel parity or per-merge owner approvals. No report-only/product promise is a pass. Use the existing app, primarily current Engine Map/Fleet/Overview and the named reels for visual cues; Designer may annotate actual screenshots and author checklists, not build mockups.

On pickup run preflight once: exact repo, local/remote refs, worktree status, authenticated GitHub PR/issue and squash permissions, actual available profiles/models and quota, authorized visual/perf lane, baseline checks and artifact read access. Historical SHA `bd53f795b7836dae2599698df4379af621da5f58` is a reference, not a requirement on resume. Unrelated dirty files: do not stash, reset or commit them; isolate clean work in an authorized checkout. Fresh E0 accepts only the two named plan files as intentional untracked inputs; commit exactly those on `ee/e0`, verify both changed paths and four checks on the exact PR SHA, squash, read back both files from merged main, close #16–#23 as not planned with the merged plan link, and create E1–E8 issues once using stable phase labels/titles. E0 is docs-only: no product eye, screenshot or perf gate. Read back exact issues/PR and record them. #24 stays open for Z.

Continue `E0 → E1 → E2 → E3 → E4 → E5 → E6 → E7 → E8 → Z`, serially on latest merged predecessor. Exactly one delegated child running at a time and one repo writer. For each product PR Root records base SHA, capture matrix and the acceptance checklist; Engineer posts a single PR; CI passes on its exact head; fresh Code Verifier and Eye 1 review serially; Root (different model from Eye 1 and implementation) rechecks flagged tiles plus a deterministic SHA-seeded 25% of clean tiles and records reviewed IDs. Only Root squashes, records merge SHA and exact comment links, sends the before/after, and reads back the log row. A new head invalidates old check labels; rerun affected gates and require final receipts all bound to the final SHA. Configure profile routes using the currently supported native mechanism, verify provider/model from actual child result, and try one authorized equivalent route for 429/outage, no silent downgrade and no unrelated CLI/REST/MCP spelunking. If not available, report the missing capability. Keep each tool call <120 s; split checks and use only authorized job supervision, never unattended background delegates or a busy wait.

Record a durable checkpoint after each transition: phase, issue/PR, base/head/merge SHA, gate evidence paths, repair count, pending dependencies, and E1 delivery timestamp. Resume at the first missing read-back gate; do not recreate issues, PRs, completed merges, or reset counters. An initial review plus at most two targeted repair attempts is allowed; capture the failing criterion/command/output each time. Exhaustion marks that phase FAILED, blocks declared dependents and closes the current autonomous run if no independent work remains; bring the packet to Aayan once, no re-dispatch loop. Stop only for a new owner decision, concrete unavailable prerequisite after one authorized alternative, exhausted work as above, explicit stop, or the E1/Z boundaries below.

As soon as E1 merges, deliver its stills, record the UTC delivery time and start E2 on merged main. E3 requires E2 merged and either a recorded owner reaction with no outstanding E1 changes, or 12 hours from delivery with no reply. If owner requests an E1 fix before E3, merge and verify the follow-up before E3. If the gate remains closed after E2, persist `WAITING-ON-AAYAN` with the exact reopen time, end the turn, and resume on a real reply or at/after that time via an already-authorized wake/new session, not polling. At Z deliver the walkthrough URL/command and checklist; record the human walkthrough separately as WAITING until observed, not as an engineer pass.

### S1 — E1 is too large for one undifferentiated brief; phases lack explicit touched surfaces

One product PR per station. E1 is one integration PR (`ee/e1`) with three ordered, individually testable commits, not three owner approvals or three public merges: (1) replace chrome and preserve actions, test IDs, keyboard, route and layout reservations; (2) add Solar assets, fallbacks and arbiter with the lifecycle/optics gates; (3) scope shared HUD skin to chrome and Life, then convert Life Today/Week/Goals including Quick Capture, charts and overlays. Only open/merge the product PR with all three integrated. Each packet has a checkpoint and targeted checks before starting the next. Audit every shell route for regression; only the shell and Life content are subject to full E1 layout cleanup, not acknowledged baseline defects inside other station content. Do not flip the global legacy Engine/App selector: use an explicit HUD scope for chrome and converted station roots, with station identity independent of renderer identity.

E3 School: Board, Calendar, Courses and existing Quick Look states; no new images/features. E4 Money: Stocks, Budget and Paper trade, with existing controls/chart interactions and values. E5 Fitness: Summary, Workouts and Trends, including chart labels. E6 Knowledge: Graph, Outline and Properties with reader/selection state. E7 Settings: all eight sidebar pages and existing aliases, switches and states; presentation/content labels only after E1 preference behavior is preserved. Each changes that station's CSS/markup and composition, not another station's widget/data or global behavior. E8: Overview Sun and Engine content sweep of Overview/Fleet/Pipelines/System/Workspaces; re-test Map/legacy fallback as a regression, not as a new redesign. Dependencies are serial as in the handoff; shared appearance issues are fixed by the first phase that introduces them, never by an unplanned separate theme pass.

### S2 — Optics aren't the Settings switches the plan implies; the new backdrop can strand real controls

Remove Apple wallpaper images and preloading in the same change that replaces the six station backgrounds, but retain the existing Engine sky/ambient layers needed by Map and Earth-backed tabs (extract/rename only if simpler). No new wallpaper picker: retain the Settings Wallpaper page as read-only and update Backdrop value/help and Stations footer to describe Solar and the rail. Keep command palette Theme and Crystal/Frosted/Solid functional. HUD stays dark; the existing Theme command may change token-controlled contrast/palette within that dark HUD, not restore Apple styling. Retain root attributes and storage aliases. Use the existing mode-dependent glass tokens to vary HUD fill/blur and explicitly honor both in-app and system reduced-transparency; keep contrasts and Earth-role toggle semantics (Map unchanged, other Earth-backed Engine tabs only; Sun Overview is not an Earth toggle target). Test visible/computed changes, not just `data-*` changes, plus persisted reload, OS reduced-motion, in-app motion switch and no stale wallpaper requests. E7 restyles these views; E1 owns preservation when it replaces wallpaper/glass, not E7.

### S3 — Eye-check is real, but its input/output and defect gate are not as assumed

Root publishes an explicit route/state × viewport manifest before coding: `/`/Life including Week/Goals and overlay states; six station base routes; Engine Map/Fleet/Pipelines/System/Overview/Workspaces; `/gallery` for shared sprite work; add each phase’s affected substates. E1: all shell routes for regression, Life substates for full sweep. E2: all sprite consumers plus gallery; E8: Engine routes including Overview and Map regression. Capture separately by base/head SHA in a local artifact directory. Use `cd web && env -u PYTHONPATH npm run eyecheck -- --url "$ROUTE_URL" --out "$OUT" --viewport "$VP" --name "$STATE"` against served base for `full.png`, then the same command for head with `--ref "$BASE_OUT/full.png"`; same browser, DSF 2, viewport, clock, data/preferences and explicit ready signal. For interaction-only states extend the unprotected capture helper or use a reviewed deterministic setup path. For new views without a meaningful baseline label `new-state` and require head-only crops, not fake references. Require nonempty `ruler.json`, `full.png`, manifest and populated compare tiles/ref/new when a baseline exists. Different dimensions or wrong route/renderer fail capture. Pixel similarity is informational only.

Apply OLD’s 12-class checklist to head crops with a scoped findings ledger: zero real overlaps, clipping, text <11 px or 1–3 px alignment misses in converted surfaces; zero new such defects elsewhere. Report raw `summary.totalNearMisses` and record each excluded hit with element IDs, before/head crop and justification (intentional overlay/scroll, heuristic false positive, or unchanged out-of-scope baseline). No undocumented exclusions and no tolerance changes to greenwash findings. Check chamfer cut and effective gap independently from rounded-corner metrics. Inspect open/toggled/focused states as well as default frames. Use a separate browser/journey check for actual motion/hover/freeze and browser console errors, page exceptions, failed requests, HTTP 4xx/5xx and CSP violations on normal paths. For deliberate fallback tests enumerate the one expected failure; other errors remain failures.

### S4 — Chamfer and color recipe can produce a false pass or dead CSS

Reuse `chamfer.module.css`; fix the cut cascade (use a fallback in the consuming CSS or explicitly higher-specificity size rules), then test computed small/medium/large/panel cuts in a real browser. Use CSS composition, not a mandatory `HudPanel` wrapper. For nested HUD surfaces use `max(4px, outer cut − padding)` as requested; test the active computed cut, including the floor, and inspect focus rings and positioned popovers for clipping. Avoid placing floating menus inside clipped nodes unless their existing portal remains outside. Scope planet accents and Geist/Mono to converted HUD roots and chrome; derive focus/selected colors from the active planet semantic token. Keep status tokens semantic and fixed and preserve the non-color status cues. Port the Engine back focus from `--apple-system-blue` in E1; move Knowledge-specific cyan consumers in E6; do not edit canonical/generated token outputs. Keep any Apple token used by Gallery/legacy variants; E8 deletes only demonstrated unused hand-authored tokens. Use at most three sibling explicit backdrop blurs per window, never nested, with no per-card blur; keep the fewer-blur baseline if sufficient.

Preserve actual CI pattern rules for all of `web/src` and `web/index.html`: no forbidden markup/eval tokens (including `outerHTML`, `insertAdjacentHTML`, `document.write` or comments containing banned strings), nor external HTTP(S) literals apart from the workflow's SVG namespace/loopback exemptions. Put source/licence links in public asset attribution docs. Stylelint forbids ID selectors in CSS and raw colors outside token CSS; apply semantic CSS/typed token values to new SVG/three scene configuration, not embedded TS color literals. No protected workflow changes.

### S5 — Reachability needs an explicit local gate and same-PR cleanup

Delete `MenuBar`/`Dock` TSX and CSS, remove unused `shell/index.ts` reexports, and replace their component tests with universal-chrome tests in E1, when the last production consumer is removed. Apply the same rule to Wallpaper once its lower-level surviving Engine sky layers are extracted. Do not remove shared `STATION_MENUS` while new controls use it. Every product phase runs `npm run check:src` and `npm run gen:tokens:check` separately from CI; require zero unresolved/nonliteral/unreachable edges. For vendor dynamic import follow the current Vite-ignore local string-constant idiom with a narrow typed seam/test injection; prove the built app's local vendor module and assets load, since the graph does not check them. Do not add an allowlist for a test-only chamfer helper; use the rule in the rendering path.

### S6 — Asset/fallback work and Z inputs lack a ready-or-stop line

E1 asset stage must end with a manifest for Sun + eight planets (and ring assets if used): shipped file, width/height, bytes, exact source, licence/attribution and modifications. Use verified public-domain assets first; accept CC BY 4.0 only with exact per-file attribution and redistribution permission. Maximum texture dimension 2048; limit combined shipped textures and fallback images to 12 MB decimal, measured from the production files. Generate focused fallback stills for six station targets and the Sun/full-system from the actual scene (same framing, no UI panels); keep local stills, not an external CDN or an alternate mock scene. Test real load, renderer construction failure, decode failure and context loss; retain navigation with a correctly focused static fallback. If no lawful complete asset set or an authorized capture lane exists after one bounded alternative, report the concrete blocker; do not ship placeholders or request new taste decisions.

Z updates all legacy journeys to the React route/selector contract and runs the headed budgets in B1 plus keyboard-only, reduced motion and 1280/1600/2560 widths per OLD. Use the existing `/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/Phases/P0-baseline-scorecard.md` for the baseline comparison; if that path is inaccessible on the authorized lane, report the limitation rather than fabricating a score. Use the existing eight-line rubric, ≥4 on each line, and report machine evidence separately from owner walkthrough. Z may not change product styling simply to green obsolete assertions.

### N1 — §3 baseline should distinguish snapshot, protected copies and historical counts

Review snapshot: local HEAD/main/origin-main refs at `bd53f795b7836dae2599698df4379af621da5f58`; two untracked Engine Everywhere documents; re-read live remote status before acting. The annotated `archive/pre-react` tag peels to `3a73983`. `ViewportShell` renders Wallpaper, persistent Earth, MenuBar, then `<main>` containing only StationSwitcher, then sibling EngineChrome, Dock, Spotlight, Athena and CommandPalette. Earth is visible on Engine, with dimming and conditional backdrop outside Map; do not confuse visibility with loop state. React logos live under `web/public/assets/harness-logos` (Hermes PNG); Grok mascot SVGs exist under root `assets/sprites/mascots` but not the referenced React public path. Existing thinking-orb PNGs are separately MIT licensed. Historical suite counts are context; record live results by SHA, without treating counts as required totals.

### N2 — Match phase aliases and name the actual local commands

This table is a summary of the executable phase/checkpoint contract, not a second dispatch policy. E0 Root verifies both exact paths from merged main, CI contexts `frontend`, `backend`, `protected-files`, `forbidden-patterns` on the corresponding PR head, and reads back issue IDs/state. Reuse repository-local scripts and live supported delegation skills. Missing optional skill aliases are not a reason to fail an otherwise proven capability; missing verifier or graphical evidence capability is a preflight stop.

## 10. Legacy root app removed (owner order, 2026-12-02) — WINS over §3, §5.8, §7 and §9 B1/B4/C-1

Aayan ordered the pre-React root app deleted ("delete the legacy one so we move on cleanly"). PR branch `chore/remove-legacy-root-app` does it:
- Root `index.html`, `js/`, `styles/`, root `vendor/` and duplicate root `assets/` are gone; unique assets moved under `web/public/`.
- `server.py` is an API-only bridge (non-`/api` paths return 404). The React app (`web/`, served by `start.sh`) is the only app.
- The canonical Earth is `web/public/js/earth.js`. Protected list (CI `protected-files`) = `server.py`, `web/public/js/earth.js`, `tests/test_bridge_host_static_security.py`, `tests/test_capture_security.py`; also never edit `tokens.json` or `.github/workflows/ci.yml`.
- `tests/interaction/mac/run.sh` now targets the React build (or `VETA_BASE_URL`), so it IS usable for headed journeys and the E1/E8/Z performance gates.
- C-1 is replaced: **Cursor is removed everywhere in the repo**, except `tokens.json` (protected; it feeds token generation).
- If that PR is not yet merged when you start, preflight finishes it (see the launch prompt's <pickup>).
