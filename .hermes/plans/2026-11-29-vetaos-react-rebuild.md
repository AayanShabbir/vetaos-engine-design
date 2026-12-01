# VetaOS React Rebuild Plan (v2, living)

> **Read this first if you're the new session.** These are Aayan's decisions (2026-11-29). Don't re-open them.
> 1. **Order:** first switch the code to **React + TypeScript + Vite**, as a 1:1 port with no design changes. Organise and prune while doing it. **Design starts only after the switch is done.**
> 2. **Scope:** front end only. The back end (`server.py`, Python) stays as it is.
> 3. **Every phase has a designer, an engineer and an independent verifier.**
> 4. **Click and speed tests run once, at the end** (phase Z). Each phase still gets proper verification: stills, parity or spec checks, and CI.
> 5. **Work on GitHub, not locally.**
>    - One branch and one pull request per phase.
>    - GitHub Actions CI must be green.
>    - The verifier's report is posted on the PR.
>    - Root squash-merges.
>    - `main` is the only long-lived branch.
> 6. **Quota:** one agent at a time. Check `hermes quota status` before each phase. Never fan out phase teams; the four-team run on Nov 28 burned Codex, Claude, Cursor and Gemini quota in about 75 minutes with no verdicts.

**Goal:** VetaOS rebuilt as a clean React + TypeScript front end, then redesigned station by station, with every phase checked independently and merged through GitHub.

**Repo:** `https://github.com/AayanShabbir/vetaos-engine-design` (private).
- Local clone: `/Users/aayan/code/vetaos-engine-design`, branch `main` at `3083d32` or later. This includes the P1 shell work.
- The old branches are archived as `archive/*` tags on GitHub, for example `archive/p1-shell` and `archive/hvp-engine`. There are no other branches or worktrees.

**Stack:**
- React 19, TypeScript (`strict`), Vite.
- CSS Modules, with tokens as CSS custom properties.
- Vitest + React Testing Library; ESLint + Prettier + Stylelint.
- three.js and uPlot from `vendor/`.
- No Tailwind, no UI kits, no CDNs.

## Global constraints (every phase, every agent)
- **Never edit:** `server.py`, `js/earth.js`, `tests/test_bridge_host_static_security.py`, `tests/test_capture_security.py`. CI checks them.
- **Markup:** no `dangerouslySetInnerHTML`, `innerHTML` or `insertAdjacentHTML` in `web/`.
- **Styling:**
  - Colours, radii, spacing, type sizes, blur and durations come only from `web/src/tokens/`.
  - No `!important`. Stylelint enforces both rules.
  - At most one `backdrop-filter` per window: no per-card blur and no nested blurs.
- **Type:** an 11 px minimum.
- **Motion:** animate `transform` and `opacity` only; honour `prefers-reduced-motion`.
- **Two looks:**
  - **Apple stations** (Life, School, Fitness, Money, Knowledge, Settings): macOS Tahoe dark; `-apple-system`; radii 6/10/12/16; Liquid Glass with the themed wallpaper visible through it; system blue is the only accent.
  - **Engine:** a dense HUD; Geist / Geist Mono; 45° chamfers; cyan `#6FE3FF` only for interactive things; no iOS blue.
- **Data:** realistic, typed, in `web/src/data/`, and consistent across stations (the Money paper account equals the Life money widget). No DEMO/SAMPLE badges.
- **Network:** no outbound requests except `/api/*`.
- **Keep the existing `data-testid` values,** so the old click journeys can be ported in phase Z.

## Known facts that shape the plan (verified 2026-11-29)
- **`server.py` cannot serve a Vite build.**
  - Its static allowlist serves only `index.html`, `js/*.js|mjs`, `styles/*.css`, `assets/*.{css,woff,woff2,svg,png,jpg,jpeg,glb}`, `shaders/*.glsl` and three vendor files.
  - Probe results: `/web/dist/index.html` returns **404**.
  - **The current app is already partly broken through `server.py`:** `/assets/generated/wallpapers/life.webp` returns **403**, and `/vendor/uplot/uPlot.iife.min.js` returns **403**.
  - So development uses `vite` with `/api` proxied to `server.py --port 8474`. Production hosting is an **owner decision at R6**.
- **`js/earth.js`:**
  - It imports `../vendor/three.module.min.js` and `../vendor/OrbitControls.js`.
  - It expects the DOM ids `earth-stage`, `earth-webgl-canvas`, `earth-markers-layer`, `earth-fallback` and `earth-fallback-pins`.
  - It exposes `window.__vetaEngine`, which includes `simulateWebGLFallback(enable)`.
- **Headless Chrome on this Mac is GPU-starved:** 22 fps idle, versus 56 headed. Stills are fine headless, but anything timed runs headed (`tests/interaction/mac/run.sh`).

## Roles in every phase
| Role | Profile | Does | Never |
|---|---|---|---|
| Designer | `designer` | Writes the phase spec. Port phases: component breakdown, token mapping, parity checklist. Design phases: numbered visual spec plus mock stills. | Writes app code |
| Engineer | `engineer` | Implements on branch `rr/<phase>`, opens the PR with `gh pr create`, makes CI green | Grades its own work |
| Verifier | `verifier` | Fresh agent. Gets only the PR, the spec and the pass criteria. Checks independently, posts `VERIFY: PASS/FAIL` plus evidence as a PR comment with `gh pr comment` | Reads the engineer's notes; edits code |
| Root | session | Grooms each spec, writes complete briefs, re-runs CI locally, looks at the stills, gets owner approval, squash-merges | Skips the verifier |

- **Repairs:** at most 2 repair loops per phase. After that, Root brings the evidence to Aayan.
- **Lanes:** the `engineer` primary (AGY Gemini) is exhausted until about **2026-12-03** and falls back to grok or Codex. The `verifier` and `designer` use Codex. If a lane returns 429, **stop and ask Aayan**. Don't let the verifier silently fall onto the engineer's model.

## Pass criteria
- **Port phases (R):**
  - CI green.
  - Every `web/INVENTORY.md` item in scope is present and works on render, with its `data-testid`.
  - **Visual parity against the old app:** old (`/`) and new (dev server) stills of each route at 1440x900 and 1920x1080, with the same data.
    - **Pixel threshold:** ≤ 2% of pixels differ by more than 24 levels, with clock and animated regions masked.
    - **Differences:** each one beyond the threshold is listed and fixed, or justified as a deliberate bug fix named in the PR.
  - 0 console errors.
  - No design changes.
- **Design phases (D):**
  - CI green.
  - Every numbered spec item is checked against stills at 1280, 1440, 1920 and 2560.
  - Human Rubric **look lines** score ≥ 4 on every screen of the station:
    - H1 first impression;
    - H2 layout and spacing;
    - H3 type;
    - H6 consistency;
    - H7 Apple/HUD fidelity.

    Click and motion lines are scored in Z.
  - Aayan approved the mocks before the build, and the stills after.

## CI (`.github/workflows/ci.yml`, created in R1)
- **Front end:** `cd web && npm ci && npm run typecheck && npm run lint && npm run test && npm run build`
- **Back end:** `pip install pytest && pytest -q tests/`, which keeps the existing Python gates.
- **Protected files:** `git diff --exit-code origin/main -- server.py js/earth.js tests/test_bridge_host_static_security.py tests/test_capture_security.py`
- **Forbidden patterns:** `! grep -rnE "innerHTML|insertAdjacentHTML|dangerouslySetInnerHTML|!important" web/src`

## Design rules from Aayan's references (v2.2, binding on K, D1–D7 and their verifiers)
Source frames are in the vault at `VetaOS Design/Design Kit/References/`. Orion was excluded by Aayan.

**From the "10 Niche Design Hacks" reel** (theecommguy). Every rule is a token, a shared component default, or a lint/verifier check:
1. **Tabular numbers.** `font-variant-numeric: tabular-nums` on every number that changes or lines up in columns: money, KPIs, tables, clocks, axis labels.
2. **Optical centering.** Nudge icons whose shape is lopsided until they *look* centred, e.g. a play triangle moves about 1px right (`translateX(1px)`). This lives in the Icon component as a per-icon offset.
3. **Concentric radius.** Covered by the corner rule below.
4. **Alpha borders.** Borders are translucent (`rgba(255,255,255,.08–.14)` on dark), never a solid grey. That way they read correctly on any wallpaper.
5. **Layered shadows.** Elevation uses 2–3 stacked shadows (a tight contact shadow plus a soft wide one) from tokens `--shadow-1/2/3`. No single hard shadow.
6. **Balanced headlines.** `text-wrap: balance` on headings and `text-wrap: pretty` on body text.
7. **Origin-aware popovers.** Menus and popovers grow from the control that opened them (`transform-origin` set to the trigger side), not from their centre.
8. **Strong ease-out.** UI motion uses `--ease-out: cubic-bezier(.23, 1, .32, 1)`. There is no `ease-in` on entrances.
9. **Masked scroll edges.** Scrolling rows and lists fade at the edges with `mask-image: linear-gradient(...)` instead of a hard cut.
10. **Tactile buttons.** `:active { transform: scale(.97) }` with a quick ease-out, on every pressable thing.

**From the nested-corners reel** (Ariakit). This is a token function, `innerRadius()` in `web/src/tokens/radius.ts`, also documented in the kit:
- Let **gap** = border + padding between the outer and inner edges, **R** = the outer radius, and **own** = the inner element's natural radius.
- **Step 1, share the centre.** inner = R − gap. Count the border too: even 1px breaks it otherwise. Example: 12 − 1 − 4 = 7.
- **Step 2, the exception.** Subtraction only works for small gaps:
  - **gap ≤ R/2:** inner = R − gap (concentric).
  - **R/2 < gap ≤ R:** inner = R/2. It never goes below half the card's radius.
  - **R < gap < 2R:** blend linearly from R/2 up to *own*.
  - **gap ≥ 2R:** inner = *own*. It's far enough away to be its own shape.
- **Checks:** a unit test covers the four zones. The verifier measures 5 nested pairs per screen.

**From the Glassy Dashboard V57 reel** (code.xr). These are look references for the **Apple stations only**; the source code is not used.
- **Glass:** a warm photo wallpaper clearly visible behind heavy frosted panes; white text; large radii; thin bright alpha rim.
- **Layout patterns** become kit parts:
  - a **floating vertical icon rail** (a pill-shaped sidebar);
  - a **centred pill tab bar** with icon + label at the top of the window, used as each station's in-window tabs (e.g. Life: Today / Week / Goals);
  - a **three-pane layout** (list / detail / inspector);
  - **KPI cards** that lift 4–5 px on hover;
  - a **tinted project-card grid**;
  - a **pill segmented control** ("All / Unread").
- **Content switching:** content fades out to the bare wallpaper, then the next page fades in.
- **Blur rule, adjusted:** sibling panes may each have their own `backdrop-filter`, with at most 3 per window. Cards *inside* a pane never blur, and blurs never nest. Phase Z measures the cost. **Aayan can veto this** and keep one blur per window.
- **Not copied:** the Tailwind/Framer Motion stack. The plan stays on CSS Modules with CSS transitions.

## Phases

### G0 — GitHub + housekeeping
**Already done 2026-11-29 (Root):**
- P1 merged into `main`.
- 13 old branches archived as `archive/*` tags and pushed.
- All local branches and worktrees removed; `main` pushed.
- Mac runner saved in `tests/interaction/mac/`.

**Remaining:**
1. **Issues (Root).** One GitHub issue per phase below, with the pass criteria as a checklist. Labels: `port`, `design`, `final`.
2. **Prune (designer lists → engineer PR `rr/g0-prune` → verifier):**
   - Move `CHECKPOINT.md`, `HANDOFF-ANTIGRAVITY.md` and `.hermes/plans/2026-11-28-vetaos-human-verified-polish.md` into `docs/archive/`.
   - Untrack any `__pycache__/`.
   - Keep `README.md`, `DESIGN-SYSTEM.md`, `PROVENANCE.md`, `LICENSES` and `tokens.json`.
   - Rewrite `README.md`: what VetaOS is, how to run it, and the layout.
   - The designer also lists anything else that is dead: unreferenced assets, test files for removed features. Each one gets a reason.
3. **Verifier:**
   - the tree matches the list;
   - every `archive/*` tag resolves (`git rev-parse`);
   - pytest is green.

### R0 — Inventory (designer → verifier)
- **Designer:** `web/INVENTORY.md`. It covers every screen, panel, control, `data-testid`, JS-referenced `id`, data field and asset in the old `index.html`, `js/*.js`, `styles/*.css` and `gallery.html`. Group them by station (plus the shell and the Athena drawer), and map each to its target component path and `data/*.ts` field.
- **Verifier:** greps every `data-testid` and every `getElementById`/`querySelector` id in the old app. Each one must be in the inventory; missing = 0.

### R1 — Scaffold + CI (designer → engineer → verifier)
- **Designer:** the folder layout below, naming rules and lint rules.
- **Engineer:**
  - the Vite React-TS app in `web/`;
  - ESLint, Prettier, Stylelint (`declaration-no-important`, `selector-max-id: 0`, no raw colours outside `src/tokens`) and Vitest;
  - the dev proxy (`/api` → `127.0.0.1:8474`);
  - `web/scripts/render.ts`: Playwright stills of any route at given sizes, for the old or the new app;
  - `web/scripts/parity.ts`: masked old/new diff that reports % of pixels over 24 levels;
  - the CI workflow;
  - then turn on branch protection for `main` (PR + CI required) with `gh api repos/AayanShabbir/vetaos-engine-design/branches/main/protection`.
- **Verifier:**
  - CI passes on the PR;
  - a throwaway commit adding `!important` fails lint;
  - `render.ts` and `parity.ts` produce output on the old app;
  - branch protection is on (`gh api .../protection`).

```
web/src/
  main.tsx  App.tsx
  tokens/        tokens.css (generated from /tokens.json), apple.css, hud.css
  shell/         MenuBar, Dock, Wallpaper, StationWindow, StationSwitcher, useStation.ts
  components/    Card, Button, Switch, Segmented, ListRow, GlassSurface, Chart, Dialog, QuickLook
  stations/      life/ school/ fitness/ money/ knowledge/ settings/ engine/  (<Name>.tsx + <Name>.module.css + parts/)
  data/          types.ts, one file per station, savant.ts (/api/savant/snapshot)
```

### R2 — Tokens + shared components, ported 1:1
- **Designer:** maps the old CSS variables and repeated patterns to tokens and components.
- **Engineer:** builds the tokens, generated from `/tokens.json` so `tests/test_design_system.py` stays meaningful, plus the components and a `/gallery` route.
- **Verifier:** checks gallery parity against the old `gallery.html`.

### R3 — Shell, ported 1:1
- **Scope:** MenuBar, Dock (variant A, magnify), Wallpaper, StationWindow glass, the crossfade-scale switch (out: 0.97 scale over 160 ms; in: 1.03 → 1 over 260 ms), `?tab=` routing and keyboard.
- **Inactive stations are unmounted.** The Engine Earth is paused while hidden.
- **Verifier:** shell parity on all 7 `?tab=` routes.

### R4 — Stations, ported 1:1 (one PR each, in order: Life, School, Fitness, Money, Knowledge, Settings)
- **Each PR:** the designer writes a parity checklist from the inventory, the engineer ports the station from current `main`, and the verifier checks parity.

### R5 — Engine, ported 1:1 (three PRs: Pipelines + Workspaces, Map + System with `EarthStage`, Fleet + Overview)
- **`EarthStage`** renders the DOM ids `js/earth.js` expects and drives it through `window.__vetaEngine`. `js/earth.js` stays byte-identical.
- **Verifier:** parity, the textured Earth renders and resumes after leaving and re-entering Engine, and 0 console errors.

### R6 — Switch over + prune old code
1. **Owner decision (Root asks Aayan): how to host the build.** `server.py` can't serve it. Options:
   - (a) Serve `web/dist` statically and keep `server.py` only for `/api`.
   - (b) Emit the build into `server.py`'s allowed layout. This needs the `.webp` images converted to PNG or JPG.
   - (c) Aayan allows a small `server.py` allowlist change.
2. **Engineer:**
   - tags the last old-app commit `archive/pre-react`;
   - makes the React app the app;
   - deletes the old `js/` (except `earth.js`), `styles/` and `gallery.html`;
   - updates the Python tests that read old files.
3. **Verifier:**
   - all 15 routes render with parity;
   - CI green;
   - a script confirms every file in `web/src` is imported (no dead files).

### K — Design kit in Penpot, saved to the vault (designer → engineer → verifier; Aayan approves)
This is a reusable design scheme: sample tabs, sidebars and other parts, in exactly two styles. Every later design phase builds its mocks from it.
- **Where:** Penpot 2.18 on the rig (`thedon:~/penpot/docker-compose.yaml`, `PENPOT_PUBLIC_URI=http://127.0.0.1:9001`, the `penpot-mcp` container with `enable-mcp`).
- **Step 0 (Root):**
  - **Start it.** On 2026-11-29 all 8 Penpot containers were *stopped*, exited about 01:20. Ask Aayan before starting them with `ssh thedon 'cd ~/penpot && docker compose up -d'`.
  - **Reach it.** From the Mac, use `ssh -N -L 9001:127.0.0.1:9001 thedon`. The Savant tunnel doesn't cover port 9001.
  - **Prove the agent route.** Confirm how agents drive Penpot (the Penpot MCP server, or a browser on the Penpot UI) and that one test shape can be created and exported. If neither works, stop and report.
- **Two libraries** in one Penpot project, `VetaOS Design Kit`. Both use colours, type, radii and spacing imported from `/tokens.json` as Penpot design tokens, so they match the code.
  1. **Apple:** made to look like macOS Tahoe dark.
     - window with title bar and traffic lights;
     - **sidebar**: source list with sections, icons, selected and hover states;
     - **tabs**: segmented control, toolbar tabs, and tab bar;
     - toolbar and search field;
     - list rows with disclosure and switches;
     - grouped settings rows;
     - cards and Liquid Glass panel;
     - buttons: primary, secondary, destructive, borderless;
     - switch, checkbox, stepper, slider;
     - popover, sheet/dialog, Quick Look frame;
     - menu bar, Dock, and empty states.
  2. **Engine HUD:** taken from the current Engine sci-fi look: Geist / Geist Mono, 45° chamfers, `#6FE3FF`, rim and glass.
     - chamfered panel and inspector drawer;
     - **sidebar**: roster with status glyphs;
     - **tabs**: HUD tab strip and capsule nav;
     - buttons and toggles;
     - status chips (the four three-cue states);
     - data table, chart frame with axis, and KPI tile;
     - console log and the top capsule.
  - **Sample screens:** each library also gets 3 sample screens built only from its parts, for example a sidebar + tabs + content layout, a settings-style screen, and a dashboard.
- **Save to Obsidian (engineer):** `/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/Design Kit/` `[CREATE]`:
  - `Apple/` and `Engine/`, with one note per component (`<Component>.md`). Each note holds the image, when to use it, its states, the tokens used, and do/don't.
  - Each component image exported as PNG (2x) and SVG.
  - `Samples/` with the sample screens.
  - `Design Kit.md`, an index with all images embedded.
  - `VetaOS-Design-Kit.penpot`: the exported Penpot file, as a backup so the kit can be reopened.
- **Verifier:**
  - every listed component exists, with all its states;
  - colours and sizes match `tokens.json` (sample at least 20 values);
  - nothing is under 11 px;
  - Apple parts use no cyan and Engine parts use no iOS blue;
  - every note's image link resolves in the vault;
  - the `.penpot` file re-imports into Penpot.
- **Owner:** Aayan approves the kit images before D1 starts.
- **References + rules (designer, before drawing):**
  - read `Design Kit/References/` and the "Design rules from Aayan's references" section;
  - spend at most 30 minutes checking Apple's current Human Interface Guidelines on Liquid Glass and concentric shapes;
  - write `Design Kit/Rules.md`, with one note per rule, each showing a before/after image.
- **Kit additions:** the Apple library also gets a floating icon rail, a pill tab bar, a three-pane layout, a KPI card with hover lift, and a tinted card grid.
- **Verifier, extra checks:**
  - nested radii follow `innerRadius()`;
  - numbers use tabular figures;
  - borders are alpha;
  - shadows are layered;
  - no hard-cut scroll edges.
- **When:** after R6 and before D1. K touches no app code, so it can also run while waiting on CI or quota.

### D1–D7 — Design, one station per PR (Life, School, Fitness, Money, Knowledge, Settings, Engine)
Each station runs this loop:
1. **Designer:** writes `docs/design/<station>.md` with numbered items. Mock stills at 1440 and 1920 are **made in Penpot from the K kit**, and exported to the vault at `Design Kit/Stations/<station>/`. Any new part a station needs is added to the kit first.
   - **Inputs:**
     - the owner's words (`/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/Phases/PHASE-LEAD-BRIEF.md`);
     - `P0-baseline-scorecard.md`;
     - the change lists P1 (shell), P2 (Life), P3 (School), P5 (Money) and P9 (Pipelines) in that `Phases/` folder.
   - **Ideas only:** the `archive/hvp-*` tags.
2. **Root shows Aayan the mocks.** Build only after he approves.
3. **Engineer:** builds the station.
4. **Verifier:** checks the design pass criteria.
5. **Root shows Aayan the final stills,** then merges.

**Fixed per-station inputs:**

| Station | Inputs |
|---|---|
| Fitness | Weekly Move kcal axis spacing |
| Knowledge | Reading width about 680 px |
| Settings | Real switches, no dead controls |
| School | Images per assignment (via `image_generate` if available; otherwise rich SVG, stated) |
| Engine | Fix overlaps first (Pipelines/Workspaces), then Map and System, then Fleet and Overview. Gate states come from one record. The HUD look stays. |

### Z — Final: click and speed tests + walkthrough (engineer ports → verifier runs)
1. **Port the journeys** in `tests/interaction/journeys/*.json` to the React app. The `data-testid`s were kept.
2. **Run them on the Mac,** headed, with `tests/interaction/mac/run.sh`, at 1440x900 and 1920x1080.
   - **Quiet machine first:** measure only when `uptime` load is under about 4, and record the load.
   - **Budget:** idle ≥ 58 fps; during clicks ≥ 50 fps with no frame over 50 ms.
3. **Other passes:** keyboard-only, reduced motion, and widths 1280 / 1600 / 2560.
4. **Score:** the full 8-line rubric (`docs/archive/2026-11-28-vetaos-human-verified-polish.md`) against `P0-baseline-scorecard.md`. Every line must be ≥ 4.
5. **Walkthrough:** Aayan's own walkthrough.

## Phase table

| Phase | Designer | Engineer | Verifier check | Branch | Owner |
|---|---|---|---|---|---|
| G0 | prune list | prune PR | tags intact, tree, pytest | `rr/g0-prune` | — |
| R0 | INVENTORY.md | — | 0 missing ids | `rr/r0-inventory` | — |
| R1 | layout + lint rules | scaffold, CI, render/parity, protection | CI, lint catches `!important`, protection on | `rr/r1-scaffold` | — |
| R2 | token map | tokens + components | gallery parity | `rr/r2-tokens` | — |
| R3 | shell checklist | shell | 7-route parity | `rr/r3-shell` | — |
| R4 ×6 | station checklist | station port | station parity | `rr/r4-<station>` | — |
| R5 ×3 | Engine checklist | Engine port | parity, Earth resumes | `rr/r5-<part>` | — |
| R6 | — | switch over + delete old | 15 routes, parity, no dead files | `rr/r6-cutover` | hosting choice |
| K | Penpot kit (Apple + Engine) | vault export + notes | parts, tokens, 11 px, links, `.penpot` re-imports | — (vault) | kit images |
| D1–D7 | spec + Penpot mocks | build | spec items + look rubric ≥ 4 | `rr/d-<station>` | mocks + finals |
| Z | — | journey port | clicks, speed, rubric ≥ 4 | `rr/z-final` | walkthrough |

**Start trigger:** in a new session, say **"run the React rebuild plan"**. Root starts at G0's remaining step 1.

## Change log
- **v1 (`7106ba5`):** design and rebuild together; local only; Root-only checks.
- **v2:**
  - port first, then design;
  - designer, engineer and verifier on every phase;
  - GitHub PRs plus CI and branch protection;
  - pruning built in (G0, R6);
  - fixed the false assumption that `server.py` could host the build;
  - recorded the existing 403s on wallpapers and uPlot;
  - repo cleaned: 16 branches and 6 worktrees reduced to `main` plus `archive/*` tags.
- **v2.2:** added the design rules taken from Aayan's three reels (10 hacks, nested corners, glass dashboard) as tokens, kit parts and verifier checks. The blur rule is relaxed to at most 3 sibling panes, subject to Aayan's veto. The structure is unchanged.
- **v2.1:** added phase K, a Penpot design kit on the rig with two libraries (Apple, Engine HUD) plus sample screens, saved to the vault. D-phase mocks are built from it.
