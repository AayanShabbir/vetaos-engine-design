# VetaOS Engine Design System (`DESIGN-SYSTEM.md`)

- **Version:** `1.1.0` (Phase `h1-tokens-and-hubble`, building on `p1-design-system`)
- **Status:** Canonical Design System Specification (`styles/tokens.css` + `tokens.json` synced 1:1)
- **Durable Vault Mirror:** `/Users/aayan/Documents/VetaVault/Knowledge/vetaos-design-system.md` (byte-identical)
- **Direction:** Canonical `Vetaos.pen` Holographic HUD + `v5` Spatial Shell (`45°` chamfers, Crystal Liquid Glass, cyan+magenta lens refraction, Hubble `AM 0644-741` backdrop) layered over the persistent 3D Earth core, with legacy compatibility tokens preserved
- **Target Frame:** Viewport-locked desktop (`1440×900` baseline and `1920×1080` widescreen) with persistent 3D atmospheric Earth backdrop

---

## 1. Foundations

VetaOS Engine uses a physically grounded two-layer optical material model derived from Apple macOS Tahoe (v26) and macOS Golden Gate (v27) refinements:

### 1.1 Optical Liquid Glass Formula & 3 Translucency Presets

Floating interface chrome lets the live 3D Orbital Earth and atmospheric horizon breathe visibly through every surface while preserving crisp typography via specular rims, darkened outer edge contrast diffusion, and subtle text-shadow anchoring:

| Preset | Selector | Dark `--glass-liquid-bg` | Light `--glass-liquid-bg` | Backdrop Filter | Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Clear** | `:root[data-glass="clear"]` | `rgba(6, 9, 15, 0.26)` (`0.22–0.30`) | `rgba(248, 250, 253, 0.26)` (`0.22–0.30`) | `blur(14px) saturate(165%) brightness(1.06)` | Maximum atmospheric Earth visibility behind Orbital & Spatial Pipelines |
| **Liquid (Default)** | `:root` / `:root[data-glass="liquid"]` | `rgba(8, 12, 20, 0.40)` (`0.34–0.44`) | `rgba(246, 249, 253, 0.40)` (`0.34–0.44`) | `blur(20px) saturate(180%) brightness(1.06)` | Default balanced Golden Gate glass across all 6 destinations |
| **Tinted** | `:root[data-glass="tinted"]` | `rgba(8, 12, 20, 0.70)` (`0.66–0.76`) | `rgba(246, 249, 253, 0.70)` (`0.66–0.76`) | `blur(22px) saturate(165%) brightness(1.02)` | Higher opacity glass for bright daylight backdrops or dense reading sessions |
| **Reduced Transparency** | `:root[data-transparency="reduced"]` & `@media (prefers-reduced-transparency: reduce)` | `#0b0f17` (solid `1.00`) | `#f2f6fc` (solid `1.00`) | `none` | Accessibility solid fallback with zero blur cost |

### 1.2 Specular Rims & Contrast Diffusion

- **Top-weighted specular highlight (`--glass-specular`, `--glass-rim-top`):** `inset 0 1px 0` catches simulated overhead illumination (`rgba(255, 255, 255, 0.28)` dark / `0.72` light), supported by softer lateral flanks (`--glass-specular-flank`) and cool bottom refraction (`--glass-specular-bottom`).
- **Darkened edge contrast diffusion (`--glass-edge-diffusion`):** Outer drop shadow (`0 22px 52px rgba(0, 0, 0, 0.56)` dark / `0 18px 42px rgba(15, 28, 48, 0.18)` light) separates floating glass planes from bright Earth cloud highlights without opaque slabs.
- **Text luminance guard (`--glass-text-shadow`):** Subtle `0 1px 2px rgba(3, 6, 12, 0.52)` in dark mode (`0 1px 1px rgba(255, 255, 255, 0.55)` in light mode) stabilizes labels over moving textures.

### 1.3 Functional Layer vs. Content Layer (Zero Stacked Row Blur)

- **Tier 1 — Functional Layer:** `backdrop-filter` is permitted **only** on outer floating chrome: the `62px` glass side rail, `44px` floating topbar, outer split-view pane containers, `⌘K` command palette dialog, popovers, and the outer inspector drawer shell.
- **Tier 2 — Content Layer:** Dense tables, metric strips, roster rows, inspector `<dl>` blocks, Knowledge prose panes, and SVG DAG nodes use lightweight frosted reading plates (`--surface-content-regular` at `0.50` alpha, `--surface-content-thick` at `0.78–0.80`, `--surface-node-bg` at `0.86–0.88`) separated by `1px` `--border-hairline` dividers. **Zero stacked `backdrop-filter` on individual rows or DAG nodes** keeps scrolling and WebGL locked at 60fps.

### 1.4 Persistent 3D Atmospheric Earth Backdrop

- The Three.js 3D Orbital Earth remains mounted at `z-index: 0` behind **all 6 tabs** (`Orbital · Pipelines · Fleet · Overview · Knowledge · System`) over `--bg-aurora-field`.
- On `Orbital`, the globe occupies full focal clarity; on the other 5 tabs, it softly recedes as an atmospheric depth field refracted through the Tier 1 glass shells and frosted Tier 2 reading plates, pausing cleanly under `prefers-reduced-motion` or `[data-motion="reduced"]`.

---

## 2. Color & Accessibility Contract

### 2.1 Dark (Default) & Light Palettes

- **Dark Void & Atmospheric Field:** `#05070c` (`--bg-void`), `#0a1422` (`--bg-depth`), `#0d1d30` (`--bg-slate-deep`), `#f5f8fc` (`--text-primary`), `#d6e0ee` (`--text-secondary`), `#b8c6da` (`--text-tertiary`).
- **Light Daylight Field (`:root[data-theme="light"]`):** `#e8eff8` (`--bg-void`), `#dce6f3` (`--bg-depth`), `#cedbea` (`--bg-slate-deep`), `#0b1220` (`--text-primary`), `#1f2d42` (`--text-secondary`), `#324156` (`--text-tertiary`).
- **Tokenized Chromatic Restraint (Zero Arbitrary Neon Spam):** Arbitrary un-tokenized magenta/purple hexes (`#ff00ff`, `#d946ef`, `#a855f7`, `#9333ea`, `#8b3dff`) are banned across all tokens, stylesheets, and SVG chrome. Under the canonical `Vetaos.pen` Holographic HUD spec, `--hv-fringe-magenta` (`#FF5CD866`) and `--hv-role-designer` (`#C084FC`) are explicitly authorized tokens for optical lens refraction and Designer role identity only.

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

### 3.1 Offline-Safe Geist Font Stack

Remote Google Fonts CDN requests are strictly forbidden. Font stacks prioritize `Geist` / `Geist Mono` when installed locally on the host and fall back cleanly to self-hosted local `assets/fonts/` WOFF2 faces (`IBM Plex Sans`, `IBM Plex Mono`, `Sora`) and Apple system UI fonts:

- `--font-ui`: `'Geist', 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, system-ui, sans-serif`
- `--font-display`: `'Geist', 'Sora', -apple-system, BlinkMacSystemFont, system-ui, sans-serif`
- `--font-mono`: `'Geist Mono', 'IBM Plex Mono', ui-monospace, 'SF Mono', monospace`

### 3.2 Dual Scale Ramps & Numerical Discipline

1. **Dense Cockpit Scale (`24 / 16 / 13 / 11`):** Used in `Overview`, `Fleet`, `Pipelines` tables/inspectors, and telemetry strips:
   - `24px` (`--text-cockpit-metric`, weight `600`, `tabular-nums`): Primary KPI/telemetry counters.
   - `16px` (`--text-cockpit-sub`, weight `600`): Section and bento pane headers.
   - `13px` (`--text-cockpit-body`, weight `400/500`): Dense table cells, controls, inspector key-values.
   - `11px` (`--text-cockpit-micro`, weight `500`, `tabular-nums`): Compact rail labels, mono micro-timestamps, badge pills.
2. **Hero & Reader Scale (`32 / 20 / 15 / 12`):** Used in `Knowledge` long-form reader and view hero headers:
   - `32px` (`--text-reader-hero`, weight `600`): View display hero titles.
   - `20px` (`--text-reader-heading`, weight `600`): Document section headings.
   - `15px` (`--text-reader-body`, weight `400`, `line-height: 1.6`, `max-width: 68ch`): Knowledge prose.
   - `12px` (`--text-reader-caption`, weight `500`): Captions, backlink metadata, citations.
3. **Copy & Layout Density Rules:**
   - **Sentence case everywhere:** No wide-tracked `ALL-CAPS` shouting headers.
   - **`font-variant-numeric: tabular-nums`:** Mandatory on every metric, queue depth, latency, timestamp, and count badge.
   - **Compact row heights:** `28px` (`--row-height-compact`) for dense lists/table rows, `34px` (`--row-height-regular`) for primary interactive rows.
   - **Hairline dividers over nested boxes:** Separate rows and sub-regions with `1px solid var(--border-hairline)` instead of wrapping every sub-item in heavy dark cards.
   - **Whitespace budget:** On `1440×900`, no operational panel (`Overview`, `Fleet`, `Knowledge`, `System`) may leave `> 20%` dead empty vertical or horizontal whitespace.
   - **Strict 8pt spatial scale:** Spacing steps strictly use `8, 16, 24, 32, 40, 48, 64` (`4px` reserved exclusively for hairline gaps and micro-ticks).

---

## 4. Layout & Navigation Grammar

### 4.1 Slim `62px` Glass Side Rail (Single Navigation Source)

- **Dimensions:** `--rail-width: 62px`, `left: 16px`, `--radius-capsule: 24px`, `padding: 8px`, Tier 1 Liquid Glass shell.
- **6 Fixed Destinations (`Orbital · Pipelines · Fleet · Overview · Knowledge · System`):**
  1. `Orbital` (`1`) — 3D Earth & harness cluster observatory
  2. `Pipelines` (`2`) — Full spatial SVG DAG & stage flow
  3. `Fleet` (`3`) — 3-pane harnesses & agent roles workbench
  4. `Overview` (`4`) — 5-panel high-density Command Bento
  5. `Knowledge` (`5`) — Dedicated Savant Knowledge Sector workspace (`Design Sample`)
  6. `System` (`6`) — Liquid Glass Optics & Token Studio, runtime posture, provenance
- **Rail Item Anatomy:** `44px` hit target (`--rail-hit-target`), crisp `20px` luminous icon, tight `10px–11px` sentence-case label, optional `tabular-nums` count pill, and bottom utility triggers (`⌘K`, Glass Preset cycler `Clear / Liquid / Tinted`, Dark/Light theme toggle).
- **Zero Duplicate Chrome:** Zero fake macOS menu bars (`Apple / File / Edit / 9:41 AM`) and zero duplicate bottom docks or redundant topbar tab strips.

### 4.2 Compact `44px` Floating Glass Topbar

- **Dimensions:** `--topbar-height: 44px`, `top: 16px`, `left: 90px` (`--safe-left`), `right: 16px`, `--radius-pill: 999px` (or `24px`), Tier 1 Liquid Glass.
- **Contents:** Active view title + quiet `Design Sample` / `Simulated` truth pill + compact 5-item `tabular-nums` telemetry strip + Refresh & Inspector toggle (`>= 28px` hit targets via `--hit-target-min`).

### 4.3 Split-View, Bento & Collapsible Right Inspector

- **3-Pane Split & Bento Geometry:** Left navigator/roster (`--roster-width: 248px`), fluid center workspace (`NavigationSplitView` / 5-panel Bento), and shared collapsible right glass inspector (`--inspector-width: 340px` at `>= 1600px`, `312px` at `< 1600px`).
- **Safe-Area Contract:** `--safe-top: 72px`, `--safe-bottom: 68px`, `--safe-left: 90px`, `--safe-right-inspector: 372px` (`344px` at `1440×900`). Uniform concentric radii (`--radius-capsule: 24px`, `--radius-island: 20px`, `--radius-panel: 14px`, `--radius-row: 10px`, `--radius-sm: 8px`).
- **Keyboard Order & Shortcuts:** `1–6` tab jump, `ArrowUp`/`ArrowDown` rail navigation, `⌘K` command palette, `Arrow` pan / `+/-` zoom / `0` fit in Pipelines, `Tab` across scrollable panes, `Escape` closes popovers/dialogs.

---

## 5. Component & 5-State Spec

Every interactive component in VetaOS Engine MUST support the complete 5-state contract (`default`, `hover`, `active-selected`, `empty`, `error`) plus visible `2px` `--focus-ring-color` keyboard focus (`2px` offset) and `>= 28px` hit targets:

| Component | Default | Hover | Active / Selected | Empty | Error |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Glass Shell** (`.v4-liquid-glass`) | `--glass-liquid-bg` + `--glass-filter-liquid` + specular rim + edge diffusion | Subtle rim luminance lift | Active focus border (`--glass-rim-active`) | Renders honest empty slot copy; never collapses frame | `--apple-red-border` outline + recovery action |
| **Slim Rail Item** | Quiet `--text-secondary` icon & label | `--glass-liquid-hover` fill | `--glass-liquid-active` lens + `--apple-blue` left accent tick + `--text-primary` | N/A (6 fixed destinations) | Badge displays red `✕` if destination reports fault |
| **Metric Strip** | `tabular-nums` value + unit + `Design Sample` tag | Subtle surface tint on clickable metric | Highlights linked filter/tab | Shows `0` or `—` with `No data yet` tooltip | Shows `Error` + red `✕` + retry trigger |
| **Dense Table Row** | `28–34px` height, `1px` hairline bottom divider, zero blur | `--surface-content-hover` | `--apple-blue-soft` fill + `--apple-blue-border` left bar | Centered `"No matching items"` + `Clear filters` button | Inline `--apple-red-soft` row banner + retry |
| **Status Pill** | Status color + mandatory shape glyph (`●`, `▲`, `✕`, `✓`) + word | Border contrast boost | Pressed/filter-active ring | `○ Queued` / `— Unavailable` | `✕ Failed` or `✕ Error` (`--apple-red-label` + outlined cross) |
| **OR/AND Filter Bar** | Group chips (`OR` within group, `AND` across groups) + search | `--surface-control-hover` | `--apple-blue-soft` + `--apple-blue-border` + check | `"0 results match filters"` + one-click `Reset` | Validation message on invalid query syntax |
| **DAG Node & Conduit** | Tier 2 `--surface-node-bg` (zero blur), 3-layer SVG Bézier conduit | `--surface-node-hover` + connected conduit highlight | `--surface-node-selected` + `--apple-blue` border + neighborhood focus | `"No tasks recorded"` or 4-lane zero-edge constellation | `--apple-red-border` node + `Failed` badge |
| **Inspector Drawer** | Collapsible Tier 1 outer frame + Tier 2 `--surface-recessed-bg` wells | Collapse/action button hover | Focused field / active tab highlight | `"Select an item to inspect"` guidance | Inline fault details + `Retry` |
| **Command Palette (`⌘K`)** | Centered Tier 1 modal + search input + grouped commands | Row hover highlight | Keyboard-selected row (`--apple-blue-soft`) | `"No commands or items match"` + clear query | Inline command error notice |
| **Transparency Slider** | Segmented / stepped control (`Clear` · `Liquid` · `Tinted`) | Thumb highlight + tooltip | Active preset pill (`--apple-blue`) | Disabled notice when `Reduce Transparency` is active | Reverts cleanly to `Liquid` fallback |

**Design-Data Honesty Rule:** All non-live showcase data in Engine surfaces MUST carry a quiet, visible `Design Sample` or `Simulated` badge (`--apple-amber-soft` / `--status-neutral-soft`) so prototype views never claim live backend execution.

---

## 6. Motion & Restraint Spec

- **Single Damped Curve:** `--ease-settle: cubic-bezier(0.22, 1, 0.36, 1)` (critical damping settle, zero spring overshoot bounce).
- **Duration Scale:**
  - `--motion-fast: 140ms` — micro-interactions, hover states, focus rings, chip toggles.
  - `--motion-base: 200ms` — rail lens transitions, filter expansions, popover fades.
  - `--motion-settle: 280ms` — inspector drawer slide, modal entry, orbital settle (`< 350ms` ceiling).
- **GPU Compositor Only:** Animate **only** `transform` and `opacity` (plus SVG `stroke-dashoffset` for active conduits when motion is enabled). Never animate `width`, `height`, `top`, `left`, or `backdrop-filter` blur radius.
- **Reduced Motion Parity (`prefers-reduced-motion: reduce` & `:root[data-motion="reduced"]`):** Sets `--motion-fast: 0ms`, `--motion-base: 0ms`, `--motion-settle: 0ms`, clamps animations/transitions to `0.001ms`, pauses 3D Earth rotation/clouds and SVG conduit pulses while keeping all 5 component states legible.

---

## 7. Domain Boundary Note

- **Engine Surfaces (`Orbital`, `Pipelines`, `Fleet`, `Overview`, `System`):** Pure VetaOS Engine control-plane UI surfaces authored design-first with clearly labeled `Design Sample` / `Simulated` datasets. Zero Savant backend endpoints, live MCP calls, or local daemon URLs are wired in this design system or Phase `p1`–`p3` UI build.
- **Reserved Knowledge Sector (`Knowledge`):** The `Knowledge` tab is structurally aligned with the future Savant Knowledge Graph workspace (`pages/07-savant.md`: searchable entity index, tag filters, interactive node-link graph, structured note reader, and backlinks inspector) and is explicitly labeled `Design Sample · Savant Knowledge Sector` until a later authorized integration phase wires Savant APIs.

---

## 8. Holographic HUD Layer (`Vetaos.pen` + `v5` Spatial Shell)

Phase `h1-tokens-and-hubble` encodes the canonical `Vetaos.pen` Holographic HUD `hv-*` token layer (`tokens.json` + `styles/tokens.css`, 1:1 synced) alongside preserved legacy compatibility tokens so Phases `h2` and `h3` can upgrade the spatial shell around the untouched `js/earth.js` 3D Earth core.

### 8.1 Core Geometry & Optical Principles (`Cut, don't round`)

- **45° Chamfered Corners:** `--hv-chamfer-sm: 6px` (tabs, chips), `--hv-chamfer-md: 8px` (rows, fields, buttons), `--hv-chamfer-lg: 12px` (featured rows), `--hv-chamfer-panel: 14px` (inspector and primary floating wings). Circular radii are reserved exclusively for round elements (orbital rings, status dots, spherical badges).
- **One Bright Element & Cyan Interactivity:** `--hv-accent` (`#6FE3FF`) marks selection, links, actions, and 12-notch context meter ticks. Active borders carry `--hv-edge` (`#9FEBFF`); inactive outlines drop to `--hv-edge-dim` (`rgba(127, 227, 255, 0.55)`, `4.56:1` over `#0A141C`), with inset inner borders `--hv-edge-inner` (`#5FD8F280`) and keyboard focus `--hv-focus-ring` (`#5FD8F2`, `11.15:1` over `#0A141C`).
- **Single-Layer Crystal Liquid Glass & Chromatic Lens Refraction:** `--hv-glass-tint` (`#0B2A38`), `--hv-glass-crystal` (`rgba(11, 42, 56, 0.16)`), `--hv-glass-frosted` (`rgba(10, 26, 42, 0.48)`), `--hv-glass-solid` (`rgba(8, 18, 30, 0.86)`), `--hv-glass-active-bg` (`var(--hv-glass-crystal)`), `--hv-glass-blur` (`14px`), `--hv-glass-sat` (`170%`), `--hv-glass-filter` (`blur(14px) saturate(170%)`), plus optical fringes `--hv-fringe-magenta` (`#FF5CD866`) and `--hv-fringe-cyan` (`#5CF0FF66`) at `--hv-fringe-strength: 1`. Reduced-transparency solid surface fallback is `--hv-surface` (`#0A141C`).
- **Tilted Floating Wings & Hubble Deep-Space Backdrop:** `--hv-tilt-left` (`perspective(1400px) rotateY(2.5deg)`) and `--hv-tilt-right` (`perspective(1400px) rotateY(-2.5deg)`) cant the floating side wings toward the central 3D Earth core over the vendored **Hubble Ring Galaxy AM 0644-741** deep-space backdrop (`--hv-backdrop-image: url('../assets/hubble-backdrop.jpg')`).

### 8.2 Holographic Ink, 4 Distinct 3-Cue Statuses & 5 Role Spectral Accents

| Category | Token | Value | WCAG CR over `--hv-surface` (`#0A141C`) | Role / Cue |
| :--- | :--- | :--- | :--- | :--- |
| **Ink** | `--hv-text-primary` | `#F2F7FA` | `17.23:1` (`>= 4.5:1`) | Primary ink |
| **Ink** | `--hv-text-secondary` | `#B4C4CD` | `10.37:1` (`>= 4.5:1`) | Secondary labels |
| **Ink** | `--hv-text-tertiary` | `#A9BCC6` | `9.47:1` (`>= 4.5:1`) | Metadata & tabular indices |
| **Status** | `--hv-status-working` | `#5CF2A8` | `13.03:1` (`>= 4.5:1`) | `● Working` (filled dot + label) |
| **Status** | `--hv-status-idle` | `#8AD8F0` | `11.65:1` (`>= 4.5:1`) | `○ Idle` (hollow ring + label) |
| **Status** | `--hv-status-attention` | `#FFC857` | `12.08:1` (`>= 4.5:1`) | `▲ Attention` (outlined triangle + label) |
| **Status** | `--hv-status-offline` | `#FF8A8A` | `8.19:1` (`>= 4.5:1`) | `⊘ Offline` (slashed circle + label) |
| **UI Edge** | `--hv-edge-dim` | `rgba(127, 227, 255, 0.55)` | `4.56:1` (`>= 3.0:1`) | Inactive chamfer outline |
| **Focus** | `--hv-focus-ring` | `#5FD8F2` | `11.15:1` (`>= 3.0:1`) | Keyboard focus ring |
| **Role** | `--hv-role-root` | `#F2F7FA` | `—` | Root orchestration accent |
| **Role** | `--hv-role-architect` | `#FFD166` | `—` | Architect role accent |
| **Role** | `--hv-role-designer` | `#C084FC` | `—` | Designer role accent (authorized token) |
| **Role** | `--hv-role-engineer` | `#5CF2A8` | `—` | Engineer role accent |
| **Role** | `--hv-role-verifier` | `#FF9F43` | `—` | Verifier role accent |

### 8.3 Holographic Optics Modes & Boot-Up Motion

- **Glass Modes (`:root[data-glass="crystal|frosted|solid"]`):**
  - `crystal`: `--hv-glass-active-bg: var(--hv-glass-crystal)` (`0.16` alpha), `--hv-glass-blur: 14px`, `--hv-glass-sat: 170%`, `--hv-glass-filter: blur(14px) saturate(170%)`.
  - `frosted`: `--hv-glass-active-bg: var(--hv-glass-frosted)` (`0.48` alpha), `--hv-glass-blur: 22px`, `--hv-glass-sat: 190%`, `--hv-glass-filter: blur(22px) saturate(190%)`.
  - `solid`: `--hv-glass-active-bg: var(--hv-glass-solid)` (`0.86` alpha), `--hv-glass-blur: 6px`, `--hv-glass-sat: 120%`, `--hv-glass-filter: blur(6px) saturate(120%)`.
- **Chromatic Fringe Modes (`:root[data-fringe="vivid|subtle|off"]`):** Adjust `--hv-fringe-cyan`, `--hv-fringe-magenta`, and `--hv-fringe-strength` (`1.35`, `0.7`, `0`).
- **Wing Tilt Mode (`:root[data-tilt="flat"]`):** Flattens `--hv-tilt-left` and `--hv-tilt-right` to `perspective(1400px) rotateY(0deg)`.
- **Boot-Up Motion Tokens:** `--hv-motion-intent: 80ms`, `--hv-motion-lock: 140ms`, `--hv-motion-rise: 180ms`, `--hv-motion-open: 250ms`, `--hv-motion-close: 150ms`, `--hv-ease-boot: cubic-bezier(0.22, 1, 0.36, 1)`.
