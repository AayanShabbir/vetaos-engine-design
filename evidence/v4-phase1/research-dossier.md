# VetaOS V4 — Phase 1 Research Dossier: Apple HD Unified & Liquid Glass Blueprint

- **Status:** Phase 1 Research Deliverable (Canonical Input for Phase 1.2 `VETAOS-UNIFIED-DESIGN-SYSTEM.md` & `designer`)
- **Target Repo / Branch:** `/Users/aayan/code/vetaos-engine-design` (`v4-apple-hd-unified`) `[CITE:1]`
- **Authority:** Grounded in owner feedback, Apple HIG 2025/2026 Liquid Glass & navigation guidelines `[CITE:2][CITE:3][CITE:4][CITE:5]`, VetaVault Engine specs `[CITE:6][CITE:7][CITE:8][CITE:9]`, `vetaos-facade` contract `[CITE:10]`, Pencil `Vetaos.pen` research boards `[CITE:11]`, and live V3 code/bridge verification `[CITE:12][CITE:13]`.

---

## Executive Synthesis: Why V3 Felt Fragmented & How V4 Unifies It

V3 (`v3-orbital-earth`) achieved strong 3D Orbital Earth craft and strict truth/accessibility hygiene `[CITE:14][CITE:15]`, yet still feels like **two stitched-together pages** rather than a single operating system:
1. **Disconnected navigation mental model:** `#v3-topbar` only offers two anchor links (`Orbital view`, `Project pipelines`) that scroll a long document `[CITE:12]`, causing the Orbital stage and the Pipelines workspace to look like separate sites, while `1440×900` viewports require explicit `scroll-margin-top` workarounds `[CITE:13][CITE:16]`.
2. **Boxed SaaS pipeline layout:** `#section-pipelines` drops from a full-bleed 3D spatial hero onto an opaque `#080b12` void containing a rigid 3-column grid (`.pipeline-workspace-grid`: `300px` workspace box + center box + `336px` inspector box) with flat rectangular borders and four rigid stage columns `[CITE:12][CITE:16][CITE:17]`.
3. **Smoked glass without true Apple Liquid Glass optics:** V3 uses uniform dark `rgba(12, 16, 24, 0.74)` boxes with subtle `0.11` top highlight `[CITE:15]`, lacking layered refraction/lensing, asymmetric specular rims, concentric nested corner geometry, and unified floating tab-and-command ergonomics `[CITE:2][CITE:18][CITE:19]`.

**V4 Strategic Pivot ("Savant Uniformity"):** Every destination (`Orbital`, `Pipelines`, `Fleet`, `Overview`, `Knowledge`, `System`) lives inside **one viewport-locked spatial OS shell** with a shared full-bleed ambient backdrop extending beneath floating Liquid Glass navigation chrome `[CITE:4][CITE:18]`, one shared `⌘K` command ornament `[CITE:10][CITE:20]`, one shared concentric geometry and typography scale `[CITE:8][CITE:21]`, one shared slide-in contextual inspector `[CITE:9][CITE:10]`, and one shared truth-badge grammar `[CITE:10][CITE:13]`.

---

## 1. Apple HIG Liquid Glass Optical Specification for Web CSS

### 1.1 Two-Tier Material Hierarchy (Strict Separation Law)
Apple HIG (2025/2026) draws a hard architectural line between **Liquid Glass** and **Standard Materials** `[CITE:2][CITE:22]`:
- **Liquid Glass = Functional Navigation & Control Layer ONLY:** Reserved strictly for floating chrome that hovers above content—top command capsule, floating navigation rail/tab bar, segmented switcher pill, floating canvas toolbars/zoom ornaments, active lens/selection indicators, and modal command palette `[CITE:2][CITE:10][CITE:18]`.
- **Standard Frosted / Recessed Materials = Content Layer:** Used for reading panes, inspector drawers, task lists, and cards beneath the navigation layer `[CITE:2][CITE:10]`. **Never put Liquid Glass on content backgrounds and never stack glass inside glass** (`backdrop-filter` inside another `backdrop-filter` or `opacity < 1` creates a new CSS Backdrop Root that blanks out inner blur) `[CITE:2][CITE:23]`.
- **Two Apple Liquid Glass Variants:**
  - **`regular` (Default for VetaOS chrome with text):** Blurs and adapts luminosity for legible labels in navigation bars, floating rails, and inspector shells `[CITE:2]`.
  - **`clear` (Media/Earth-overlaid controls only):** Highly translucent for floating controls directly over rich media (the 3D WebGL Earth or full-bleed aurora); Apple recommends a `35%` dark dimming backing only over bright media, skipping double-dimming over already-dark space backdrops `[CITE:2][CITE:22]`.
- **Scroll-Edge Effects:** Instead of heavy opaque header bars or hard dividing borders, floating glass bars use a progressive soft fade/blur edge (`soft` for floating overlays, `hard` for dense pinned text headers) so scrolling content dissolves cleanly underneath `[CITE:2][CITE:18][CITE:24]`.

### 1.2 Five-Layer Optical CSS & Progressive Refraction Recipe
Because `backdrop-filter: url(#svg-filter)` renders only in **Chromium** (WebKit bug `245510` remains open and Firefox ignores/fails silently on `feDisplacementMap` inside `backdrop-filter`), and `@supports (backdrop-filter: url(#x))` falsely passes grammar checks in browsers that draw nothing `[CITE:23][CITE:25]`, V4 **must** implement the three-tier progressive CSS architecture below:

| Tier | Target | Optical Behavior | Mechanism |
|---|---|---|---|
| **Tier 0** | Baseline / `Reduce Transparency` / `Increase Contrast` | High-contrast solid dark obsidian panel, zero blur cost | Solid `--glass-solid-bg` + crisp 1px border `[CITE:15][CITE:23]` |
| **Tier 1** | All modern browsers (Safari 18+, Firefox 103+, Chromium 76+) | Frosted saturation + 5-layer asymmetric specular rim & diagonal sheen | `@supports (backdrop-filter: blur(1px))` + `-webkit-backdrop-filter` `[CITE:23][CITE:25]` |
| **Tier 2** | Chromium Desktop (gated by JS `navigator.userAgentData`, disabled under a11y flags) | True edge-bending optical refraction lens | Separate `.is-refracting` class adding `backdrop-filter: url(#v4-lg-refract) ...` `[CITE:23][CITE:25]` |

**Critical Safari Safety Rule:** Never place `url(#v4-lg-refract)` inside the same `backdrop-filter` declaration as `blur()`; Safari drops the entire property if any part is unsupported `[CITE:25]`.

#### Concrete Token & CSS Architecture (Zero Raw Hex in `engine.css`)
Aligning Apple HIG dark system colors (`#0091FF` primary blue, `#FF9230`/`#FF9220` amber-orange, `#30D158` green, `#FF4245` red, zero magenta/purple chrome) `[CITE:8][CITE:26]`, Meniscus dark glass opacities (`#121218` @ `0.40` thick / `0.30` regular / `0.22` thin; `1.45`–`1.65` saturation) `[CITE:8]`, and `test_v4_gates.py` token requirements (`--glass-liquid`, `--glass-specular`, `--apple-blue` `#0091ff`, zero raw hex/rgb literals in `styles/engine.css`) `[CITE:13]`:

```css
/* styles/tokens.css — V4 Apple HD Liquid Glass Optical Tokens (Verified Design Target) */
:root {
  /* Apple HIG Dark System Chrome Palette (Zero magenta / zero purple chrome) */
  --apple-blue: #0091ff;
  --apple-blue-soft: rgba(0, 145, 255, 0.16);
  --apple-blue-border: rgba(0, 145, 255, 0.48);
  --apple-amber: #ff9220;            /* HIG Dark Orange #FF9230 / Engine V3 #FF9220 */
  --apple-amber-soft: rgba(255, 146, 32, 0.16);
  --apple-amber-border: rgba(255, 146, 32, 0.52);
  --status-live: #30d158;            /* HIG Dark Green */
  --status-danger: #ff4245;          /* HIG Dark Red */

  /* Deep Space + Aurora Field (Never flat #000 or landscape photos) */
  --bg-void: #041929;
  --bg-obsidian: #07090e;
  --bg-aurora-field:
    radial-gradient(120% 70% at 50% -10%, rgba(11, 76, 84, 0.55) 0%, transparent 60%),
    radial-gradient(60% 50% at 85% 20%, rgba(51, 35, 98, 0.24) 0%, transparent 65%),
    radial-gradient(circle at 50% 48%, #0a283b 0%, #07090e 72%);

  /* Tiered Material Fills (Heavier never sits inside lighter) */
  --glass-liquid: rgba(18, 22, 32, 0.46);         /* Floating nav, command bar, active lens */
  --glass-liquid-clear: rgba(14, 18, 28, 0.28);   /* Over rich 3D Earth media */
  --glass-frosted-thick: rgba(14, 18, 26, 0.72);  /* Primary inspector / roster containers */
  --glass-frosted-regular: rgba(14, 18, 26, 0.58);/* Content cards / lists */
  --glass-recessed: rgba(9, 12, 18, 0.84);        /* Inner recessed wells */
  --glass-solid-fallback: #0b0f17;                /* Tier 0 / Reduce Transparency */

  /* Specular Rim + Inner Key Light + Ambient Lift */
  --glass-specular: rgba(255, 255, 255, 0.58);    /* Top edge key highlight (~2x flanks) */
  --glass-specular-flank: rgba(255, 255, 255, 0.16);
  --glass-specular-bottom: rgba(255, 255, 255, 0.24);
  --glass-hairline: rgba(255, 255, 255, 0.14);
  --glass-sheen: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.22) 0%,
    rgba(255, 255, 255, 0.04) 30%,
    transparent 58%
  );

  /* Optical Blur + Saturation (Keep blur <= 16-20px so backdrop color refracts) */
  --glass-filter-liquid: blur(14px) saturate(165%) brightness(1.08);
  --glass-filter-frosted: blur(20px) saturate(135%);

  /* Composite Shadow Stack */
  --glass-shadow-liquid:
    0 18px 42px rgba(0, 0, 0, 0.48),
    inset 0 1px 1px var(--glass-specular),
    inset 0 -1px 1px var(--glass-specular-bottom),
    inset 1px 0 1px var(--glass-specular-flank),
    inset -1px 0 1px var(--glass-specular-flank);
}
```

**Required Structural CSS Rules for `.v4-liquid-glass`:**
1. `position: relative; isolation: isolate;` — keeps the diagonal `::after` sheen (`z-index: -1`) inside the glass surface rather than bleeding behind the page or washing out text `[CITE:25]`.
2. **Never set `overflow: hidden` directly on the outer shadow-bearing glass shell** if it clips outer lift shadows; clip inner scroll regions with `border-radius: inherit` instead `[CITE:25]`.
3. **Group nearby glass pills** inside one shared glass container (Apple `NSGlassEffectContainerView` principle) rather than running 12 separate `backdrop-filter` passes on 12 adjacent buttons—cuts GPU compositor passes dramatically `[CITE:23][CITE:24]`.
4. **Animate `transform` and `opacity` only** on glass panels; never animate `backdrop-filter` blur radius or SVG displacement `scale` across hover states `[CITE:23]`.

### 1.3 Concentric Corner Geometry (`R_outer = R_inner + padding`)
Apple WWDC25 (`ConcentricRectangle` / `Meet Liquid Glass`) establishes **concentricity** as the structural rhythm uniting outer shells, inner cards, and pill controls `[CITE:21][CITE:27]`:
- **Mathematical Law:** Nested shapes must share a common curvature center:
  $$R_{\text{inner}} = \max(0,\; R_{\text{outer}} - P_{\text{inset}})$$
  Avoid equal radii on parent and child (creates "pinched" corners) or larger inner radii ("flared" corners) `[CITE:21][CITE:27]`.
- **Three Canonical V4 Shape Classes (8pt Grid Locked `[CITE:8][CITE:15]`):**
  1. **Floating Islands & Drawers (`--radius-island: 24px`):** `12px` inner padding yields `--radius-row: 12px` (`24 - 12 = 12px`, matching `ENGINE-V3-TOKENS.md` `[CITE:8]`). `16px` padding yields `8px` (`--radius-sm`) for nested list wells.
  2. **Capsules (`--radius-pill: 999px`, `R = H / 2`):** Top command ornament, bottom orbital bar, segmented mode switchers, and large/X-large primary buttons `[CITE:21][CITE:28]`.
  3. **Compact Desktop Controls (`--radius-sm: 8px`, `--radius-md: 12px`):** Apple WWDC25 (`356`) explicitly keeps mini/small/medium macOS desktop controls (inspector chips, compact buttons, filter rows) as rounded rectangles rather than capsules to maintain dense desktop legibility `[CITE:21][CITE:28]`.

### 1.4 Accessibility & Preference Degradation Rules
Verified against Apple HIG `Accessibility`, `Materials`, and `Motion` `[CITE:2][CITE:29][CITE:30]` plus MDN/Web specs `[CITE:23][CITE:25][CITE:31]`:
- **`Reduce Transparency` (`@media (prefers-reduced-transparency: reduce)` + explicit `[data-transparency="reduced"]` UI toggle):** Mandatory dual support because Safari does not yet support `@media (prefers-reduced-transparency)` `[CITE:23][CITE:25]`. Disables `backdrop-filter` and `.is-refracting`, raises surface fill to opaque `--glass-solid-fallback` (`>= 94%` opacity), and boosts hairline contrast `[CITE:23][CITE:25]`.
- **`Increase Contrast` (`@media (prefers-contrast: more)` + `[data-contrast="more"]`):** Disables glass blur, forces high-contrast opaque obsidian (`#04060a` / `#090c12`), raises border luminance to `>= 4.69:1` (`rgba(255,255,255,0.45+)`), locks primary text to `#ffffff` and secondary text to `>= 7:1` `[CITE:15][CITE:32]`.
- **`Reduced Motion` (`@media (prefers-reduced-motion: reduce)` + `[data-motion="reduced"]`):** Halts WebGL Earth/cloud drift, freezes orbital arc pulse and aurora shimmer, disables SVG turbulence animation, and replaces spatial spring translations with instant cuts or `<= 1ms` state updates `[CITE:14][CITE:25][CITE:29][CITE:30]`.
- **Contrast & Sizing Floors:**
  - Text `<= 17pt`: minimum `4.5:1` against *worst-case* underlying backdrop (not average) `[CITE:25][CITE:29]`. Note from `ENGINE-V3-TOKENS.md`: `0.66` white opacity failed `4.5:1` (`3.85–4.36:1`), so secondary text must stay `>= 0.72` white (`5.16:1`) or V3's `#bcc7d6` `[CITE:8][CITE:15]`.
  - Inactive UI outlines / tab borders: minimum `3:1` contrast (Pencil `Research · Tabs` `clpty` measured `35%` outline failing at `2.66:1`, solved by raising to `>= 55%` measuring `4.69:1`) `[CITE:32]`.
  - Functional text floor: `>= 12px` everywhere `[CITE:14]`.
  - Interactive hit targets: `>= 40px` (`--hit-target-min`, exceeding macOS `28×28pt` minimum) `[CITE:15][CITE:29]`.

---

## 2. Unified Tab Experience Blueprint (The "Savant Uniformity" Contract)

### 2.1 Why Tabs Must Be Real, Uniform OS Destinations
Synthesizing Apple HIG `Tab bars` & `Sidebars` `[CITE:3][CITE:4]`, Pencil `clpty` (`Research · Tabs`) `[CITE:32]`, Linear's 2026 UI refresh `[CITE:33]`, and `vetaos-facade` `[CITE:10]`:
- **Destinations, never actions:** Tabs switch persistent OS views while preserving each tab's internal selection, zoom/pan state, and scroll offset `[CITE:3]`. Never hide or disable an empty tab—explain empty/unavailable states inside the tab `[CITE:3]`.
- **W3C APG + Multi-Cue Selection:** Top-level tab list uses `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, roving `tabindex`, `ArrowLeft`/`ArrowRight` (or `Up`/`Down` in vertical rail) with wrap, `Home`/`End`, and **at least two simultaneous selection cues** (e.g., sliding Liquid Glass lens fill + `#0091ff` active rim/glow + crisp label weight/color shift) `[CITE:32]`.
- **Linear's "Don't compete for attention you haven't earned":** Navigation chrome sits slightly dimmer/recessed at rest so the active canvas (3D Earth, Spatial Pipeline DAG, Harness Showcase) commands primary visual focus `[CITE:33]`.

### 2.2 The Shared V4 Shell Anatomy (Identical Across All 6 Tabs)

```
┌───────────────────────────────────────────────────────────────────────────┐
│  [VetaOS Mark · Active Tab Title · Truth Pill]   [ ⌘K Command Lens ]  [A11y] │  <-- Floating Top Ornament (Compact, centered/aligned, never full-bleed bar)
├───────┬───────────────────────────────────────────────────┬───────────────┤
│       │                                                   │               │
│  [O]  │                                                   │  Contextual   │
│  [P]  │        FULL-BLEED SPATIAL STAGE / CANVAS          │  Inspector    │
│  [F]  │     (Orbital Earth · Spatial DAG · Fleet · ...)   │  Drawer       │
│  [H]  │                                                   │  (320-344px,  │
│  [K]  │   Backdrop extends edge-to-edge UNDER glass rail  │  collapsible, │
│  [S]  │                                                   │  frosted tier)│
│       │            [ Bottom Floating Ornament ]           │               │
└───────┴───────────────────────────────────────────────────┴───────────────┘
   ^-- Leading Floating Liquid Glass Rail (64px collapsed / 216px expanded)
```

1. **Viewport-Locked OS Frame (`.v4-viewport-shell`):**
   - `100vh` (`min-height: 720px`) stage container preventing V3's scroll-under-topbar clipping at `1440×900` (`tests/test_v4_gates.py` gate #7) `[CITE:13]`, with inner panes scrolling independently beneath soft scroll-edge masks (`scroll-margin-top` preserved for hash compatibility) `[CITE:13][CITE:24]`.
   - **Full-Bleed Ambient Field:** Deep `#041929`–`#07090e` radial aurora field (`--bg-aurora-field`) extends edge-to-edge underneath the floating rail and top ornament `[CITE:4][CITE:8][CITE:18]`.
2. **Unified Leading Floating Glass Rail (`#v4-nav-rail`):**
   - Floats `16px` from the left viewport edge (`--radius-island: 24px`, Liquid Glass Tier 1/2), hosting the **6 primary tabs** in fixed order:
     1. `Orbital` (`orbital`) — 3D Earth & geographic provenance
     2. `Pipelines` (`pipelines`) — Full-bleed Savant spatial DAG canvas
     3. `Fleet` (`fleet`) — 8-Harness gallery, sprites & capability matrix
     4. `Overview` (`overview`) — System command home & live snapshot summary
     5. `Knowledge` (`knowledge`) — Savant / Vault knowledge reader (`Preview`)
     6. `System` (`system`) — Material/a11y lab & bridge diagnostics (`Preview`)
   - Supports compact icon+micro-label or expandable pill rail (`[data-rail-expanded="true|false"]`), with single-word labels and monochrome SVG glyphs (`#0091ff` active lens) `[CITE:3][CITE:4]`. Synced bidirectionally with URL hash (`#orbital`, `#pipelines`, etc.) and `window.__vetaTabs` `[CITE:13]`.
3. **Unified Top-Edge Floating Command Ornament (`#v4-topbar`):**
   - Compact floating Liquid Glass groups (separated into logical pill clusters per Apple WWDC25 `NSToolbar` grouping `[CITE:24]`):
     - **Left Identity & Truth Pill:** VetaOS mark + Active Tab name + standardized **Truth Badge** (`Live · Savant Snapshot`, `Static Provenance`, `Preview · Shell`, `Simulated Demo`, or `Offline`).
     - **Center Command Lens Trigger (`#command-palette-trigger`):** `⌘K` pill (`Search tabs, harnesses, workspaces, commands…`) opening a centered Liquid Glass `<dialog>` (`#command-palette`) modeled on Linear/Raycast/`vetaos-facade` (`Navigation`, `Harnesses`, `Savant Workspaces`, `Accessibility & Modes` grouped listbox with `↑/↓/Enter/Esc`) `[CITE:10][CITE:20]`.
     - **Right Utility Cluster:** Compact icon/pill toggles for `Reduced Motion`, `High Contrast`, and `Reduce Transparency` (or accessibility popover), keeping total topbar width comfortably inside `1440px` without wrapping `[CITE:13][CITE:23]`.
4. **Shared Typography & 8pt Grid:**
   - Self-hosted SIL OFL 1.1 fonts already in `/assets/fonts/` (`Sora` display `500/600/700`, `IBM Plex Sans` UI `400/500/600`, `IBM Plex Mono` `400/500/600` with `tabular-nums`) `[CITE:15][CITE:34]`.
   - Unified type ramp (strictly `>= 12px` functional floor `[CITE:14]`): Display `32px` (`Sora 600`), Title `22px` (`Sora 600`), Heading `17px` (`Sora 600`), Subhead `15px` (`IBM Plex Sans 600`), Body `14px` (`IBM Plex Sans 400`), Control/Label `13px` (`IBM Plex Sans 500`), Telemetry/Badge/Mono `12px` (`IBM Plex Mono 500`, `tabular-nums`).
5. **Shared Contextual Inspector Drawer Pattern (`.v4-inspector`):**
   - Right-anchored frosted glass panel (`width: 336px` at `1920px`, `312px` at `1440px`, `--radius-island: 24px`, collapsible via `Hide`/`Show` toggle) `[CITE:15][CITE:24]`.
   - Shared internal rhythm across tabs: Identity Header -> `<dl class="inspector-dl">` key-value metadata rows -> Relations/Links -> Read-Only Action Footer (`disabled` dashed controls with lock icon + inline truth explanation: `"Read-only surface: no authorized write endpoint"`) `[CITE:12][CITE:15]`.
6. **Shared Truth Badge & 5-State Grammar:**
   - Every tab header and empty/error panel uses consistent inline SVG glyph + text badges `[CITE:10][CITE:15]`:
     - `Live` (`--status-live` `#30d158`): Verified `/api/savant/snapshot` or `/api/health` data.
     - `Provenance` (`--apple-blue` `#0091ff`): Verified local config/manifest (e.g., 8 harnesses).
     - `Preview` (`--apple-amber` `#ff9220`): Honest UI shell preview where live backend endpoints are not yet wired.
     - `Simulated` (`--apple-amber` `#ff9220`): Illustrative demo dataset (explicitly toggled).
     - `Unavailable / Offline / Error` (`--status-danger` `#ff4245`): Honest error state with retry action and zero fabricated fallback metrics.

---

## 3. Realistic Per-Tab Content & Visual Design Specs

> **Critical Provenance Guardrail:** Although `northstar-01/02/03.png` demonstrate the target Liquid Glass *optics and spatial layout* `[CITE:18][CITE:19][CITE:35]`, they contain AI-generated placeholder numbers (`1.42B events/day`, `99.98%`, `128 Active Agents`, `99.99% Uptime`) and fake macOS menu bars. V4 **must reject** all synthetic numbers and OS chrome, grounding every metric in live `/api/savant/snapshot` data (verified live on 2026-11-24: `28` workspaces, `9` open, `366` tasks, `29` dependency edges `[CITE:36]`) or verified local manifests `[CITE:16]`.

### 3.1 `Orbital` (3D Earth Observatory — Preserved Core, Upgraded Optics)
- **Role:** Spatial geographic grounding for the 8 harnesses over real WebGL Earth (`js/v3-earth.js`, Three.js + `assets/earth/*` + 2D SVG fallback preserved intact) `[CITE:12][CITE:13]`.
- **Upgrades over V3:**
  - Replace V3's flat smoked dock/inspector chrome with `.v4-liquid-glass` floating capsules and concentric `24px` -> `12px` nested harness rows `[CITE:8][CITE:25]`.
  - Keep the **Left Harness Dock** (`8` harnesses: `Claude`, `Codex`, `Gemini`, `xAI`, `Perplexity`, `DeepSeek`, `OpenCode`, `GrokBot`, `6 mapped · 2 local`), **Right Provenance Inspector**, and **Bottom Orbital Viewpoint Pill** (`Americas`, `Europe`, `Asia`, `Reset`, `- / +` zoom, `2 Local / Unmapped`) `[CITE:12][CITE:16]`.
  - Add subtle `⌘K` quick-jump and cross-tab `"Inspect in Fleet →"` / `"View Pipelines →"` contextual links inside the inspector `[CITE:9][CITE:10]`.
  - **Honest labeling:** Orbital arcs remain labeled `"Illustrative orbital arc (anchor only — no live traffic)"`, and telemetry remains `"Unavailable — no live collector wired"` `[CITE:12][CITE:16]`.

### 3.2 `Pipelines` (Sculptural Full-Bleed Spatial Flow Canvas — Replaces V3's 3-Column Boxes)
- **What Dies from V3:** The rigid `.pipeline-workspace-grid` (3 boxed panels side-by-side on flat `#080b12` with 4 rectangular stage boxes) `[CITE:12][CITE:15][CITE:17]`.
- **V4 Spatial Design (Inspired by `northstar-02-spatial-pipelines.png` `[CITE:19]` + React Flow/Archify `[CITE:11]` + `ENGINE-REFINEMENT-TABS-PIPELINE` `[CITE:7]`):**
  - **Full-Bleed Infinite Spatial Canvas (`100%` tab viewport):** Subtle deep-space dot-matrix grid with soft radial depth behind the graph `[CITE:19]`.
  - **Floating Top-Left Workspace & Mode Capsule:** Collapsible Liquid Glass pill displaying the active Savant workspace (defaulting to open workspaces with dependency edges: e.g., `AGY Bridge Refactor Completion` `45 tasks · 16 edges`, `Veta OS` `17 tasks · 4 edges`, `Savant Ecosystem` `92 tasks · 1 edge` `[CITE:36]`) + inline mode switcher (`Savant live` vs `Simulated demo`) + `Open` / `With edges` / `All` filters in a floating popover drawer (not a permanently wide 300px column) `[CITE:12][CITE:19]`.
  - **Sculptural DAG Nodes & Luminous Splines:**
    - Pill/rounded-capsule glass nodes (`24px` / `16px` radius) displaying concise status glyph, task title (2-line clamp), stage badge, and dependency count `[CITE:17][CITE:19]`.
    - **Directional semantic spline edges** (cubic Beziers in SVG): `#30d158` green for completed upstream flows, `#ff9220` amber with subtle directional glow for active/blocked critical paths, `#0091ff` blue for ready/selected focus paths, and low-opacity slate for downstream todo paths `[CITE:7][CITE:19][CITE:37]`.
    - **Zero-Edge Constellation Mode (Critical Honesty Rule):** When a Savant workspace has `0` dependency edges (e.g., `FRESH WAX`, `ChainForge`, `GrokBot`), do **not** draw fake splines; render an organized **radial/grouped spatial lane constellation** by status (`Blocked`, `Ready / In Progress`, `Todo`, `Done`) with an unobtrusive floating notice: `"No dependency edges recorded in Savant — grouped by task status"` `[CITE:16][CITE:17]`.
  - **Floating Bottom-Center Canvas Ornament:** Compact Liquid Glass pill with `Fit 0`, `− 100% +`, `Focus Connected` (`>24` task toggle), and keyboard hint tooltip (`Arrow` pan, `+/-` zoom, `Tab/Enter` inspect) `[CITE:12][CITE:19]`.
  - **Contextual Task Inspector (Right Slide-In):** Appears on node click (or stays docked/collapsible like `Orbital`), showing `task_id`, `workspace_id`, `status`, `priority`, `depends_on` clickable upstream chips, downstream `blocks` chips, `created_at`/`updated_at`, and read-only locked action footer `[CITE:12][CITE:19]`.
  - **Same-Origin Bridge Security Maintained:** Fetches `/api/savant/snapshot` only—never `:8090` and never `SAVANT_API_KEY` in client JS `[CITE:13][CITE:38]`.

### 3.3 `Fleet` (Apple HD Harness Gallery & Provenance Matrix)
- **Role:** Dedicated full-tab gallery elevating V3's 8 harnesses (`Claude`, `Codex`, `Gemini`, `xAI`, `Perplexity`, `DeepSeek`, `OpenCode`, `GrokBot`) into sculptural Apple HD islands `[CITE:9][CITE:16]`.
- **Visual Design & Content:**
  - Top **Hero Filter & Summary Strip:** Filter pills (`All · 8`, `Mapped · 6`, `Local · 2`, `Brand SVG · 4`) + live note `"Static harness manifest — runtime collector not wired"` `[CITE:16]`.
  - **2×4 / 4×2 Sculptural Island Grid:** Each harness card uses `.glass-frosted-regular` (`24px` radius, `16px` padding -> `12px` inner badge) featuring:
    - Animated/static MIT Thinking Orb sprite (`assets/sprites/orbs/*.png`) + brand SVG/monogram (`assets/sprites/brands/*.svg`) `[CITE:16]`.
    - Harness name, primary role, geographic chip (`San Francisco · HQ`, `London · HQ`, `Memphis · Facility`, `Hangzhou · HQ`, `Local · Unmapped`), and `Telemetry: Unavailable` badge `[CITE:16]`.
    - **Candidate Sprite Contract Preview:** Shows the 5 documented Engine sprite states (`Idle`, `Sprinting`, `Mitosis`, `Hazard`, `Focused` from `veta_engine/sanctum.py` `[CITE:11]`) as a clean segmented state indicator labeled `Contract · Simulated` `[CITE:9][CITE:11]`.
  - Clicking any card opens the shared right **Inspector Drawer** with full geographic provenance, local `.glb` / `.svg` asset inventory (`assets/models/*.glb` `[CITE:1]), and a one-click `"Locate on Orbital Earth →"` button that switches cleanly to `Orbital` with that harness selected `[CITE:9]`.

### 3.4 `Overview` (Unified OS Home & Live Snapshot Summary)
- **Role:** Calm, high-craft OS landing summary unifying live Savant state and fleet readiness in one glance (reinterpreting `northstar-03-unified-tabs.png` `[CITE:35]` with **100% real data**).
- **Realistic Content (Zero Fake Telemetry):**
  - **Asymmetric Hero Island (`.glass-frosted-thick`):** `"VetaOS Engine"` headline, live bridge status (`Connected to /api/savant/snapshot` or `Bridge Offline`), and quick-launch action pills (`Open Orbital Earth`, `Explore Spatial Pipelines`, `Open Command Lens ⌘K`) `[CITE:10][CITE:35]`.
  - **2×2 Real Telemetry Metric Grid (all `tabular-nums`, backed by `/api/savant/snapshot` + manifest):**
    1. `Workspaces`: **`28`** total (`9 open metadata`) `[CITE:36]` — *Source: `/api/savant/snapshot`*
    2. `Tracked Tasks`: **`366`** across workspaces `[CITE:36]` — *Source: `/api/savant/snapshot`*
    3. `Dependency Edges`: **`29`** recorded DAG links `[CITE:36]` — *Source: `/api/savant/snapshot`*
    4. `Configured Harnesses`: **`8`** (`6 mapped · 2 local`) `[CITE:16]` — *Source: Local Provenance Manifest*
  - **Active Pipeline Topology Strip (Bottom Wide Card):** Interactive horizontal mini-constellation of the top open Savant workspaces with edges (`AGY Bridge Refactor Completion` · 16 edges, `Veta OS` · 4 edges, `Savant Ecosystem` · 1 edge `[CITE:36]`); clicking any node jumps straight into `Pipelines` focused on that workspace.
  - **Future Telemetry Slots:** Any un-wired runtime signal (e.g., live token burn or latency) displays an explicit `Unavailable — collector not wired` chip rather than invented numbers `[CITE:9][CITE:16]`.

### 3.5 `Knowledge` (`Preview` — Savant & Vault Explorer Station)
- **Role:** Makes VetaOS feel like a complete desktop OS rather than a two-screen widget, adopting `vetaos-facade`'s `Knowledge` station pattern `[CITE:10]` under an explicit `Preview · Read-only` badge `[CITE:9]`.
- **Visual Design & Content:**
  - `.split-asymmetric` layout (`1.35fr / 0.85fr` `[CITE:10]`):
    - **Left Primary Reading Surface:** Searchable knowledge index + clean structured document reader displaying real VetaOS architectural briefs (e.g., `VetaOS Unified Design System`, `Apple HIG Liquid Glass Optics`, `Savant Read-Only Bridge Contract`) with crisp `14px`–`15px` `IBM Plex Sans` typography on `.glass-frosted-thick` (never transparent glass behind long-form text `[CITE:2][CITE:25]`).
    - **Right Context & Graph Panel:** Connected workspace tags (`Veta OS`, `Liquid Glass`, `Spatial DAG`), live Savant workspace context count (when bridge is up), and explicit banner: `"Preview station — live Savant KG write/search endpoint not exposed on read-only bridge"` `[CITE:9][CITE:38]`.

### 3.6 `System` (`Preview` — Liquid Glass Optical Lab & Bridge Diagnostics)
- **Role:** Unifies all runtime controls, accessibility modes, and bridge security transparency into one sleek Apple-Settings-inspired station (`Preview` badge where controls go beyond live bridge `/api/health`) `[CITE:10][CITE:38]`.
- **Realistic Content:**
  - **Optical & Accessibility Controls:** Live interactive switches for `Reduced Motion`, `High Contrast`, `Reduce Transparency` (showing live detected **Liquid Glass Render Tier**: `Tier 2 · Chromium SVG Refraction`, `Tier 1 · CSS Frosted + Specular`, or `Tier 0 · Solid Accessible`), and active `:root` token readout `[CITE:15][CITE:23]`.
  - **Bridge & Security Posture Card:** Live ping against `/api/health` and `/api/savant/snapshot`, displaying loopback bind (`127.0.0.1:8474`), allowed methods (`GET, HEAD` only), secret isolation (`SAVANT_API_KEY` server-side only, zero client exposure), and WebGL renderer status `[CITE:13][CITE:38]`.

---

## 4. Anti-Slop & Creativity Playbook

### 4.1 Banned V3 & Generic AI-Dashboard Anti-Patterns
1. **No flat multi-page scroll stitch:** Ban scrolling past a 100vh Earth to find an unstyled dark box section `[CITE:12][CITE:16]`. Use one unified viewport-locked tab shell `[CITE:13]`.
2. **No boxed 3-column SaaS grids for pipelines:** Ban rigid equal-column boxes and rectangular table wrappers for DAG workflows `[CITE:12][CITE:15]`.
3. **No equal 4-sided glowing borders or magenta/purple chrome:** Equal `1px` borders flatten glass into wireframe boxes `[CITE:25]`; `#D1145D`/`#681D8E`/`#A855F7` purple-magenta accents are strictly banned (`0` count in `ENGINE-V3-TOKENS.md` and `test_v4_gates.py`) `[CITE:8][CITE:13]`.
4. **No glass-on-glass muddiness or glass behind long text:** Ban nesting `backdrop-filter` cards inside `backdrop-filter` shells `[CITE:2][CITE:23]`.
5. **No fake OS window chrome or synthetic KPIs:** Ban macOS red/yellow/green traffic lights, fake Apple menu bars (`Tue Jan 9 9:41 AM`), and fabricated telemetry (`1.42B events/day`, `128 Active Agents`, `99.99%`) `[CITE:8][CITE:16][CITE:35]`.
6. **No sub-`12px` functional text, `<8px` badge padding, or ALL-CAPS body headers:** Enforce `>= 12px` legibility floor, sentence case everywhere, and max 2 kickers per screen `[CITE:8][CITE:14]`.
7. **No action tabs or hidden empty tabs:** Tabs never trigger commands and never vanish when empty `[CITE:3]`.

### 4.2 Sculptural Inventions for Real Apple HD Pop
1. **Sliding Liquid Glass Lens Pill (`layout` morphing):** Active tab in the floating rail and segmented mode switcher uses a spring-animated Liquid Glass capsule (`transform` transition, instant under `Reduced Motion`) with asymmetric top specular rim `[CITE:21][CITE:25]`.
2. **Background Extension Under Floating Chrome:** Both the 3D Orbital Earth and the Spatial Pipeline dot-matrix field extend all the way to the viewport edges *underneath* the floating glass rail and top ornament (`z-index` layering + soft scroll-edge mask) `[CITE:4][CITE:18]`.
3. **Luminous Directional Spline Pipelines + Constellation Fallback:** Replace flat 4-column buckets with smooth SVG cubic Bezier splines carrying semantic directional luminance (green completed, amber active/blocked, blue selected) and an intentional radial/lane constellation when a workspace has `0` edges `[CITE:7][CITE:19]`.
4. **Concentric Island Geometry:** Every floating shell (`24px`) -> inset card (`12px`) -> inner pill (`999px`) obeys `R_inner = R_outer - padding` `[CITE:8][CITE:27]`.
5. **Unified `⌘K` Command Lens:** Single keyboard-first Liquid Glass `<dialog>` uniting tab switching, harness focus, Savant workspace jump, and accessibility toggles across every station `[CITE:10][CITE:20]`.

---

## 5. Sources & Evidence Ledger

### Verified Local & External Sources
- `[CITE:1]` `/Users/aayan/code/vetaos-engine-design/V4-CHECKPOINT.md` (lines 1–14) — Confirms repo `/Users/aayan/code/vetaos-engine-design`, branch `v4-apple-hd-unified`, and untouched SHA-256 baselines for `Vetaos.pen` and `vetaos-facade`.
- `[CITE:2]` `/Users/aayan/.agents/skills/apple-hig/subskills/apple-hig-foundations/references/materials.md` (lines 1–59) & `https://developer.apple.com/design/human-interface-guidelines/materials` — Establishes Liquid Glass strictly for functional navigation/controls, `regular` vs `clear` variants (`35%` dimming over bright media), standard materials for content, and vibrant foreground hierarchy.
- `[CITE:3]` `/Users/aayan/.agents/skills/apple-hig/subskills/apple-hig-navigation-and-search/references/tab-bars.md` (lines 1–73) & `.topics/apple-hig-tab-bars/SKILL.md` — Establishes tabs as persistent destinations (never actions), keeping empty destinations visible with explanation, short single-word labels, scalable glyphs, and attention-only badges.
- `[CITE:4]` `/Users/aayan/.agents/skills/apple-hig/subskills/apple-hig-navigation-and-search/references/sidebars.md` (lines 1–66) & `.topics/apple-hig-sidebars/SKILL.md` — Establishes rich content extending beneath floating Liquid Glass sidebars (`background extension` effect) and shallow recoverable hierarchy.
- `[CITE:5]` `/Users/aayan/.agents/skills/apple-hig/subskills/apple-hig-menus-and-actions/references/ornaments.md` (lines 1–42), `designing-for-macos.md`, and `designing-for-visionos.md` — Establishes persistent floating edge ornaments without covering core content, desktop keyboard workflows, and least-immersive presentation discipline.
- `[CITE:6]` `/Users/aayan/Documents/VetaVault/Plans/vetaos-engine-prep/design/ENGINE-REFINEMENT-LIQUID-GLASS-2026-11-09.md` (lines 1–22) — Documents owner feedback (`"every tab to be liquid glass"`), `0.30/0.40` frost fill, `1px` rim strokes, `0.55` specular top pulse, and key-light inner shadows.
- `[CITE:7]` `/Users/aayan/Documents/VetaVault/Plans/vetaos-engine-prep/design/ENGINE-REFINEMENT-TABS-PIPELINE-2026-11-09.md` (lines 1–14) — Documents Liquid Glass tab pills and directional connector semantics (green completed flow, amber active/running, dimmed downstream).
- `[CITE:8]` `/Users/aayan/Documents/VetaVault/Plans/vetaos-engine-prep/design/ENGINE-V3-TOKENS.md` (lines 1–222) — Frozen Apple HIG dark colors (`#0091FF` >=90% chrome share, `#FF9220`, `#30D158`, `#FF4245`, zero magenta/purple), aurora field `#041929`–`#332362`, Meniscus `#121218` glass opacities (`0.40/0.30/0.22`), `24px -> 12px` concentric radii, `0.72` white secondary text (`5.16:1`), and `34/22/17/13/11` type ramp.
- `[CITE:9]` `/Users/aayan/Documents/VetaVault/Plans/vetaos-engine-prep/design/ENGINE-DESIGN-GROOMING-DECISIONS.md` (lines 1–38) — Locks truthful data labeling, simulated/preview boundaries, inspector summary + detail views, and reduced-motion alongside expressive motion.
- `[CITE:10]` `/Users/aayan/code/vetaos-facade/DESIGN-SPEC.md` (lines 1–137) — Defines two-tier glass (`.glass-liquid` vs `.glass-frosted*`), zero-hex in `app.css`, `#command-palette` `<dialog>` (`⌘K`), `8` station sync rules, `tabular-nums`, sentence case, and SVG+label status badges.
- `[CITE:11]` `/Users/aayan/.pencil/documents/aa96e498-10c1-401b-81e5-26938af87411/Vetaos.pen` (read-only JSON inspection of frames `BuDas`, `clpty`, `IXrce`, `EqIA1`, and `variables`) — Records `Research · Apple-native Engine references` (`BuDas`), `Research · Tabs` (`clpty`), MIT React Flow / Drei / Thinking Orbs imports, and `veta_engine/sanctum.py` sprite states (`Idle`, `Sprinting`, `Mitosis`, `Hazard`, `Focused`).
- `[CITE:12]` `/Users/aayan/code/vetaos-engine-design/index.html` (lines 1–437) & `/Users/aayan/code/vetaos-engine-design/js/v3-shell.js` (lines 1–809) — Verifies V3's current 2-link scrolling topbar (`Orbital view`, `Project pipelines`), 8 verified harnesses, and read-only inspector controls.
- `[CITE:13]` `/Users/aayan/code/vetaos-engine-design/tests/test_v4_gates.py` (lines 1–122) & `/Users/aayan/code/vetaos-engine-design/evidence/v4-phase0/gates-red.log` — Locks V4 automated verification gates (`VETAOS-UNIFIED-DESIGN-SYSTEM.md`, `--glass-liquid`/`--glass-specular`/`#0091ff`, zero raw colors in `engine.css`, `js/v4-tabs.js` + `command-palette`, same-origin `/api/savant/snapshot`, `js/v3-earth.js` preserved, safe-area layout).
- `[CITE:14]` `/Users/aayan/code/vetaos-engine-design/DIRECTION-BOARD.md` (lines 1–74) — Records V3's `>= 12px` legibility floor, `>= 8px` padding floor, sentence case, and anti-patterns from V2.
- `[CITE:15]` `/Users/aayan/code/vetaos-engine-design/styles/tokens.css` (lines 1–236) & `/Users/aayan/code/vetaos-engine-design/styles/engine.css` (lines 1–1499) — Verifies V3 CSS custom properties, `[data-contrast="more"]`, `[data-motion="reduced"]`, and rigid `.pipeline-workspace-grid`.
- `[CITE:16]` `/Users/aayan/code/vetaos-engine-design/js/v3-shell.js` & `/Users/aayan/code/vetaos-engine-design/js/v3-pipelines.js` — Verifies harness provenance strings, `Savant live` vs `Simulated demo` handling, and honest zero-edge messaging.
- `[CITE:17]` `/Users/aayan/code/vetaos-engine-design/js/v3-pipelines.js` (lines 10–449) — Verifies V3's 4 fixed stage columns (`done`, `blocked`, `active`, `todo`) and `LARGE_WORKSPACE_THRESHOLD = 24`.
- `[CITE:18]` `/Users/aayan/code/vetaos-engine-design/evidence/v4-phase1/concept-references/northstar-01-orbital-liquid-glass.png` (inspected via `vision_analyze`) — Visual north star for Liquid Glass edge refraction, floating left rail, and right Harness Inspector over 3D Earth.
- `[CITE:19]` `/Users/aayan/code/vetaos-engine-design/evidence/v4-phase1/concept-references/northstar-02-spatial-pipelines.png` (inspected via `vision_analyze`) — Visual north star for full-bleed spatial DAG canvas, luminous cyan/amber spline paths, capsule nodes, and bottom zoom pill.
- `[CITE:20]` `https://ui.lutivelab.com/en/patterns/command-palette/` (via `web_search`) — Command Palette anatomy (`⌘K`, grouped Navigation/Actions, shortcut pills).
- `[CITE:21]` `https://developer.apple.com/videos/play/wwdc2025/356/` (extracted full page) — WWDC25 *Get to know the new design system*: three shape types (Fixed, Capsule `R = H/2`, Concentric `R_parent - padding`), left-aligned bolder typography, background extension behind floating sidebars, and macOS compact vs Large/X-Large capsule controls.
- `[CITE:22]` `https://developer.apple.com/videos/play/wwdc2025/219/` (extracted full page) — WWDC25 *Meet Liquid Glass*: Lensing, dynamic light/dark flipping for small bars vs larger sidebars, ambient light bleed, and `regular` vs `clear` rules.
- `[CITE:23]` `https://liquidglassdesign.com/blog/liquid-glass-web-performance-fallbacks` (extracted full page) — Three-tier web Liquid Glass strategy (Tier 0 solid, Tier 1 blur, Tier 2 Chromium-only `navigator.userAgentData` SVG refraction), Backdrop Root pitfalls (`opacity < 1`, nested glass), and `prefers-reduced-transparency` / `prefers-contrast` browser matrix.
- `[CITE:24]` `https://developer.apple.com/videos/play/wwdc2025/310/` (extracted full page) — WWDC25 *Build an AppKit app with the new design*: floating Liquid Glass `NSToolbar` logical grouping, floating sidebar vs edge-to-edge inspector, soft/hard scroll-edge effects, and grouping adjacent glass via `NSGlassEffectContainerView`.
- `[CITE:25]` `https://webtricks.dev/blog/liquid-glass-css` (extracted full page) — Five-layer Liquid Glass CSS breakdown (tint, blur+saturate+brightness, asymmetric top-weighted specular inset rim, `isolation: isolate` + `::after` `mix-blend-mode: screen` sheen, SVG `feDisplacementMap` / `feImage`), `overflow: hidden` shadow warning, and Safari single-declaration drop pitfall.
- `[CITE:26]` `/Users/aayan/.agents/skills/apple-hig/subskills/apple-hig-foundations/references/color.md` (lines 1–156) — Apple HIG Dark RGB system values (`Blue 0,145,255`, `Orange 255,146,48`, `Green 48,209,88`, `Red 255,66,69`) and Liquid Glass selective tinting rules.
- `[CITE:27]` `https://developer.apple.com/documentation/swiftui/concentricrectangle` & `https://nilcoalescing.com/blog/ConcentricRectangleInSwiftUI` (via `web_search`) — SwiftUI `ConcentricRectangle` corner resolution formula (`R_inner = max(0, R_outer - padding)`).
- `[CITE:28]` `https://dev.to/arshtechpro/wwdc-2025-apples-liquid-glass-design-system-52an` (extracted full page) — Summary of WWDC25 shape classes across iOS vs macOS.
- `[CITE:29]` `/Users/aayan/.agents/skills/apple-hig/subskills/apple-hig-foundations/references/accessibility.md` (lines 1–81) — WCAG AA contrast thresholds (`4.5:1` <=17pt, `3:1` >=18pt/bold), macOS control sizing (`28×28pt` default / `20×20pt` min), and `Reduce Motion` / `Increase Contrast` rules.
- `[CITE:30]` `/Users/aayan/.agents/skills/apple-hig/subskills/apple-hig-foundations/references/motion.md` (lines 1–51) — Apple HIG motion discipline (interruptible, brief, never sole carrier of state).
- `[CITE:31]` `https://freedesignmd.com/blog/liquid-glass-css` (extracted full page) — Corroborates 3-layer CSS+SVG structure, `1px` rim limit, spring motion, and `prefers-reduced-transparency` / `prefers-contrast` / `prefers-reduced-motion` media query fallbacks.
- `[CITE:32]` `Vetaos.pen` frame `clpty` (`Research · Tabs`) — Establishes W3C APG `tablist`/`tab`/`tabpanel` keyboard behavior, minimum two selection cues, upright text on tilted/angled tabs (max 10% taper), and `>= 55%` inactive outline (`4.69:1` vs failing `2.66:1`).
- `[CITE:33]` `https://linear.app/now/behind-the-latest-design-refresh` (extracted full page) — Linear March 2026 refresh principles: dimming/receding navigation chrome so content leads, compact rounded top tabs, and softened structural separators.
- `[CITE:34]` `/Users/aayan/code/vetaos-engine-design/assets/fonts/fonts.css` (lines 1–73) — Verifies self-hosted `Sora`, `IBM Plex Sans`, and `IBM Plex Mono` `.woff2` weights on disk.
- `[CITE:35]` `/Users/aayan/code/vetaos-engine-design/evidence/v4-phase1/concept-references/northstar-03-unified-tabs.png` (inspected via `vision_analyze`) — Visual north star for unified segmented tabs (`Overview` / `Fleet`), asymmetric hero card, and horizontal station wave topology (synthetic telemetry numbers explicitly excluded).
- `[CITE:36]` Live read-only Savant API inspection (`http://127.0.0.1:8090/api/workspaces` and `/api/tasks`, inspected 2026-11-24) — Observed `28` workspaces (`9` open), `366` tasks, and `29` dependency edges (e.g., `AGY Bridge Refactor Completion`: 45 tasks / 16 edges; `Veta OS`: 17 tasks / 4 edges; `Savant Ecosystem`: 92 tasks / 1 edge).
- `[CITE:37]` `https://blog.grusz.dev/apples-liquid-glass-glassmorphism-is-shaping-ui-design-in-2025-with-css-code-examples` (extracted full page) — Documents early WWDC25 user-testing legibility complaints when contrast over translucent layers is insufficient.
- `[CITE:38]` `/Users/aayan/code/vetaos-engine-design/server.py` (lines 1–507) — Verifies loopback-only (`127.0.0.1`), `GET`/`HEAD`-only `/api/health` and `/api/savant/snapshot` bridge sanitizing `WORKSPACE_FIELDS` and `TASK_FIELDS` without exposing `SAVANT_API_KEY`.

### Uncertainty & Disclosures
1. **Perplexity API 401 Disclosure:** `perplexity_research` / `perplexity` search backend returned `401` / missing `PERPLEXITY_API_KEY` during this session; external web research was completed via keyless `web_search` (`firecrawl`, `keenable`, `exa`, `parallel` rescue backends) and full-page `web_extract` on primary Apple Developer, Linear, and CSS engineering documentation.
2. **Missing Nested Apple HIG Path:** `/Users/aayan/.agents/skills/apple-hig/subskills/apple-hig-foundations/.topics/apple-hig-materials/references/materials.md` did not exist at that nested `.topics` subpath; the actual reference file linked by `SKILL.md` (`../../references/materials.md`) was found and read verbatim at `/Users/aayan/.agents/skills/apple-hig/subskills/apple-hig-foundations/references/materials.md` (same pattern for `tab-bars.md`, `sidebars.md`, `ornaments.md`, `accessibility.md`, `motion.md`, `color.md`, `typography.md`).
3. **Savant Knowledge Graph Route:** `GET http://127.0.0.1:8090/api/kg/search?q=VetaOS&limit=10` returned `HTTP 404` on the local Savant server; `/api/workspaces/2224021751154531455/context`, `/api/workspaces`, and `/api/tasks` succeeded (`note_count: 0`, `session_count: 820`).
4. **Browser Optical Divergence:** Real backdrop refraction (`backdrop-filter: url(#svg-filter)`) works in Chromium only; Safari and Firefox automatically fall back to Tier 1 frosted blur + specular rim + diagonal sheen, and must be visually verified in headless/real Chromium in Phase 4–5.
5. **Verified Facts vs. Design Proposals:** All Apple HIG principles, V3 codebase facts, Savant snapshot counts (`28` workspaces / `9` open / `366` tasks / `29` edges), and CSS browser support constraints are verified from primary sources; the 6-tab V4 topology, specific token hex/alpha adjustments (`styles/tokens.css` snippet), and per-tab spatial compositions are **design recommendations** for `designer` to lock in `VETAOS-UNIFIED-DESIGN-SYSTEM.md`.
