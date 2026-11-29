# VetaOS React Rebuild — Design-First Plan

> **Read this first if you're the new session.** These are Aayan's decisions from the 2026-11-28/29 session. Don't re-open them.
> 1. **Front end only.** Rebuild the UI in **React + TypeScript + Vite**, styled with **CSS Modules**. The back end (`server.py`, Python) **stays as it is**.
> 2. **The rewrite is part of the plan.** Every station is redesigned **and** rebuilt in one pass. Nothing is designed in the old code first.
> 3. **Design work comes first. Click and speed tests run once, at the end** (phase Z). Per phase, only run the cheap gates: typecheck, lint, unit tests and the build.
> 4. **One agent at a time.** Root (the session) checks every step. Don't fan out four phase teams again; that burned Codex, Claude, Cursor and Gemini quota in about 75 minutes with no verdicts.
> 5. **Organise cleanly:**
>    - one place for each thing;
>    - no `!important`;
>    - no patch-on-patch files (like the old `shell-v2.css` and `r18-*.css`);
>    - every colour and size comes from tokens.

**Goal:** a clean React + TypeScript front end that replaces `index.html` + `js/` + `styles/`, station by station, with Aayan approving each station's look before it's built.

**Architecture:**
- `web/` is a Vite app inside the existing repo.
- In development, Vite serves the UI and proxies `/api/*` to the unchanged `server.py` on `127.0.0.1:8474`.
- Production builds to `web/dist/`, which `server.py` serves as static files at `/web/dist/`.
- The old app at `/` keeps working until cutover (phase Z).

**Stack:**
- React 19, TypeScript (strict), Vite.
- CSS Modules, with design tokens as CSS custom properties.
- Vitest + React Testing Library for unit tests; ESLint + Prettier; Stylelint.
- three.js and uPlot, vendored. Reuse the files in `vendor/`.
- No component libraries. No Tailwind. No CDNs.

**Repo:** `/Users/aayan/code/vetaos-engine-design`.
- Main working branch: `design/wip-2026-11-27`.
- Do the new work on branch `react/rebuild` in worktree `/Users/aayan/code/vetaos-react` (`[CREATE]`).

## Design inputs (read before designing any station)
- **Owner's words** are the source of truth for taste. Quoted in `/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/Phases/PHASE-LEAD-BRIEF.md` under "Owner's words".
- **Baseline problems** per screen: `.../VetaOS Design/Phases/P0-baseline-scorecard.md`.
- **Already-decided designs**, to reuse as specs and not re-litigate:
  - `P1-change-list.md`: the shell. Dock variant A (clear Tahoe glass shelf with a specular rim, running dots and rich icons), the crossfade-scale station switch, and per-station menu bar words.
  - `P2-change-list.md`: Life. Includes the owner taste call: Week focus bars with a dashed 7.0 h target line.
  - `P3-change-list.md`: School. Board fades, distinct assignment pages, a dark-glass Quick Look, the Calendar agenda and the Courses grid.
  - `P5-change-list.md`: Money.
  - `P9-change-list.md`: Pipelines. Zero overlap from 1280 to 2560, names that wrap, and Esc closing the inspector.
- **Reference implementation**, to look at but not copy code from: branch `p1/shell` at `f0aa44a`. That's the current best old app: themed wallpaper visible through glass, no ghosting.
  - Branches `hvp/life-settings`, `hvp/school-fitness`, `hvp/money-knowledge` and `hvp/engine` hold unverified old-code experiments. Read them for ideas only. **Never merge them.**
- **Design system:** `DESIGN-SYSTEM.md` and `tokens.json`. Two looks share one spacing quantum:
  - **Apple stations** (Life, School, Fitness, Money, Knowledge, Settings): macOS Tahoe dark; the `-apple-system` font; rounded corners (6/10/12/16 px); Liquid Glass with the station's themed wallpaper visible through it; system blue as the only accent.
  - **Engine:** a dense HUD; Geist / Geist Mono; 45° chamfers; cyan `#6FE3FF` only for interactive things; no iOS blue.
- **Assets** to reuse:
  - `assets/generated/wallpapers/{life,school,fitness,money,knowledge,settings}.webp`
  - `assets/fonts/`, `assets/earth/`
  - `assets/generated/*.webp` (news and workout images)
  - `assets/hubble-backdrop.jpg`

## Global constraints
- **Never edit:** `server.py`, `js/earth.js`, `tests/test_bridge_host_static_security.py`, `tests/test_capture_security.py`.
- **Markup:** no `dangerouslySetInnerHTML`, `innerHTML` or `insertAdjacentHTML` in `web/`.
- **Styling:**
  - Every colour, radius, spacing, type size, blur and duration comes from `web/src/tokens/`.
  - No `!important`. Stylelint enforces both rules.
  - At most one `backdrop-filter` per window: no per-card blur and no nested blurs.
- **Type:** an 11 px minimum, anywhere.
- **Motion:** animate `transform` and `opacity` only; honour `prefers-reduced-motion`.
- **Data:**
  - Sample data is realistic and lives in `web/src/data/`, typed.
  - Numbers must agree across stations: the Money paper account equals the Life money widget.
  - No "DEMO" or "SAMPLE" badges.
- **Network:** no outbound requests except `/api/*`.

## Target layout `[CREATE]`
```
web/
  package.json  vite.config.ts  tsconfig.json  eslint.config.js  .stylelintrc.json  index.html
  src/
    main.tsx  App.tsx
    tokens/        tokens.css (generated from /tokens.json), apple.css, hud.css
    shell/         MenuBar, Dock, Wallpaper, StationWindow, StationSwitcher, useStation.ts
    components/    Card, Button, Switch, Segmented, List, GlassSurface, Chart (uPlot), QuickLook, Dialog
    stations/
      life/ school/ fitness/ money/ knowledge/ settings/   <Station>.tsx + <Station>.module.css + parts/
      engine/      Engine.tsx, EarthStage.tsx (wraps js/earth.js unchanged), map/ system/ pipelines/ fleet/ overview/
    data/          types.ts + one file per station + savant.ts (fetches /api/savant/snapshot)
  tests/           *.test.tsx (Vitest)
  scripts/         gen-tokens.ts, render.ts (Playwright stills on the Mac, headed Chrome)
```

## Per-phase gate (cheap; run on the Mac at the end of every phase)
- **Commands:** `cd web && npm run typecheck && npm run lint && npm run test && npm run build`. All must exit 0.
- **Stills:** `npm run render -- <routes>` writes 1440x900 and 1920x1080 PNGs to `web/.renders/<phase>/`, using headed Chrome, because headless Chrome on this Mac is GPU-starved: 22 fps idle versus 56 headed.
- **Look check:** Root inspects every still with `vision_analyze`.
- **Owner approval:** Aayan approves the stills before the phase is marked done.
- **Old suite:** `env -u PYTHONPATH uv run -q --with pytest python -m pytest -q tests/` still passes.

## Phases

### F0 — Housekeeping (Root, ~15 min)
- **Reference branch.** Merge `p1/shell` (`f0aa44a`) into `design/wip-2026-11-27`, so the reference app is on the main branch. Its speed is unverified, which is accepted; phase Z measures it.
- **Mac test scripts.** Move the Mac test runner into the repo, because the scratch folder is pruned after 24 h:
  - `~/.hermes/cache/scratch/vetaos-run/mac_journey.sh` → `tests/interaction/mac/run.sh`
  - `mac_gpu_shim.cjs` → `tests/interaction/mac/shim.cjs`
  - It uses `playwright-core` from `~/.hermes/cache/scratch/macpw`. Install it as a dev dependency of `web/` instead.
- **Stale worktrees.** Remove `vetaos-p1-options`, `vetaos-p1-shell` and the four `vetaos-hvp-*` worktrees with `git worktree remove`. **Keep their branches.**
- **New worktree.** Create the worktree `vetaos-react` on branch `react/rebuild`.
- **Done when:** `git worktree list` shows only the main checkout and `vetaos-react`, and the pytest suite is green.

### F1 — Scaffold + tooling (engineer)
- **Project:** Vite React-TS in `web/`, with strict TS, ESLint, Prettier, Stylelint and Vitest.
- **Stylelint rules:**
  - `declaration-no-important`;
  - the selector-specificity cap (`selector-max-id: 0`);
  - a custom rule or plugin that forbids raw colours outside `src/tokens/`.
- **Dev proxy:** `/api` → `http://127.0.0.1:8474`.
- **Inventory:** write `web/INVENTORY.md`, listing every screen, control and data field in the old `index.html`, `js/domains.js`, `js/tabs.js`, `js/pipelines.js` and `js/settings.js`. Map each one to its new component path. This is the checklist that nothing gets lost.
- **Done when:** the gate passes on an empty `App`, and `INVENTORY.md` covers all 7 stations.

### F2 — Tokens + shared components + gallery (engineer; Root designs)
- **Tokens:** `scripts/gen-tokens.ts` generates `tokens/tokens.css` from `/tokens.json`. That keeps `tests/test_design_system.py` meaningful. Apple and HUD token sets live in `apple.css` and `hud.css`.
- **Components:** Card, Button, Switch (a real macOS switch), Segmented (arrow keys work), List row, GlassSurface (the only element allowed `backdrop-filter`), Chart (a uPlot wrapper with 11 px tabular axis labels and units in the title), Dialog, and QuickLook.
- **Gallery:** a `/gallery` route shows every component in both looks.
- **Owner approves:** the gallery stills.

### F3 — Shell (engineer; spec = `P1-change-list.md`)
- **Parts:** MenuBar (per-station words), Dock (variant A, with magnify on hover), Wallpaper (per station), StationWindow (the shared glass tokens), and StationSwitcher.
- **Switching:** the crossfade-scale switch. The outgoing station fades to 0.97 scale over 160 ms; the incoming one goes from 1.03 to 1 over 260 ms.
- **Routing:** `?tab=` routing and keyboard support (Cmd-1…7, Esc).
- **Inactive stations are unmounted or `hidden`.** This removes by design both the old ghosting bug and the 60 fps hidden-Earth bug.
- **Owner approves:** stills of the empty shell for each station's wallpaper.

### S1–S6 — Stations, one at a time, in this order: Life, School, Fitness, Money, Knowledge, Settings
Each station runs the same loop:
1. **Design (Root, with an optional single designer agent).**
   - Write `web/design/<station>.md` with layout at 1440 and 1920, every element, type sizes, spacing and empty states.
   - Start from the change list if one exists (P2 Life, P3 School, P5 Money) and the baseline problems.
   - Fitness, Knowledge and Settings use the known inputs listed in `PHASE-LEAD-BRIEF`'s phase prompts, for example: Fitness "Weekly Move kcal" axis spacing; Knowledge reading width of about 680 px; Settings real switches.
2. **Show Aayan the design** with quick stills (a static React mock with real data) and get approval or changes. **Don't build the rest until he approves.**
3. **Build (engineer):** the full station in `stations/<station>/`, with typed data in `data/<station>.ts` and unit tests for its logic.
   - Examples: calendar day labels; history sorted newest first; Goals checkboxes persisting.
4. **Gate + Root look check + owner approves** the final stills.
- **School note:** use real images per assignment if `image_generate` is available. Otherwise use rich, distinct SVG pages, and say so.

### E1 — Engine (engineer; designs from P9 + the P8/P10 known inputs)
- **Earth:** `EarthStage` mounts the DOM `js/earth.js` expects (`#earth-stage`, `#earth-webgl-canvas`, `#earth-markers-layer`, `#earth-fallback`, `#earth-fallback-pins`) and drives it through `window.__vetaEngine`. Earth is paused while Engine is hidden. **`js/earth.js` is not edited.**
- **Order:** Pipelines/Workspaces first (the owner's top complaint: overlaps), then Map + System, then Fleet + Overview.
- **Gate states** come from one record in `data/engine.ts`, shared by Fleet, Overview and Pipelines.
- **Keep the HUD look.** Don't Apple-ify it.

### Z — Cutover, then all click and speed tests (Root; one session)
1. **Port the click journeys** in `tests/interaction/journeys/*.json` to the new `data-testid`s. Keep the same IDs where possible.
2. **Run them on the Mac** (`tests/interaction/mac/run.sh`) at 1440x900 and 1920x1080.
   - **Budget:** idle ≥ 58 fps; during clicks ≥ 50 fps, with no frame over 50 ms.
   - **Quiet machine first:** before measuring, check `uptime` and stop heavy jobs, or note them. Load was 15–23 on 8 cores on Nov 29, which made the numbers unreliable.
3. **Other checks:** keyboard-only pass, reduced-motion pass, and the widths 1280 / 1600 / 2560.
4. **Score:** the 8-line Human Rubric from the old plan (`.hermes/plans/2026-11-28-vetaos-human-verified-polish.md`) against `P0-baseline-scorecard.md`. Every line must be ≥ 4.
5. **Cutover:** make `/` load the React app. Since `server.py` can't be edited, either move the built `web/dist` to the repo root or have the old `index.html` redirect to `/web/dist/`. **Ask Aayan which.**
6. **Walkthrough:** Aayan's own walkthrough on his Mac.

## How to run a session (quota rules)
- **Check quota first:** `hermes quota status`. Gemini (AGY) was exhausted until about **2026-12-03**. The `engineer` profile's primary is AGY, so it falls back to grok or Codex until then.
- **One delegated agent at a time,** each with a complete, self-contained brief. Keep every tool call under 3 minutes. macOS has no `timeout` command.
- **Root verifies each phase itself** by running the gate and looking at the stills, before showing Aayan.
- **Record progress:** one line per phase in `/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/29-React-Rebuild-Log.md` `[CREATE]`.

## Phase table

| Phase | Owner | Deliverable | Check | Approval |
|---|---|---|---|---|
| F0 | Root | P1 merged; Mac runner in repo; worktrees cleaned | `git worktree list`; pytest green | — |
| F1 | engineer | `web/` scaffold; lint rules; `INVENTORY.md` | gate exits 0 | — |
| F2 | engineer | tokens + 9 components + `/gallery` | gate + stills | Aayan |
| F3 | engineer | Shell | gate + stills | Aayan |
| S1–S6 | Root design → engineer | one station per phase | gate + stills | Aayan, twice (design, then build) |
| E1 | engineer | Engine (3 parts) | gate + stills | Aayan |
| Z | Root | journeys, speed, rubric, cutover | Mac journeys meet the budget; rubric ≥ 4 | Aayan walkthrough |

**Start trigger:** in the new session, Aayan says "run the React rebuild plan". Root then begins at F0.
