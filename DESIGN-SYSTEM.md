# VetaOS Engine Design System (`DESIGN-SYSTEM.md`)

- **Version:** `5.0.0` (Phase `v5.0-figma-athena-living-mascots`, building on `v4.0-edith-ai-portals-clean-sans`, `v3.0-savant-precision-mass-org`, `v2.1-holographic-bento-and-pillars`, `v2-calm-studio-liquid-glass`, `h7-life-os-topbar-and-cyber-hover`, `h6-silver-engine-hud` & `h5-7harness-control-plane`)
- **Status:** Canonical Design System Specification (`styles/tokens.css` + `tokens.json` synced 1:1; Auto-organized Figma Master: `https://www.figma.com/design/mqT70b3YaSmerkcWkvAIFx` Page `06 VetaOS v5 — Organized System & Screens`; Penpot stack active on `thedon` loopback `:9001`)
- **Durable Vault Mirror:** `VetaVault/Knowledge/vetaos-design-system.md` (byte-identical)
- **Direction:** Savant-DNA Obsidian-Navy Precision (`#06090F` → `#0B0F1A` Studio depth, crisp `3px` `--hv-radius-sharp` framing, `--hv-border-ice` / `--hv-accent-ice` hairlines), Clean SF Pro / IBM Plex Sans / Inter UI & Display Typography (replacing legacy `Geist` + `Sora` sci-fi display fonts), Borderless Vertical-Rhythm Lists, E.D.I.T.H. AR Body HUD + Health Connectors, Embedded Brightspace & Savant Olympus Portals, Slide-Over VetaOS AI Screen Controller, Calm Dark Studio Liquid Glass (`data-sky="studio"` default), Scoped Engine (`data-domain` isolating Earth/tethers/dock strictly to `engine`), zero-glitch performance budget, fluid `clamp()` big-screen scaling (`1440×900` → `2560×1440`), and unified Life OS domain taxonomy (`Life · School · Fitness · Money · Vault · Engine`)
- **Target Frame:** Fluid viewport-locked desktop (`1440×900` baseline, `1920×1080` widescreen, `2560×1440` studio display, `max-width: 2200px` centered shells)

---

## 1. Foundations

VetaOS Engine uses a physically grounded two-layer optical material model derived from Apple macOS Tahoe (v26) and macOS Golden Gate (v27) refinements, calibrated in `v2.0.0`–`v3.0.0` for Savant-DNA obsidian-navy precision, calm Studio readability, and 60fps GPU efficiency:

### 1.1 Calm Studio Backdrop (`data-sky="studio"`) & Opt-In Sky Modes

- **Studio Default (`html[data-sky="studio"]`):** Renders a calm, matte Savant obsidian-navy architectural studio surface (`--hv-sky-studio-bg`: `radial-gradient(100% 60% at 50% -10%, rgba(111, 227, 255, 0.045) 0%, transparent 56%), linear-gradient(180deg, #06090F 0%, #0B0F1A 100%)` backed by `--hv-surface-obsidian: #06090F`) via `--hv-sky-backdrop`, hiding `#bg-backdrop::before` / `#sky-backdrop::before` space/aurora starfield layers by default.
- **Opt-In Sky Modes (`06 System`):** `hubble` (Hubble `AM 0644-741` deep-space overlay), `aurora`, and `void` remain selectable inside `06 System` for Engine cockpit sessions.

### 1.2 Optical Liquid Glass Formula & 3 Translucency Presets

Floating interface chrome lets the Studio depth field (and live 3D Orbital Earth inside `Engine`) breathe visibly through top-level surfaces while preserving crisp typography via subtle specular rims, contrast diffusion, and text-shadow anchoring:

| Preset | Selector | Dark `--glass-liquid-bg` | Light `--glass-liquid-bg` | Backdrop Filter | Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Clear** | `:root[data-glass="clear"]` | `rgba(6, 9, 15, 0.26)` (`0.22–0.30`) | `rgba(248, 250, 253, 0.26)` (`0.22–0.30`) | `blur(14px) saturate(165%) brightness(1.06)` | Maximum atmospheric Earth visibility behind Orbital & Spatial Pipelines |
| **Liquid (Default)** | `:root` / `:root[data-glass="liquid"]` | `rgba(8, 12, 20, 0.40)` (`0.34–0.44`) | `rgba(246, 249, 253, 0.40)` (`0.34–0.44`) | `blur(20px) saturate(180%) brightness(1.06)` | Default balanced Golden Gate glass across all destinations |
| **Tinted** | `:root[data-glass="tinted"]` | `rgba(8, 12, 20, 0.70)` (`0.66–0.76`) | `rgba(246, 249, 253, 0.70)` (`0.66–0.76`) | `blur(22px) saturate(165%) brightness(1.02)` | Higher opacity glass for bright daylight backdrops or dense reading sessions |
| **Reduced Transparency** | `:root[data-transparency="reduced"]` & `@media (prefers-reduced-transparency: reduce)` | `#0b0f17` (solid `1.00`) | `#f2f6fc` (solid `1.00`) | `none` | Accessibility solid fallback with zero blur cost |

### 1.3 Specular Rims, Studio Card Surfaces & Zero-Glitch Performance Budget

- **Top-weighted specular highlight (`--glass-specular`, `--glass-rim-top`, `--hv-edge-inner`):** `inset 0 1px 0` catches simulated overhead illumination (`rgba(255, 255, 255, 0.28)` dark / `0.72` light), supported by clean architectural silver card borders (`--hv-card-border`: `rgba(218, 228, 240, 0.16)`), subtle hover highlight (`--hv-card-border-hover`: `rgba(226, 236, 248, 0.34)`), and frosted hover lift (`--hv-card-bg-hover`: `rgba(24, 32, 46, 0.56)`).
- **Darkened edge contrast diffusion (`--glass-edge-diffusion`, `--hv-glass-shadow`):** Outer drop shadow (`0 16px 40px rgba(0, 0, 0, 0.45)` / `0 22px 52px rgba(0, 0, 0, 0.56)` dark) separates floating glass planes cleanly from background surfaces.
- **Text luminance guard (`--glass-text-shadow`):** Subtle `0 1px 2px rgba(3, 6, 12, 0.52)` in dark mode (`0 1px 1px rgba(255, 255, 255, 0.55)` in light mode) stabilizes labels over moving textures.
- **Tier 1 — Functional Layer (Constrained Blur Budget):** `backdrop-filter: blur(var(--hv-glass-blur-fast)) saturate(1.15)` (`--hv-glass-blur-fast: 14px`) is permitted **only** on top-level floating panels, cards, and overlays (`#v4-topbar`, `#prism-dock` / `#v4-prism-dock`, `.veta-spine-card`, `.hv-glass-island`, `#veta-bulk-bar` / `.veta-bulk-bar`, `.veta-toast`, dialogs, and floating Engine control bars). Panels declare `contain: layout style;` on `.v4-tab-panel` and `.veta-pillar-panel`.
- **Tier 2 — Content Layer (Zero Stacked Row Blur):** Dense tables, metric strips, roster rows, `.veta-kpi-tile`, `.veta-mini-window`, `.veta-heat-cell`, `.veta-body-zone`, `.veta-savant-card`, `.veta-check-row`, `.veta-schedule-row`, `.veta-pulse-card`, `.veta-vault-doc-btn`, `.veta-course-pill`, inspector `<dl>` blocks, Knowledge prose panes, and SVG DAG nodes use solid Savant obsidian-navy plates (`--hv-panel-solid`, `--hv-panel-elevated`) or lightweight frosted reading plates (`--surface-content-regular` at `0.50` alpha, `--surface-content-thick` at `0.78–0.80`, `--surface-node-bg` at `0.86–0.88`) separated by `1px` `--hv-border-ice` / `--border-hairline` dividers and crisp `inset 0 1px 0 var(--hv-border-ice)` top hairlines. **Zero `backdrop-filter` inside table rows, mini-windows, heatmap cells, body-HUD zones, Savant cards, pills, buttons, list items, or inner scrolling containers** keeps scrolling and WebGL locked at 60fps.
- **Zero-Glitch Cleanup:** Cyber-scanline sweeps (`@keyframes hv-cyber-scan`), `.hv-cyber-grid` overlays, `.hv-lock-brackets` corner crosshairs, and 3D hover perspective jitter (`rotateY` / `translateZ`) are permanently removed in `v2.0.0`.

### 1.4 Scoped Engine & Persistent 3D Atmospheric Earth (`data-domain`)

- **Strict Domain Scoping:** The persistent Three.js 3D Orbital Earth (`#earth-stage`), SVG energy tethers (`#tether-svg` / `#v4-tether-layer`), Prism Dock (`#prism-dock-wrap` / `#v4-prism-dock`), and `.orbital-bottom-cluster` are rendered **exclusively** when `html[data-domain="engine"]`.
- When `html[data-domain]` is `life`, `school`, `fitness`, `money`, or `vault`, `#earth-stage`, `#v4-tether-layer`, `#v4-prism-dock`, and `.orbital-bottom-cluster` are forced to `display: none !important;` so non-Engine Life OS pillars pay zero WebGL/tether/dock layout or GPU cost.
- Inside `Engine` (`Orbital · Pipelines · Fleet · Overview · System`), the 3D Earth remains mounted behind the Engine tabs—occupying full focal clarity on `Orbital` and receding behind Tier 1 glass shells on the remaining Engine views, pausing cleanly under `prefers-reduced-motion` or `[data-motion="reduced"]`.

---

## 2. Color & Accessibility Contract

### 2.1 Dark (Default) & Light Palettes

- **Dark Studio & Void Field:** `#06090F` → `#0B0F1A` (`--hv-sky-studio-bg`, `--hv-surface-obsidian: #06090F`, `--hv-panel-solid: #0B0F1A`, `--hv-panel-elevated: #0F1929`, `--hv-border-ice: rgba(111, 227, 255, 0.16)`, `--hv-border-ice-active: rgba(111, 227, 255, 0.44)`, `--hv-accent-ice: #6FE3FF`, `--hv-surface: #0B0F16`), `#05070c` (`--bg-void`), `#0a1422` (`--bg-depth`), `#0d1d30` (`--bg-slate-deep`), `#f5f8fc` (`--text-primary`), `#d6e0ee` (`--text-secondary`), `#b8c6da` (`--text-tertiary`).
- **Light Daylight Field (`:root[data-theme="light"]`):** `#e8eff8` (`--bg-void`), `#dce6f3` (`--bg-depth`), `#cedbea` (`--bg-slate-deep`), `#EEF3FA` (`--hv-surface-obsidian`), `#F8FAFD` (`--hv-panel-solid`), `#EDF3FA` (`--hv-panel-elevated`), `rgba(0, 102, 204, 0.16)` (`--hv-border-ice`), `rgba(0, 102, 204, 0.42)` (`--hv-border-ice-active`), `#0066CC` (`--hv-accent-ice`), `#0b1220` (`--text-primary`), `#1f2d42` (`--text-secondary`), `#324156` (`--text-tertiary`).
- **Tokenized Chromatic Restraint (Zero Arbitrary Neon Spam):** Arbitrary un-tokenized magenta/purple hexes (`#ff00ff`, `#d946ef`, `#a855f7`, `#9333ea`, `#8b3dff`) are banned across all tokens, stylesheets, and SVG chrome. Under the realistic silver Holographic HUD spec, `--hv-fringe-magenta` (`rgba(164, 178, 198, 0.24)`) and `--hv-fringe-cyan` (`rgba(224, 234, 246, 0.34)`) render brushed-silver optical refraction while `--hv-role-designer` (`#C084FC`) is reserved exclusively for Designer role identity.

### 2.2 Computed WCAG 2.x Contrast Matrix

All values below are computed in Python (`tests/test_design_system.py`) over composited worst-case atmospheric backdrops (`#4a6584` sunlit Earth highlight for Dark; `#9cb0c9` ocean-slate midtone for Light). Minimum floors: **`>= 4.5:1`** for all text/labels, **`>= 3.0:1`** for borders and focus rings.

| Token | Dark Value | Dark on Liquid Glass (`0.40`) | Dark on Reading Plate (`0.50`) | Light Value | Light on Liquid Glass (`0.40`) | Light on Reading Plate (`0.50`) | WCAG Floor |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-primary` | `#f5f8fc` | `9.72:1` | `11.11:1` | `#0b1220` | `11.63:1` | `12.61:1` | `>= 4.5:1` |
| `--text-secondary` | `#d6e0ee` | `7.77:1` | `8.88:1` | `#1f2d42` | `8.63:1` | `9.35:1` | `>= 4.5:1` |
| `--text-tertiary` | `#b8c6da` | `5.98:1` | `6.84:1` | `#324156` | `6.44:1` | `6.98:1` | `>= 4.5:1` |
| `--apple-blue-label` | `#6bc4ff` | `5.41:1` | `6.18:1` | `#004d9e` | `5.11:1` | `5.54:1` | `>= 4.5:1` |
| `--apple-amber-label` | `#ffbe5c` | `6.30:1` | `7.20:1` | `#7a3900` | `5.41:1` | `5.86:1` | `>= 4.5:1` |
| `--apple-green-label` | `#5be58b` | `6.42:1` | `7.34:1` | `#0a5c2b` | `5.06:1` | `5.48:1` | `>= 4.5:1` |
| `--apple-red-label` | `#ff9496` | `4.90:1` | `5.60:1` | `#9e1015` | `5.14:1` | `5.57:1` | `>= 4.5:1` |
| `--focus-ring-color` | `#7cc8ff` | `5.70:1` | `6.52:1` | `#0058b8` | `4.22:1` | `4.58:1` | `>= 3.0:1` |
| `--border-outline-inactive` | `rgba(255,255,255,0.44)` | `3.40:1` | `3.65:1` | `rgba(11,18,32,0.52)` | `3.31:1` | `3.39:1` | `>= 3.0:1` |
| `--apple-blue-border` | `rgba(48,168,255,0.78)` | `3.06:1` | `3.41:1` | `rgba(0,88,184,0.80)` | `3.16:1` | `3.35:1` | `>= 3.0:1` |
| `--apple-amber-border` | `rgba(255,168,52,0.78)` | `3.88:1` | `4.33:1` | `rgba(138,62,0,0.82)` | `3.55:1` | `3.77:1` | `>= 3.0:1` |
| `--apple-green-border` | `rgba(60,224,116,0.76)` | `4.15:1` | `4.62:1` | `rgba(10,96,44,0.82)` | `3.54:1` | `3.76:1` | `>= 3.0:1` |
| `--apple-red-border` | `rgba(255,122,124,0.84)` | `3.32:1` | `3.73:1` | `rgba(176,22,28,0.80)` | `3.60:1` | `3.82:1` | `>= 3.0:1` |

### 2.3 Colorblind-Safe Status-to-Color-Plus-Shape Map (Single Role Per Color)

Color is never the sole carrier of meaning (verified against Machado-2009 deuteranopia/protanopia separation):

| Color Role | Dark / Light Core | Strict Semantic States | Mandatory Shape Glyph | Text Label Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Blue** | `#0091ff` / `#0066cc` | `interactive`, `focus`, `active`, `running` | Filled dot / active ring (`●` / `◎`) | Focus ring + `Active` / `Running` |
| **Amber** | `#ff9220` / `#b85600` | `attention`, `blocked`, `stale` | Outlined triangle / diamond (`▲` / `◆`) | `Attention` / `Blocked` / `Stale · N min` |
| **Red** | `#ff4245` / `#c4181e` | `failed`, `error` | **Outlined cross (`✕`)** | Explicit `Failed` or `Error` text label |
| **Green / Teal** | `#30d158` / `#147a3c` | `healthy`, `done`, `connected` | Filled check circle (`✓`) | `Healthy` / `Done` / `Connected` |
| **Neutral** | `#b8c6da` / `#324156` | `queued`, `pending`, `unavailable` | Hollow circle / dash (`○` / `—`) | `Queued` / `Pending` / `Unavailable` |

---

## 3. Typography & Information Density Grammar

### 3.1 Offline-Safe Clean Sans & Restricted Tabular Monospace

Remote Google Fonts CDN requests are strictly forbidden. In `v4.0.0`, VetaOS drops the legacy `Geist` + wide sci-fi `Sora` display stack in favor of crisp geometric/system sans typography paired with local `assets/fonts/` (`IBM Plex Sans`) and restricts monospace strictly to numerals, tabular stats, ports, IDs, code, and keyboard shortcut badges (`.v4-kbd`):

- `--font-display`: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "IBM Plex Sans", "Inter", system-ui, sans-serif` (tight `-0.02em` heading tracking; zero stretched uppercase sci-fi tracking)
- `--font-ui`: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "IBM Plex Sans", "Inter", system-ui, sans-serif`
- `--font-mono`: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace` (restricted strictly to numeric metrics, ports, IDs, code, and `.v4-kbd` shortcut badges — never used on headings, prose descriptions, posture labels, or navigation buttons)

### 3.2 Dual Scale Ramps, Fluid `clamp()` Scaling & Numerical Discipline

1. **Dense Cockpit Scale (`24 / 16 / 13 / 11`):** Used in `Overview`, `Fleet`, `Pipelines` tables/inspectors, and telemetry strips:
   - `24px` (`--text-cockpit-metric`, weight `600`, `tabular-nums`, fluid up to `clamp(22px, 1.7vw, 30px)` on `.v4-kpi-value`): Primary KPI/telemetry counters.
   - `16px` (`--text-cockpit-sub`, weight `600`, fluid up to `clamp(15px, 0.98vw, 18px)` on card headers): Section and bento/spine pane headers.
   - `13px` (`--text-cockpit-body`, weight `400/500`): Dense table cells, controls, inspector key-values.
   - `11px` (`--text-cockpit-micro`, weight `500`, `tabular-nums`): Compact labels, mono micro-timestamps, badge pills.
2. **Hero & Reader Scale (`32 / 20 / 15 / 12`):** Used in `Knowledge`, `Vault`, Pillar headers, and view hero titles:
   - `32px` (`--text-reader-hero`, weight `600`, fluid `clamp(24px, 2vw, 32px)`): View display hero titles.
   - `20px` (`--text-reader-heading`, weight `600`, fluid `clamp(18px, 1.35vw, 24px)`): Document and masthead section headings.
   - `15px` (`--text-reader-body`, weight `400`, `line-height: 1.6`, `max-width: 68ch`): Knowledge prose.
   - `12px` (`--text-reader-caption`, weight `500`): Captions, backlink metadata, citations.
3. **Big-Screen `clamp()` Ergonomics (`1440×900` · `1920×1080` · `2560×1440`):**
   - Floating topbar scales smoothly (`height: clamp(48px, 3.6vh, 58px)`), `.veta-domain-btn` labels scale at `clamp(13px, 0.85vw, 15px)`, and Prism Dock `.dock-tab` labels scale at `clamp(12px, 0.82vw, 14px)`.
   - All workspace containers (`.v4-content-shell`, `.v4-fleet-layout`, `.v4-overview-container`, `.v4-knowledge-layout` / `.v4-knowledge-split`, `.v4-system-layout`, `.veta-pillar-shell`) expand fluidly up to `max-width: 2200px` centered with `margin: 0 auto` and `padding: clamp(16px, 1.8vw, 32px)`.
4. **Copy & Layout Density Rules:**
   - **Sentence case everywhere:** No wide-tracked `ALL-CAPS` shouting headers.
   - **`font-variant-numeric: tabular-nums`:** Mandatory on every metric, queue depth, latency, timestamp, and count badge.
   - **Compact row heights:** `28px` (`--row-height-compact`) for dense lists/table rows, `34px` (`--row-height-regular`) for primary interactive rows.
    - **Hairline geometry & borderless row rhythm (`v4.0.0`):** Structural cards and portals use subtle `1px solid var(--border-hairline)` / `var(--hv-border-ice)` outer framing, while consecutive text rows (`.dense-row`, `#system-security-posture`, `#system-provenance-register`, `#harness-inspector`, `.inspector-dl-row`, `.veta-check-row`, `.veta-schedule-row`) omit noisy horizontal `border-bottom` / `border-top` divider lines in favor of vertical rhythm spacing, `--hv-row-zebra` alternating tint, and `--hv-glass-hover` hover feedback.
   - **Whitespace budget:** Across `1440×900`, `1920×1080`, and `2560×1440`, no operational panel (`Overview`, `Fleet`, `Knowledge`, `System`, or Life OS pillars) may leave dead empty outer bands.
   - **Strict 8pt spatial scale:** Spacing steps strictly use `8, 16, 24, 32, 40, 48, 64` (`4px` reserved exclusively for hairline gaps and micro-ticks).

---

## 4. Layout & Navigation Grammar

### 4.1 Unified Life OS Domain Topbar (`#v4-topbar`)

- **Dimensions & Token Baseline:** `--topbar-height: 44px` baseline token (`--rail-width: 62px` preserved for layout compatibility), rendered on desktop viewports as a fluid `height: clamp(48px, 3.6vh, 58px)` chamfered topbar spanning `left/right: clamp(16px, 1.8vw, 32px)` with Tier 1 Liquid Glass.
- **6 Life OS Domains (`Life · School · Fitness · Money · Vault · Engine`):**
  1. `Life` — Daily operating spine, habits checklist (`.veta-check-row`), schedule blocks (`.veta-schedule-row`), Today's Pulse (`.veta-pulse-card`), and quick capture (`.veta-quick-capture`).
  2. `School` — Academic courses (`.veta-course-pill`), syllabus & assignment progress (`.veta-progress-track` / `.veta-progress-fill`), and study schedule.
  3. `Fitness` — Training split, readiness pulse, streak metrics (`.veta-kpi-band`), and session checklist.
  4. `Money` — Cashflow KPIs, recurring bills & budget allocation progress, and ledger items.
  5. `Vault` — Dedicated Savant Knowledge Graph & Markdown note workspace (`.v4-knowledge-layout` / `.v4-knowledge-split`).
  6. `Engine` — 7-Harness Spatial Control Plane with persistent 3D Earth & bottom Prism Dock (`Orbital · Pipelines · Fleet · Overview · System`).
- **Right Controls:** `#command-palette-trigger` (`⌘K`) and `#btn-topbar-inspector` (`Inspector`) only. All optical preset controls reside strictly inside `Engine` → `06 System` (`Holographic Optics Lab`).
- **Zero Duplicate Chrome:** Zero fake macOS menu bars (`Apple / File / Edit / 9:41 AM`) and zero duplicate side rails.

### 4.2 Engine Prism Dock (`#prism-dock-wrap` / `#v4-prism-dock`) & 6 Engine Destinations

- **Scoped Navigation:** Visible strictly when `html[data-domain="engine"]` (`display: none !important` in `Life`, `School`, `Fitness`, `Money`, `Vault`).
- **Destinations (`Orbital · Pipelines · Fleet · Overview · Knowledge · System`):**
  1. `Orbital` (`1`) — 3D Earth & harness cluster observatory
  2. `Pipelines` (`2`) — Full spatial SVG DAG & stage flow
  3. `Fleet` (`3`) — 3-pane harnesses & agent roles workbench
  4. `Overview` (`4`) — 5-panel high-density Command Bento
  5. `Knowledge` (`5`) — Dedicated Savant Knowledge Sector workspace (`Design Sample`)
  6. `System` (`6`) — Liquid Glass Optics & Token Studio, runtime posture, provenance

### 4.3 Life OS Pillar Layout Architecture & Collapsible Right Inspector

- **Pillar Grid (`.veta-pillar-panel` → `.veta-pillar-shell`):**
  - `.veta-pillar-header`: Title, context subtitle, and quick actions / `.veta-quick-capture`.
  - `.veta-kpi-band`: Responsive `repeat(auto-fit, minmax(200px, 1fr))` Liquid Glass metric strip.
  - `.veta-pillar-grid`: Responsive `repeat(auto-fit, minmax(340px, 1fr))` (`repeat(3, minmax(0, 1fr))` at `>= 1360px`) holding `.veta-spine-card` modules with `.is-span-2` wide support.
- **Split-View, Bento & Collapsible Right Inspector:** Left navigator/roster (`clamp(236px, 17vw, 320px)` / `--roster-width: 248px`), fluid center workspace, and shared collapsible right glass inspector (`clamp(320px, 22vw, 420px)` / `--inspector-width: 340px` at `>= 1600px`, `312px` at `< 1600px`).
- **Safe-Area Contract:** `--safe-top: 72px`, `--safe-bottom: 68px`, `--safe-left: 90px`, `--safe-right-inspector: 372px` (`344px` at `1440×900`). Uniform concentric radii (`--radius-capsule: 24px`, `--radius-island: 20px`, `--radius-panel: 14px`, `--radius-row: 10px`, `--radius-sm: 8px`).
- **Keyboard Order & Shortcuts:** `1–6` tab jump, `ArrowLeft`/`ArrowRight` dock navigation, `⌘K` command palette, `Arrow` pan / `+/-` zoom / `0` fit in Pipelines, `Tab` across scrollable panes, `Escape` closes popovers/dialogs.

---

## 5. Component & 5-State Spec

Every interactive component in VetaOS MUST support the complete 5-state contract (`default`, `hover`, `active-selected`, `empty`, `error`) plus visible `2px` `--focus-ring-color` keyboard focus (`2px` offset) and `>= 28px` hit targets:

| Component | Default | Hover | Active / Selected | Empty | Error |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Glass Shell / Spine Card** (`.v4-liquid-glass` / `.veta-spine-card`) | `--hv-glass-frosted` / `--hv-glass-active-bg` + `blur(var(--hv-glass-blur-fast)) saturate(1.15)` + `--hv-card-border` | Smooth `140ms ease` border `--hv-card-border-hover` + `--hv-card-bg-hover` (zero 3D jitter) | Active focus border (`--glass-rim-active` / `--hv-selection-outline`) | Renders honest empty slot copy; never collapses frame | `--apple-red-border` outline + recovery action |
| **Prism Dock / Domain Pill** | Quiet `--hv-text-secondary` label | `--hv-topbar-pill-hover` + `--hv-card-border-hover` | `--hv-chip-active-bg` + `--hv-selection-outline` + `--hv-text-primary` | N/A | Badge displays red `✕` if destination reports fault |
| **Metric Strip / KPI Band** (`.veta-kpi-band`) | `tabular-nums` value + unit + `Design Sample` tag | Subtle `--hv-card-border-hover` lift on interactive tile | Highlights linked filter/tab | Shows `0` or `—` with `No data yet` tooltip | Shows `Error` + red `✕` + retry trigger |
| **Dense / Check / Schedule Row** (`.dense-row`, `.veta-check-row`, `.veta-schedule-row`) | `28–36px` height, `1px` hairline divider, zero blur | `--surface-content-hover` | `--apple-blue-soft` or `--apple-green-soft` completion state | Centered `"No matching items"` + `Clear filters` button | Inline `--apple-red-soft` row banner + retry |
| **Status Pill & Course Pill** (`.status-pill`, `.veta-course-pill`) | Color + shape glyph (`●`, `▲`, `✕`, `✓`) + word | `--hv-card-border-hover` contrast boost | Pressed/filter-active ring | `○ Queued` / `— Unavailable` | `✕ Failed` or `✕ Error` (`--apple-red-label` + outlined cross) |
| **OR/AND Filter Bar** | Group chips (`OR` within group, `AND` across groups) + search | `--surface-control-hover` | `--apple-blue-soft` + `--apple-blue-border` + check | `"0 results match filters"` + one-click `Reset` | Validation message on invalid query syntax |
| **DAG Node & Conduit** | Tier 2 `--surface-node-bg` (zero blur), 3-layer SVG Bézier conduit | `--surface-node-hover` + connected conduit highlight | `--surface-node-selected` + `--apple-blue` border + neighborhood focus | `"No tasks recorded"` or 4-lane zero-edge constellation | `--apple-red-border` node + `Failed` badge |
| **Inspector Drawer** | Collapsible Tier 1 outer frame + Tier 2 `--surface-recessed-bg` wells | Collapse/action button hover | Focused field / active tab highlight | `"Select an item to inspect"` guidance | Inline fault details + `Retry` |
| **Command Palette (`⌘K`)** | Centered Tier 1 modal + search input + grouped commands | Row hover highlight | Keyboard-selected row (`--apple-blue-soft`) | `"No commands or items match"` + clear query | Inline command error notice |
| **Transparency Slider** | Segmented / stepped control (`Clear` · `Liquid` · `Tinted`) | Thumb highlight + tooltip | Active preset pill (`--apple-blue`) | Disabled notice when `Reduce Transparency` is active | Reverts cleanly to `Liquid` fallback |

**Design-Data Honesty Rule:** All non-live showcase data in VetaOS surfaces MUST carry a quiet, visible `Design Sample` or `Simulated` badge (`--apple-amber-soft` / `--status-neutral-soft`) so prototype views never claim live backend execution.

---

## 6. Motion & Restraint Spec

- **Single Damped Curve:** `--ease-settle: cubic-bezier(0.22, 1, 0.36, 1)` (critical damping settle, zero spring overshoot bounce).
- **Duration Scale:**
  - `--motion-fast: 140ms` — micro-interactions, hover border/background/shadow (`140ms ease`), focus rings, chip toggles.
  - `--motion-base: 200ms` — dock lens transitions, filter expansions, popover fades.
  - `--motion-settle: 280ms` — inspector drawer slide, modal entry, orbital settle (`< 350ms` ceiling).
- **GPU Compositor Only:** Animate **only** `transform`, `opacity`, `border-color`, `background-color`, and `box-shadow` (plus SVG `stroke-dashoffset` for active conduits when motion is enabled). Never animate `width`, `height`, `top`, `left`, or `backdrop-filter` blur radius. Zero hover layout shift, zero scanline sweeps, zero 3D perspective jitter.
- **Reduced Motion Parity (`prefers-reduced-motion: reduce` & `:root[data-motion="reduced"]`):** Sets `--motion-fast: 0ms`, `--motion-base: 0ms`, `--motion-settle: 0ms`, clamps animations/transitions to `0.001ms`, pauses 3D Earth rotation/clouds and SVG conduit pulses while keeping all 5 component states legible.

---

## 7. Domain Boundary Note

- **Life OS Pillars (`Life`, `School`, `Fitness`, `Money`):** Calm Studio Liquid Glass personal operating surfaces backed by client-side `Design Sample` / local preview state; zero external API dependencies.
- **Engine Surfaces (`Orbital`, `Pipelines`, `Fleet`, `Overview`, `System`):** Pure VetaOS Engine control-plane UI surfaces authored design-first with clearly labeled `Design Sample` / `Simulated` datasets. Zero Savant backend endpoints, live MCP calls, or local daemon URLs are wired in this design system or UI build.
- **Reserved Knowledge / Vault Sector (`Knowledge` / `Vault`):** Structurally aligned with the future Savant Knowledge Graph workspace (searchable entity index, tag filters, interactive node-link graph, structured note reader, and backlinks inspector) and explicitly labeled `Design Sample · Savant Knowledge Sector` until a later authorized integration phase wires Savant APIs.

---

## 8. Holographic HUD Layer (`Vetaos.pen` + `v5` Spatial Shell)

Phase `h1-tokens-and-hubble` + `v2-calm-studio-liquid-glass` encode the canonical `Vetaos.pen` Holographic HUD `hv-*` token layer (`tokens.json` + `styles/tokens.css`, 1:1 synced) alongside preserved legacy compatibility tokens.

### 8.1 Core Geometry & Optical Principles (`Cut, don't round` + Calm Studio Cards)

- **45° Chamfered Corners:** `--hv-chamfer-sm: 6px` (tabs, chips), `--hv-chamfer-md: 8px` (rows, fields, buttons), `--hv-chamfer-lg: 12px` (featured rows), `--hv-chamfer-panel: 14px` (inspector and primary floating Engine wings). Pillar cards (`.veta-spine-card`) use calm `--radius-island` (`20px`) Liquid Glass geometry.
- **Brushed-Silver Interactivity & Selection Outlines:** `--hv-accent` (`#C9D6E4`) marks selection, links, actions, and 12-notch context meter ticks. Active borders carry `--hv-edge` (`#E2EAF4`) with crisp selection ring `--hv-selection-outline` (`rgba(226, 234, 244, 0.72)`); inactive outlines drop to `--hv-edge-dim` (`rgba(210, 222, 236, 0.50)`, `>= 4.4:1` over `#0B0F16`), with architectural card border `--hv-card-border` (`rgba(218, 228, 240, 0.16)`), hover border `--hv-card-border-hover` (`rgba(226, 236, 248, 0.34)`), and inset inner border `--hv-edge-inner` (`rgba(226, 234, 244, 0.36)`). Keyboard focus uses `--hv-focus-ring` (`#DCE6F2`, `>= 14.0:1` over `#0B0F16`).
- **Single-Layer Liquid Glass & Studio Backdrop:** `--hv-glass-tint` (`#121822`), `--hv-glass-crystal` (`rgba(18, 24, 34, 0.24)`), `--hv-glass-frosted` (`rgba(16, 21, 30, 0.54)`), `--hv-glass-solid` (`rgba(13, 17, 24, 0.88)`), `--hv-glass-active-bg` (`var(--hv-glass-crystal)`), `--hv-glass-blur` (`14px`), `--hv-glass-blur-fast` (`14px`), `--hv-glass-sat` (`170%`), `--hv-glass-filter` (`blur(14px) saturate(170%)`), plus `--hv-sky-studio-bg` default calm backdrop and opt-in Hubble `AM 0644-741` (`--hv-backdrop-image`). Reduced-transparency solid surface fallback is `--hv-surface` (`#0B0F16`).
- **Flat-Default Wings & Restrained Hover:** Floating Engine wings default to flat orientation (`data-tilt="flat"`, `3d` optionally selectable in `System`) and respond on hover with smooth `140ms ease` silver border & frosted surface lift (`--hv-card-border-hover`, `--hv-card-bg-hover`) with zero scanline sweeps or 3D jitter.

### 8.2 Holographic Ink, 4 Distinct 3-Cue Statuses & 5 Role Spectral Accents

| Category | Token | Value | WCAG CR over `--hv-surface` (`#0B0F16`) | Role / Cue |
| :--- | :--- | :--- | :--- | :--- |
| **Ink** | `--hv-text-primary` | `#F2F7FA` | `17.23:1` (`>= 4.5:1`) | Primary ink |
| **Ink** | `--hv-text-secondary` | `#B4C4CD` | `10.37:1` (`>= 4.5:1`) | Secondary labels |
| **Ink** | `--hv-text-tertiary` | `#A9BCC6` | `9.47:1` (`>= 4.5:1`) | Metadata & tabular indices |
| **Status** | `--hv-status-working` | `#5CF2A8` | `13.03:1` (`>= 4.5:1`) | `● Working` (filled dot + label) |
| **Status** | `--hv-status-idle` | `#8AD8F0` | `11.65:1` (`>= 4.5:1`) | `○ Idle` (hollow ring + label) |
| **Status** | `--hv-status-attention` | `#FFC857` | `12.08:1` (`>= 4.5:1`) | `▲ Attention` (outlined triangle + label) |
| **Status** | `--hv-status-offline` | `#FF8A8A` | `8.19:1` (`>= 4.5:1`) | `⊘ Offline` (slashed circle + label) |
| **UI Edge** | `--hv-edge-dim` | `rgba(210, 222, 236, 0.50)` | `>= 4.4:1` (`>= 3.0:1`) | Inactive chamfer outline |
| **Focus** | `--hv-focus-ring` | `#DCE6F2` | `>= 14.0:1` (`>= 3.0:1`) | Keyboard focus ring |
| **Role** | `--hv-role-root` | `#F2F7FA` | `—` | Root orchestration accent |
| **Role** | `--hv-role-architect` | `#FFD166` | `—` | Architect role accent |
| **Role** | `--hv-role-designer` | `#C084FC` | `—` | Designer role accent (authorized token) |
| **Role** | `--hv-role-engineer` | `#5CF2A8` | `—` | Engineer role accent |
| **Role** | `--hv-role-verifier` | `#FF9F43` | `—` | Verifier role accent |

### 8.3 Holographic Optics Modes & Boot-Up Motion

- **Glass Modes (`:root[data-glass="crystal|frosted|solid"]`):**
  - `crystal`: `--hv-glass-active-bg: var(--hv-glass-crystal)` (`0.24` alpha), `--hv-glass-blur: 14px`, `--hv-glass-sat: 170%`, `--hv-glass-filter: blur(14px) saturate(170%)`.
  - `frosted`: `--hv-glass-active-bg: var(--hv-glass-frosted)` (`0.54` alpha), `--hv-glass-blur: 22px`, `--hv-glass-sat: 190%`, `--hv-glass-filter: blur(22px) saturate(190%)`.
  - `solid`: `--hv-glass-active-bg: var(--hv-glass-solid)` (`0.88` alpha), `--hv-glass-blur: 6px`, `--hv-glass-sat: 120%`, `--hv-glass-filter: blur(6px) saturate(120%)`.
- **Chromatic Fringe Modes (`:root[data-fringe="vivid|subtle|off"]`):** Adjust `--hv-fringe-cyan`, `--hv-fringe-magenta`, and `--hv-fringe-strength` (`1.35`, `0.7`, `0`).
- **Wing Tilt Mode (`:root[data-tilt="flat"]`):** Flattens `--hv-tilt-left` and `--hv-tilt-right` to `perspective(1400px) rotateY(0deg)`.
- **Boot-Up Motion Tokens:** `--hv-motion-intent: 80ms`, `--hv-motion-lock: 140ms`, `--hv-motion-rise: 180ms`, `--hv-motion-open: 250ms`, `--hv-motion-close: 150ms`, `--hv-ease-boot: cubic-bezier(0.22, 1, 0.36, 1)`.

### 8.4 7-Harness Engineering Control Plane & Epistemic Gate Contract

Phase `h5-7harness-control-plane` aligns VetaOS Engine with the canonical 7-harness engineering control plane across 2 lane tiers (**6 Cloud Mapped on Earth** + **1 Local Unmapped**), epistemic verification gates, and Antigravity `run_workflow` orchestration primitives:

#### Canonical 7-Harness Registry & Spectral Tokens

| # | Harness (`id`) | Display Name | Lane Tier | Earth Anchor (`earthAnchorId`) | Location Chip | Spectral Token | Initial 3-Cue Status | Gate State | Workspace Mode | Repair Budget | Verifier |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `antigravity` | `Antigravity` | `cloud` (`mapped: true`) | `xai` (`35.1495, -90.049`) | `US · Relay` | `--hv-harness-antigravity` (`#D8E3F0`) | `● Working` | `VERIFIED` | `inherit` | `0/3` | `Codex` |
| 2 | `claude` | `Claude Code` | `cloud` (`mapped: true`) | `claude` (`37.7749, -122.4194`) | `SF · HQ` | `--hv-harness-claude` (`#FFB370`) | `● Working` | `AWAITING APPROVAL` | `branch` | `1/3` | `Codex` |
| 3 | `codex` | `Codex` | `cloud` (`mapped: true`) | `codex` (`37.764, -122.411`) | `SF · HQ` | `--hv-harness-codex` (`#5CF2A8`) | `● Working` | `VERIFIED` | `share` | `0/3` | `Gemini CLI` |
| 4 | `hermes` | `Hermes` | `cloud` (`mapped: true`) | `deepseek` (`30.2741, 120.1551`) | `APAC · Relay` | `--hv-harness-hermes` (`#FFD166`) | `▲ Attention` | `BLOCKED` | `branch` | `2/3` | `Codex` |
| 5 | `cursor` | `Cursor` | `cloud` (`mapped: true`) | `perplexity` (`37.791, -122.402`) | `SF · HQ` | `--hv-harness-cursor` (`#7CC8FF`) | `○ Idle` | `UNVERIFIED` | `share` | `0/3` | `Antigravity` |
| 6 | `gemini` | `Gemini CLI` | `cloud` (`mapped: true`) | `gemini` (`51.5349, -0.1257`) | `London · HQ` | `--hv-harness-gemini` (`var(--hv-role-designer)` / `#C084FC`) | `● Working` | `VERIFIED` | `inherit` | `0/3` | `Claude Code` |
| 7 | `ollama` | `Local Ollama` | `local` (`mapped: false`) | `null` (`Withheld / Unmapped`) | `Local · Private` | `--hv-harness-ollama` (`#94E2D5`) | `⊘ Offline` | `UNVERIFIED` | `inherit` | `0/3` | `Codex` |

- **Earth Bridge Invariant:** `js/earth.js` remains untouched; `js/shell.js` maps each cloud harness via `earthAnchorId` when dispatching `veta:harness-select` and safely rewrites Earth marker text labels via `textContent` (`syncEarthMarkerLabels()`), while `Local Ollama` remains strictly unmapped.
- **Epistemic Gate States (Color + Shape + Label):**
  - `VERIFIED` (`✓ VERIFIED`, green) — independent verifier signoff complete.
  - `AWAITING APPROVAL` (`◆ AWAITING APPROVAL`, amber) — worker output ready for human/orchestrator gate review.
  - `BLOCKED` (`▲ BLOCKED`, red) — failed gate or unmet upstream dependency.
  - `UNVERIFIED` (`○ UNVERIFIED`, neutral) — awaiting execution or verification pass.
- **Workspace Isolation Modes & Repair Budget:** Every harness and pipeline task declares `inherit`, `share`, or `branch` isolation, a `0/3`–`3/3` repair counter, and an independent `verifierName`.
- **Interactive Simulated Controls (`Design Sample · Simulated controls`):** Orbital Inspector (`#btn-orbital-approve`, `#btn-orbital-reject`, `#btn-orbital-pause`, `#btn-orbital-dispatch`), Fleet Inspector (`#btn-fleet-approve`, `#btn-fleet-reject`, `#btn-fleet-pause`, `#btn-fleet-dispatch`), and Pipelines Task Inspector (`#btn-pipeline-approve`, `#btn-pipeline-reassign`) run client-side simulated transitions with zero backend API calls and append timestamped `Design Sample` trace entries.
- **Antigravity Orchestration Mapping (`run_workflow`):** The default pipeline workspace (`VetaOS 7-Harness Orchestration`) models `phase: Intake & Lock` → `parallel: Tokens + Shell UI` → `pipeline: Worker Execution` → `phase: Red-Green SHA Gate` → `phase: Independent Verify` → `phase: Release Signoff` across all 7 harnesses.

### 8.5 Life OS Bento Mini-Windows, Holographic Body HUD & Savant Strip (`v2.1.0`)

Phase `v2.1.0` extends `styles/engine.css` with zero-raw-color, GPU-safe Studio Liquid Glass primitives for the four expanded Life OS and Savant surfaces (zero `backdrop-filter` on inner cards, cells, zones, or rows; all transitions restrained to `var(--motion-fast) ease` = `140ms`):

1. **Life Mini-Windows, Telemetry Charts & Streak Heatmap (`#panel-life`):**
   - `.veta-mini-windows`: Fluid `repeat(auto-fit, minmax(240px, 1fr))` grid locking to `4` columns at `>= 1280px`.
   - `.veta-mini-window`: Tier 2 calm silver interactive card (`--hv-card-border`, `--surface-content-regular`, hover `--hv-card-border-hover`) containing `.veta-mini-window-head`, `tabular-nums` `.veta-mini-window-val`, `.veta-mini-window-meta`, and `.veta-sparkline-svg`.
   - `.veta-graphs-row`: 2-up responsive telemetry grid (`minmax(360px, 1fr)`) hosting `.veta-chart-svg` (`.veta-chart-grid-line`, `.veta-chart-axis-text`, domain-coded `.veta-chart-bar.is-school|is-code|is-fitness|is-money`, `.veta-chart-line`, `.veta-chart-dot`) and 7-column `.veta-heatmap-grid` with `.veta-heat-cell` intensity levels (`.lvl-1` through `.lvl-4`, `.is-selected` `--hv-edge` outline).
2. **School 3-Window Portal (`#panel-school`):**
   - `.veta-school-timetable`: 5-day column grid (wrapping cleanly below `720px`) with `.veta-timetable-day`, `.veta-timetable-day-head`, and `.veta-timetable-block` (`.is-highlighted` via `--apple-blue-soft` + `--apple-blue`).
   - `.veta-ring-svg` (`96×96`): Progress donut primitives (`.veta-ring-track`, `.veta-ring-fill`, `.veta-ring-label`).
   - `.veta-vault-preview-split` & `.veta-vault-reader`: Split course/note preview (`minmax(220px, 0.9fr)` / `minmax(0, 1.4fr)`, single-column `< 900px`) with Tier 2 `--surface-recessed-bg` markdown reader.
3. **Fitness Spider-Man Holographic Body HUD (`#panel-fitness`):**
   - `.veta-body-hud-layout`: Two-column responsive HUD split (`minmax(300px, 0.95fr)` / `minmax(0, 1.35fr)`, stacking `< 960px`).
   - `.veta-body-stage` & `.veta-body-svg` (`max-width: 340px`): Recessed holographic figure stage with `.veta-hud-reticle`, `.veta-body-silhouette`, interactive `.veta-body-zone` (`--apple-blue-soft`, `--hv-accent` stroke at `0.78` opacity, highlighting to `--hv-edge` at `2.2` stroke-width and `1` opacity on `:hover`/`.is-active` in `140ms ease`), `.veta-body-callout`, and `.veta-biometric-rings`.
4. **Knowledge Savant Strip (`#panel-knowledge`):**
   - `.veta-savant-strip` & `.veta-savant-card`: Responsive quick-jump entity strip (`minmax(210px, 1fr)`) with Tier 2 Savant obsidian-navy cards (`--hv-radius-sharp`, `--hv-border-ice`, `--hv-panel-solid`) highlighting to `--hv-border-ice-active` / `--hv-panel-elevated` on hover and `--hv-accent-ice` / `--apple-blue-soft` on `.is-active`.

### 8.6 Savant-DNA Precision Geometry & Mass-Organization / Bulk Command / Undo Grammar (`v3.0.0`)

Phase `v3.0.0` (`v3.0-savant-precision-mass-org`) introduces Savant-DNA architectural framing (`tokens.json` `hv.savant.*` synced 1:1 with `styles/tokens.css`) and a zero-raw-color Bulk-Command & Undo grammar across all Life OS pillars and Vault/Knowledge surfaces:

1. **Savant Obsidian-Navy Tokens (`hv.savant.*`):**
   - Ground & Panels: `--hv-surface-obsidian` (`#06090F` dark / `#EEF3FA` light), `--hv-panel-solid` (`#0B0F1A` dark / `#F8FAFD` light), `--hv-panel-elevated` (`#0F1929` dark / `#EDF3FA` light), preserving `--hv-surface: #0B0F16` for Holographic HUD backward compatibility.
   - Ice Hairlines & Geometry: `--hv-border-ice` (`rgba(111, 227, 255, 0.16)` dark / `rgba(0, 102, 204, 0.16)` light), `--hv-border-ice-active` (`rgba(111, 227, 255, 0.44)` dark / `rgba(0, 102, 204, 0.42)` light), `--hv-accent-ice` (`#6FE3FF` dark / `#0066CC` light), and `--hv-radius-sharp: 3px`.
2. **Crisp `3px` Architectural Framing (`styles/engine.css`):**
   - `.veta-spine-card`, `.veta-kpi-tile`, `.veta-mini-window`, `.veta-savant-card`, `.veta-check-row`, `.veta-schedule-row`, `.veta-pulse-card`, and `.veta-vault-doc-btn` adopt `border-radius: var(--hv-radius-sharp)` (`3px`), `1px solid var(--hv-border-ice)` (`var(--hv-border-ice-active)` on hover), tight `clamp(12px, 1.15vw, 18px)` card padding, compact `--row-height-regular` (`34px`) row height, and subtle `inset 0 1px 0 var(--hv-border-ice)` top hairlines without muddy drop shadows or inner-row `backdrop-filter`.
3. **Mass-Organization, Selection & Bulk-Command UI:**
   - **Macro Action Strip (`.veta-macro-strip`):** Flex action strip (`gap: 8px`) inside pillar headers hosting `Mass Organize`, `Triage All`, `Select All`, and `⌘K Macros` controls.
   - **Row Selection Pill (`.veta-select-toggle` & `.is-selected`):** Crisp `16px × 16px` `3px`-radius checkbox pill inside selectable `.veta-check-row`, `.veta-schedule-row`, and `.veta-vault-doc-btn` items; `[aria-checked='true']` fills with `--hv-accent-ice` and `--hv-surface` ink, while selected rows display `border-color: var(--hv-border-ice-active)`, `border-left: 3px solid var(--hv-accent-ice)`, and `--apple-blue-soft` fill.
   - **Floating Bulk Action Bar (`#veta-bulk-bar` / `.veta-bulk-bar`):** Centered bottom Tier 1 bar (`bottom: 20px; z-index: 60; max-width: min(920px, calc(100vw - 32px)); background-color: var(--hv-panel-elevated); border: 1px solid var(--hv-border-ice-active)`) with `[hidden] { display: none; }` and tabular-nums `.veta-bulk-count` badge in `--hv-accent-ice`.
    - **Undo Toast Stack (`.veta-toast-region` & `.veta-toast`):** Bottom-right (`bottom: 20px; right: 24px; z-index: 70`) Tier 1 confirmation toasts (`--hv-panel-solid`, `--hv-border-ice-active`) for reversible bulk actions (`Undo`).
    - **Scoped Command Palette (`.v4-cmd-scope-banner` & `.v4-cmd-preview`):** Highlighted scope banner inside `#command-palette` (`--apple-blue-soft`, `12px` UI sans, borderless header rhythm) paired with truncated `.v4-cmd-preview` command subtitles.

### 8.7 Clean Sans Overhaul, Borderless Rhythm, E.D.I.T.H. HUD, Portals & AI Controller (`v4.0.0`)

Phase `v4.0.0` (`v4.0-edith-ai-portals-clean-sans`) refines typography, list clarity, brand identity, embedded portals, biometric connectors, and AI screen control across `tokens.json`, `styles/tokens.css`, and `styles/engine.css` (zero raw color literals in `engine.css`; all dark + light tokens 1:1 synced):

1. **Brand Logo Sprite (`.veta-logo-sprite`):** `24×24px` crisp emblem framing inside `#veta-brand-logo` (`assets/sprites/vetaos-logo-sprite.png`), `--hv-chamfer-sm` corner, `--hv-logo-specular` hairline border, `object-fit: cover`, and subtle `--hv-logo-glow` hover state without 3D tilt.
2. **Clean Typography & Borderless Vertical Rhythm:**
   - Drops `'Sora'` and `'Geist'` from `--font-display` / `--font-ui` in favor of `-apple-system, BlinkMacSystemFont, "SF Pro Display", "IBM Plex Sans", "Inter", system-ui, sans-serif` with `-0.02em` display tracking and compact `0em`–`0.03em` metadata tracking.
   - Restricts `--font-mono` (`"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`) strictly to numerals, tabular stats, ports, IDs, and `.v4-kbd` shortcut badges.
   - Eliminates noisy horizontal `border-bottom` / `border-top` lines between consecutive rows in `#system-security-posture`, `#system-provenance-register`, `#harness-inspector`, `.inspector-dl-row`, `.dense-row`, `.veta-check-row`, and `.veta-schedule-row`, replacing them with clean spacing, `--hv-row-zebra`, and `--hv-glass-hover`.
3. **VetaOS AI Slide-Over Controller (`.veta-ai-drawer` & `.veta-ai-action-popup`):**
   - Right-side Tier 1 obsidian glass slide-over (`.veta-ai-drawer.is-open`, `--hv-ai-drawer-bg`) featuring `.veta-ai-header`, `.veta-ai-context-bar`, `.veta-ai-chips`, `.veta-ai-messages` (`.veta-ai-msg--assistant` / `.veta-ai-msg--user`), and `.veta-ai-input-row`.
   - Fixed bottom-right `.veta-ai-action-popup` summarizing AI-driven UI actions with an accessible `#veta-ai-undo-btn` rollback button.
4. **Embedded Architectural Portals (`.veta-portal-frame`):**
   - Houses Brightspace (`#school-brightspace-window`) and Savant Olympus (`#knowledge-olympus-window`) inside a crisp obsidian bezel (`.veta-portal-bar`, `--hv-portal-chrome`), `.veta-portal-slot-badge` port/slot indicator, `.veta-portal-tabs` switcher, and `.veta-portal-body` / `.veta-portal-rail` layout.
5. **E.D.I.T.H. AR Body HUD & Health Connectors (`.edith-hud-stage` & `.veta-connector-strip`):**
   - Thin hairline vector HUD (`.edith-hud-stage`, `.edith-reticle`, `.edith-leader-line`, `.edith-callout-value`) with amber caution highlighting (`.edith-zone--caution`, `--hv-edith-caution`, `--hv-edith-caution-soft`) for muscle/recovery zones `< 90%` readiness.
   - `.veta-connector-strip` and `.veta-connector-card` framing **Hevy Pro API**, **Fitdays (Apple Health / MetricBridge)**, and **MyFitnessPal (Apple Health / MetricBridge)** sync cards.
6. **Cleaned Engine Bar:** Scoped Engine controls and topbar navigation use crisp UI sans typography without stretched tracking or noisy row dividers.

### 8.8 Figma Auto-Organized System, Athena Copilot Elevation, Living Mascots & Active-Only Thinking Orbs (`v5.0.0`)

Phase `v5.0.0` reconciles the live UI against `06 VetaOS v5 — Organized System & Screens` inside [VetaOS Figma (`mqT70b3YaSmerkcWkvAIFx`)](https://www.figma.com/design/mqT70b3YaSmerkcWkvAIFx) and enforces strict 8pt research spacing (`gap: 16px`, card `padding: 16px 20px`, inner stack `12px`):

1. **VetaOS Athena Copilot Elevation (`#veta-ai-drawer` & `#veta-ai-popup`):**
   - Message cards accept both `.veta-ai-msg.is-assistant` / `.veta-ai-msg--assistant` and `.veta-ai-msg.is-user` / `.veta-ai-msg--user`, preventing background blending (`--hv-ai-bubble-assistant` / `--hv-ai-bubble-user` + crisp `1px` borders).
   - Dedicated elevated composer (`#veta-ai-form` / `.veta-ai-input-row` with `--hv-panel-elevated`, `--hv-border-ice-active`, and clear `Send` button) stays 100% unobstructed because `.veta-ai-action-popup` anchors top-center below `#v4-topbar`.
2. **Living Mascot Stage & Active-Only Thinking Orbs:**
   - Athena displays a living companion avatar inside `.veta-mascot-stage` (`#veta-ai-living-sprite`) and moves a rotating Thinking Orb (`.veta-thinking-orb-live.is-animated`) strictly beside the latest assistant message.
   - In Engine (`#harness-dock`), idle harness rows render each harness's animated character mascot/logo (`.harness-mascot-img.is-animated`) without Thinking Orb clutter; the animated Thinking Orb appears ONLY next to the targeted `#harness-comm-bar`, latest `#harness-comm-stream` reply, and the actively messaged harness row (`state.activeMessagedHarnessId`).
3. **Minimal Engine Map Bar (`#orbital-controls`):** Removes `−`/`+` zoom buttons, retaining strictly the `Pipelines →` handoff control (`#btn-orbital-to-pipelines`).
