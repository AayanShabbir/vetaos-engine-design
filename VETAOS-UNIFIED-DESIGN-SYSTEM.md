# VetaOS V4 — Unified Design System (`VETAOS-UNIFIED-DESIGN-SYSTEM.md`)

- **Document Role:** Binding Design & Engineering Contract for VetaOS V4 (`v4-apple-hd-unified`)
- **Design Direction:** Apple HD Liquid Glass + Savant Uniformity ("One Designer, One OS")
- **Target Repository:** `/Users/aayan/code/vetaos-engine-design/` (branch `v4-apple-hd-unified`)
- **Authority:** Synthesizes `evidence/v4-phase1/research-dossier.md`, Apple HIG (`Materials`, `Tab bars`, `Sidebars`, `Ornaments`, `Color`, `Typography`, `Accessibility`, `Motion`), `tests/test_v4_gates.py`, and the inspected visual north-star concepts (`northstar-01-orbital-liquid-glass.png`, `northstar-02-spatial-pipelines.png`, `northstar-03-unified-tabs.png`) with all identified visual pitfalls explicitly eliminated.

---

## 1. Design Philosophy & Brand Voice

VetaOS V4 replaces V3's stitched two-page layout (a 3D Orbital hero stacked above a flat 3-column boxed pipeline grid) with **one viewport-locked spatial operating system**. Every tab must read as though one Apple/Savant design director authored the entire surface:

1. **One OS, Six Real Destinations:** `Orbital`, `Pipelines`, `Fleet`, `Overview`, `Knowledge`, and `System` share a single full-bleed atmospheric backdrop, one floating Liquid Glass navigation rail, one top command-and-truth ornament (`⌘K`), one concentric corner geometry, one collapsible contextual inspector pattern, and one strict truth-badge grammar.
2. **Calm Precision Over SaaS Noise:** Primary interface mode is **Operate** (high scannability, predictable spatial anchors, tabular numerals, low-chroma chrome that recedes behind live data), paired with **Experience** on the full-bleed 3D Orbital Earth and Spatial Pipelines stages and **Read** on the Knowledge station.
3. **Optical Restraint:** Liquid Glass belongs **exclusively** to floating navigation, command, and toolbar chrome hovering above content. Content cards, lists, and animated graph nodes sit on calm, dark translucent or recessed surfaces with crisp specular hairlines and guaranteed contrast (`>= 4.5:1`).
4. **Radical Data Truthfulness:** Never invent telemetry, fake KPI numbers, synthetic sparklines, or decorative signal meters. Live metrics come strictly from `/api/savant/snapshot` and `/api/health`; static provenance comes from verified local manifests; unimplemented stations carry explicit `Preview` or `Simulated` badges; disconnected collectors state `Unavailable — no live collector wired`.
5. **Voice & Microcopy Rules:**
   - Sentence case everywhere (no `ALL-CAPS` body headers or shouted labels; max 2 short kickers per screen).
   - Direct, plain-language labels (`Orbital`, `Pipelines`, `Fleet`, `Overview`, `Knowledge`, `System`).
   - Honest inline disclosures (`Illustrative orbital arc (anchor only — no live traffic)`, `Read-only surface: no authorized write endpoint`).

---

## 2. Exact Token Contract (`styles/tokens.css`)

> **Zero Raw Color Rule (`tests/test_v4_gates.py` gate #3):** `styles/engine.css` MUST contain **zero** raw `#hex` or `rgb()`/`rgba()` literals outside comments. Every color, gradient, rim, border, and shadow MUST be defined in `styles/tokens.css` and consumed via `var(--...)`.

### 2.1 Void, Atmospheric Depth & Semantic Accents

```css
/* styles/tokens.css — V4 Canonical Apple HD Liquid Glass Tokens */
:root {
  color-scheme: dark;

  /* --- 1. Obsidian Void & Subtle Atmospheric Blue-Slate Depth (Zero Magenta / Zero Purple) --- */
  --bg-void: #05070c;
  --bg-depth: #0a1422;
  --bg-slate-deep: #0d1d30;
  --bg-aurora-field:
    radial-gradient(110% 68% at 50% -8%, rgba(12, 74, 96, 0.42) 0%, transparent 58%),
    radial-gradient(58% 48% at 84% 18%, rgba(0, 145, 255, 0.10) 0%, transparent 64%),
    radial-gradient(circle at 50% 48%, #0a1b2e 0%, #05070c 74%);
  --bg-pipeline-grid: radial-gradient(circle, rgba(218, 228, 242, 0.14) 1px, transparent 1px);
  --bg-scrim: rgba(5, 7, 12, 0.88);
  --bg-transparent: transparent;

  /* --- 2. Apple HIG Dark System Accents & Strict Semantic Roles --- */
  --apple-blue: #0091ff;                         /* Active selection / navigation / primary focus / resting conduit */
  --apple-blue-soft: rgba(0, 145, 255, 0.16);
  --apple-blue-border: rgba(0, 145, 255, 0.52);
  --apple-blue-glow: rgba(0, 145, 255, 0.28);

  --apple-amber: #ff9220;                        /* Active flow / critical path / attention / simulated & preview badge */
  --apple-amber-soft: rgba(255, 146, 32, 0.16);
  --apple-amber-border: rgba(255, 146, 32, 0.56);
  --apple-amber-glow: rgba(255, 146, 32, 0.28);

  --apple-green: #30d158;                        /* Healthy / done / live verified bridge */
  --apple-green-soft: rgba(48, 209, 88, 0.16);
  --apple-green-border: rgba(48, 209, 88, 0.50);

  --apple-red: #ff4245;                          /* Error / offline / blocked hazard */
  --apple-red-soft: rgba(255, 66, 69, 0.16);
  --apple-red-border: rgba(255, 66, 69, 0.54);

  --status-neutral: #9aa7b8;
  --status-neutral-soft: rgba(154, 167, 184, 0.14);
```

| Token | Value | Strict Semantic Role |
|---|---|---|
| `--bg-void` | `#05070c` | Base obsidian canvas void |
| `--apple-blue` | `#0091ff` | Active tab lens, primary selection, keyboard focus highlight, resting/selected DAG conduits, Provenance badge |
| `--apple-amber` | `#ff9220` | Active execution flow, critical-path DAG conduits, blocked/attention alerts, `Preview` / `Simulated` badges |
| `--apple-green` | `#30d158` | Verified `Live` `/api/savant/snapshot` & `/api/health` status, completed upstream pipeline stages |
| `--apple-red` | `#ff4245` | `Offline` / `Error` bridge state, hazard border, unmet blocking failure |
| **Banned** | `#ff00ff`, `#d946ef`, `#a855f7`, `#9333ea`, `#8b3dff`, `#c084fc` | **Zero** magenta or purple chrome anywhere in tokens, CSS, or SVGs |

### 2.2 Two-Tier Material Physics (Strict Separation Law)

1. **Tier 1 — Floating Liquid Glass (`--glass-liquid-*`, `--glass-specular-*`, `--glass-rim-*`):**
   - **Allowed ONLY on:** Floating Left Navigation Rail (`#v4-nav-rail`), Floating Top Command & Status Ornament (`#v4-topbar`), Floating Canvas Toolbar/Switcher Pills, `⌘K` Command Lens `<dialog>`, and the **outer shell** of the Collapsible Right Inspector Drawer (`.v4-inspector`).
   - **Three-Tier Progressive Browser Optical Strategy:**
     - **Tier 0 (Baseline / `Reduce Transparency` / `Increase Contrast`):** Solid dark obsidian `--glass-solid-fallback` + crisp `1px` border, zero blur cost.
     - **Tier 1 (All modern browsers: Safari 18+, Firefox 103+, Chromium 76+):** Frosted saturation (`--glass-filter-liquid`) + 5-layer asymmetric top-weighted specular rim + diagonal `::after` sheen (`isolation: isolate`).
     - **Tier 2 (Chromium Desktop only, JS-gated `.is-refracting` via `navigator.userAgentData`, disabled under a11y flags):** Adds `backdrop-filter: url(#v4-lg-refract)` in its own separate rule—**never** combine `url(#v4-lg-refract)` and `blur()` inside the same `backdrop-filter` declaration so Safari never drops the property.
2. **Tier 2 — Calm Content Surfaces (`--surface-content-*`, `--surface-recessed-*`):**
   - **Required for:** All inner inspector sections, bento tiles in `Overview` and `Fleet`, reading panes in `Knowledge`, diagnostic cards in `System`, list rows, and all **sculptural DAG nodes** in `Pipelines`.
   - **Strict Anti-Stacking Rule:** Tier 2 surfaces MUST NOT apply `backdrop-filter: blur()`. Stacking blur inside blur creates CSS Backdrop Root blanking, muddies small text contrast, and degrades 60fps pan/zoom performance. Use calm translucent dark scrims + `1px` top/edge optical rim lighting instead.

```css
  /* --- 3. Tier 1: Floating Liquid Glass Tokens (Navigation & Floating Chrome Only) --- */
  /* Text-bearing glass enforces >=0.72 obsidian dimming scrim so even over bright sunlit Earth clouds
     --text-primary composites >= 8.2:1 and --text-secondary composites >= 5.3:1 (above 4.5:1 WCAG AA). */
  --glass-liquid-bg: rgba(11, 15, 24, 0.72);
  --glass-liquid-clear: rgba(10, 14, 22, 0.72);     /* Dimmed clear-glass scrim safe over bright 3D Earth */
  --glass-liquid-hover: rgba(18, 25, 38, 0.80);
  --glass-liquid-active: rgba(0, 145, 255, 0.24);   /* Active lens pill fill */
  --glass-solid-fallback: #0b0f17;
  --conduit-core: rgba(255, 255, 255, 0.58);        /* Tokenized SVG conduit specular inner core */

  --glass-specular: rgba(255, 255, 255, 0.54);      /* Top edge key highlight (~3x flanks) */
  --glass-specular-flank: rgba(255, 255, 255, 0.16);
  --glass-specular-bottom: rgba(255, 255, 255, 0.22);
  --glass-rim-top: rgba(255, 255, 255, 0.42);
  --glass-rim-side: rgba(255, 255, 255, 0.14);
  --glass-rim-bottom: rgba(255, 255, 255, 0.20);
  --glass-rim-active: rgba(0, 145, 255, 0.62);
  --glass-sheen: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.20) 0%,
    rgba(255, 255, 255, 0.04) 28%,
    transparent 56%
  );
  --glass-filter-liquid: blur(16px) saturate(165%) brightness(1.06);
  --glass-filter-clear: blur(12px) saturate(150%);
  --glass-shadow-liquid:
    0 20px 48px rgba(0, 0, 0, 0.54),
    inset 0 1px 1px var(--glass-specular),
    inset 0 -1px 1px var(--glass-specular-bottom),
    inset 1px 0 1px var(--glass-specular-flank),
    inset -1px 0 1px var(--glass-specular-flank);

  /* --- 4. Tier 2: Calm Content Surfaces & Recessed Wells (Zero Nested Blur) --- */
  --surface-content-thick: rgba(11, 15, 24, 0.90);   /* Knowledge reader, dense inspector body */
  --surface-content-regular: rgba(13, 18, 28, 0.78); /* Overview bento cards, Fleet islands */
  --surface-content-hover: rgba(20, 27, 40, 0.88);
  --surface-recessed-bg: rgba(7, 10, 16, 0.86);      /* Key-value metadata wells, input fields */
  --surface-recessed-hover: rgba(16, 22, 34, 0.92);
  --surface-recessed-border: rgba(255, 255, 255, 0.14);
  --surface-scrim-dark: rgba(5, 7, 12, 0.84);        /* Contrast scrim under readable text */
  --surface-node-bg: rgba(13, 19, 30, 0.92);         /* Sculptural DAG stage nodes (no blur) */
  --surface-node-hover: rgba(20, 29, 44, 0.96);
  --surface-node-selected: rgba(10, 25, 42, 0.96);
  --surface-node-rim: rgba(255, 255, 255, 0.20);
  --surface-node-rim-top: inset 0 1px 0 rgba(255, 255, 255, 0.28);
  --surface-disabled-bg: rgba(14, 19, 29, 0.76);

  /* --- 5. Text Luminance & Outline Contrast Floors (WCAG AA >= 4.5:1 / UI >= 3:1) --- */
  --text-primary: #eef2f7;                           /* >= 14:1 on obsidian; >= 8.2:1 over white via 0.72 scrim */
  --text-secondary: rgba(255, 255, 255, 0.78);       /* >= 9.5:1 on dark scrim; >= 5.3:1 worst-case over white */
  --text-muted: #a6b4c6;                             /* >= 6.8:1 on --surface-content-regular */
  --text-inverse: #05070c;
  --border-outline-inactive: rgba(255, 255, 255, 0.32); /* >= 3.1:1 non-text UI contrast */
  --border-hairline: rgba(255, 255, 255, 0.16);
  --border-hairline-subtle: rgba(255, 255, 255, 0.10);
  --border-hairline-strong: rgba(255, 255, 255, 0.34);
  --scroll-edge-mask: linear-gradient(to bottom, transparent 0%, #05070c 16px, #05070c calc(100% - 16px), transparent 100%);
```

### 2.3 Concentric Corner Geometry, 8pt Scale, Typography & Motion

```css
  /* --- 6. Concentric Corner Geometry (R_inner = max(0, R_outer - P_inset)) --- */
  --radius-capsule: 28px;   /* Floating rail, command ornament capsule */
  --radius-island: 24px;    /* Glass islands, right inspector drawer, hero cards */
  --radius-panel: 16px;     /* Inner content panels, bento sub-cards, dialog sections */
  --radius-row: 12px;       /* Interactive list rows, sculptural DAG nodes */
  --radius-sm: 8px;         /* Compact desktop chips, inner recessed buttons */
  --radius-pill: 999px;     /* Stadium pills, status badges, zoom/viewpoint capsules */

  /* --- 7. Strict 8pt Spatial Scale (4px Hairline-Only) --- */
  --space-hairline: 4px;
  --space-1: 8px;
  --space-2: 16px;
  --space-3: 24px;
  --space-4: 32px;
  --space-5: 40px;
  --space-6: 48px;
  --space-8: 64px;
  --space-10: 80px;
  --space-12: 96px;
  --space-16: 128px;

  /* --- 8. Self-Hosted SIL OFL 1.1 Typography (>= 12px Functional Floor) --- */
  --font-display: 'Sora', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
  --font-ui: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, 'SF Mono', monospace; /* Strictly IDs, timestamps, coords */

  --text-xs: 12px;          /* Strict floor: badges, mono IDs, timestamps, coords */
  --text-sm: 13px;          /* Controls, compact metadata, tab tooltips */
  --text-base: 14px;        /* Primary UI body, inspector values, reading copy */
  --text-md: 16px;          /* Card headings, Knowledge prose lead */
  --text-lg: 20px;          /* Panel titles, metric readouts */
  --text-xl: 24px;          /* Hero metrics (tabular-nums) */
  --text-2xl: clamp(24px, 2vw, 32px); /* View hero display title (Sora 600) */

  /* --- 9. Critical Damping Motion (< 350ms settle; transform & opacity only) --- */
  --motion-fast: 140ms;
  --motion-settle: 280ms;
  --ease-settle: cubic-bezier(0.22, 1, 0.36, 1);

  /* --- 10. Shell Dimensions & Safe-Area Geometry --- */
  --rail-width: 68px;
  --topbar-height: 48px;
  --inspector-width-1920: 360px;
  --inspector-width-1440: 320px;
  --roster-width: 272px;
  --safe-top: 80px;         /* 16px top gap + 48px ornament + 16px gap */
  --safe-bottom: 80px;      /* 16px bottom gap + 48px contextual pill + 16px gap */
  --safe-left: 100px;       /* 16px left gap + 68px rail + 16px gap */
  --hit-target-min: 40px;
  --focus-ring-color: var(--apple-blue);
  --focus-ring-width: 2px;
  --focus-ring-offset: 2px;
}
```

**Concentric Nesting Matrix (Mandatory Audit Check):**
- Floating Capsule (`28px`) + `16px` padding -> Interactive Row (`12px`: `28 - 16 = 12`).
- Glass Island / Inspector (`24px`) + `8px` padding -> Inner Panel (`16px`: `24 - 8 = 16`).
- Glass Island / Inspector (`24px`) + `12px` inner gutter -> Interactive Row (`12px`: `24 - 12 = 12`).
- Inner Panel (`16px`) + `8px` padding -> Compact Chip / Button (`8px`: `16 - 8 = 8`).

### 2.4 Accessibility Mode Overrides (`Reduced Motion`, `High Contrast`, `Reduce Transparency`)

Every mode supports **both** OS media queries and explicit UI toggles (`[data-motion="reduced"]`, `[data-contrast="more"]`, `[data-transparency="reduced"]`) because Safari lacks `@media (prefers-reduced-transparency)`:

```css
/* High Contrast Mode ([data-contrast="more"] & @media (prefers-contrast: more)) */
:root[data-contrast="more"],
[data-contrast="more"] {
  --bg-void: #030509;
  --bg-aurora-field: #030509;
  --glass-liquid-bg: #090d14;
  --glass-liquid-clear: #090d14;
  --glass-liquid-hover: #111824;
  --glass-liquid-active: #0c2640;
  --glass-filter-liquid: none;
  --glass-filter-clear: none;
  --surface-content-thick: #080b11;
  --surface-content-regular: #0a0e16;
  --surface-recessed-bg: #05070c;
  --surface-node-bg: #0a1019;
  --text-primary: #ffffff;
  --text-secondary: #e6ecf5;
  --text-muted: #c8d2e0;
  --border-hairline: rgba(255, 255, 255, 0.56);
  --border-outline-inactive: rgba(255, 255, 255, 0.64);
  --glass-rim-top: rgba(255, 255, 255, 0.72);
  --focus-ring-color: #ffffff;
}

/* Reduce Transparency Mode ([data-transparency="reduced"] & @media (prefers-reduced-transparency: reduce)) */
:root[data-transparency="reduced"],
[data-transparency="reduced"] {
  --glass-liquid-bg: var(--glass-solid-fallback);
  --glass-liquid-clear: var(--glass-solid-fallback);
  --glass-filter-liquid: none;
  --glass-filter-clear: none;
  --surface-content-thick: #0a0e16;
  --surface-content-regular: #0d121d;
  --border-hairline: rgba(255, 255, 255, 0.28);
}

/* Reduced Motion Mode ([data-motion="reduced"] & @media (prefers-reduced-motion: reduce)) */
:root[data-motion="reduced"],
[data-motion="reduced"] {
  --motion-fast: 0ms;
  --motion-settle: 0ms;
}
```
Under `Reduced Motion`, `js/v3-earth.js` freezes orbital/cloud rotation, SVG conduit pulses halt, `.is-refracting` static displacement freezes, and transitions clamp to `0.001ms`. Under `High Contrast` or `Reduce Transparency`, `.is-refracting` is removed immediately.

### 2.5 Mandatory 5-State Component Contract

Every interactive panel, list, inspector, and canvas view MUST implement all 5 states cleanly with zero layout shift:
1. **Initial / Default:** Resting Tier 1/2 surfaces, hairline border, crisp hierarchy.
2. **Loading / Processing:** Fixed-height skeleton shimmer or inline status pill; zero vertical jump when `/api/savant/snapshot` resolves.
3. **Empty:** Clear icon + plain-language explanation + actionable recovery button (e.g., `"No harness matches that filter"` + `Clear filter`, or zero-edge constellation notice). Never a blank void.
4. **Error / Offline:** `--apple-red` (`#ff4245`) border + error code/reason + direct `Retry` action and optional explicit toggle to `Simulated demo` (never silent fake data).
5. **Focus / Active:** Visible `2px` `--focus-ring-color` outline (`2px` offset) + secondary luminance/lens cue (`>= 2` simultaneous cues).

---

## 3. Unified 6-Tab Shell Architecture ("One Designer, One OS")

### 3.1 Viewport-Locked Full-Bleed Frame (`#v4-viewport-shell`)

```
1920x1080 / 1440x900 (100dvh, overflow: hidden outer shell)
┌────────────────────────────────────────────────────────────────────────────┐
│ 16px                                [ ⌘K Command Lens · Truth Pill · A11y ]│ <- #v4-topbar (48px)
├──┬───┬─────────────────────────────────────────────────────────┬───────────┤
│16│   │                                                         │           │
│  │ R │                                                         │ .v4-      │
│  │ A │            ACTIVE TAB STAGE (100% Viewport)             │ inspector │
│  │ I │   Full-bleed --bg-aurora-field / WebGL Earth / DAG      │ 360px @   │
│  │ L │   extends edge-to-edge UNDERNEATH floating glass rail   │ 1920px    │
│  │   │                                                         │ 320px @   │
│  │68 │                                                         │ 1440px    │
│  │px │               [ Contextual Canvas Pill Only ]           │ (shared)  │
└──┴───┴─────────────────────────────────────────────────────────┴───────────┘
```

- **Outer Container (`#v4-viewport-shell`):** `height: 100dvh; min-height: 720px; width: 100%; position: relative; overflow: hidden;`. Inner tab panels scroll internally inside safe bounds with `scroll-margin-top: var(--safe-top)` and `--scroll-edge-mask` so content never clips under `#v4-topbar` at `1440×900`.
- **Full-Bleed Background Extension:** `--bg-aurora-field` (and the WebGL Earth canvas when `Orbital` is active, or the infinite spatial dot-field when `Pipelines` is active) fills `100vw × 100dvh` (`z-index: 0`) **underneath** the floating glass rail and top ornament (`z-index: 20`).

### 3.2 Single Source of Truth: Floating Liquid Glass Left Rail (`#v4-nav-rail`)

- **Hard Anti-Duplication Law:** There is **ONE** top-level navigation surface in VetaOS V4: `#v4-nav-rail`. **ZERO** flat topbar nav links, **ZERO** secondary top segmented tab switchers competing with the rail, and **ZERO** duplicate bottom OS dock.
- **Dimensions & Placement:** `width: 68px`, `left: 16px`, centered vertically (`top: 50%; transform: translateY(-50%)` or anchored `top: var(--safe-top)` with content-fit height), `--radius-capsule: 28px`, `padding: 8px`, Tier 1 `.v4-liquid-glass`.
- **6 Fixed Destinations (`data-v4-tab`):**

| Order | `data-v4-tab` | Label | Shortcut | Glyph Metaphor | Inspector Drawer |
|---|---|---|---|---|---|
| 1 | `orbital` | `Orbital` | `1` | Globe + orbital ring | Shared Right Inspector (Harness Provenance) |
| 2 | `pipelines` | `Pipelines` | `2` | Connected flow nodes | Shared Right Inspector (Task & Dependencies) |
| 3 | `fleet` | `Fleet` | `3` | 2×2 station grid | Shared Right Inspector (Harness Detail & Assets) |
| 4 | `overview` | `Overview` | `4` | Command horizon | None (full bento stage) |
| 5 | `knowledge` | `Knowledge` | `5` | Structured document | Embedded asymmetric context pane |
| 6 | `system` | `System` | `6` | Sliders / optical lab | None (structured Settings split) |

- **Interaction & Accessibility (W3C APG):**
  - Container: `role="tablist"`, `aria-label="VetaOS destinations"`, `aria-orientation="vertical"`.
  - Buttons: `role="tab"`, `aria-selected="true|false"`, `aria-controls="panel-<tab>"`, `48×48px` hit area (`--radius-row: 12px`), roving `tabindex="0|-1"`.
  - Keyboard: `1–6` global tab jump (when not typing in an input), `ArrowUp` / `ArrowDown` with wrap, `Home` / `End`.
  - Hover/Focus Tooltips: Floating Tier 1 glass pill tooltip (`left: calc(100% + 12px)`, `>= 13px` label + shortcut badge `1`–`6`) appears on hover or keyboard focus (`aria-describedby`), never occluding the center stage at rest.
  - **Multi-Cue Active State:** Active tab displays (1) sliding `--glass-liquid-active` lens capsule, (2) `1px` `--apple-blue-border` rim + `3px` `--apple-blue` left accent tick, and (3) crisp `var(--text-primary)` full-luminance glyph.
  - **State Sync:** Updates `location.hash` (`#orbital`, `#pipelines`, etc.) and exposes `window.__vetaTabs` / `window.__vetaShell` (`activeTab`, `selectTab(id)`). Preserves per-tab scroll, selection, and pan/zoom state across switches.

### 3.3 Floating Top Command & Status Ornament (`#v4-topbar`)

- **Placement & Shape:** Compact floating Tier 1 Liquid Glass capsule centered-right or top-right (`top: 16px; right: 16px; height: 48px; padding: 4px 8px; --radius-pill: 999px`)—**never** a full-bleed opaque bar and **never** a fake macOS menu bar (`Apple / File / Edit / Tue Jan 9 9:41 AM`).
- **Four Disciplined Controls Inside One Shared Glass Group (NSGlassEffectContainer principle):**
  1. **Active View + Truth Pill (`#data-provenance-pill`):** VetaOS mark + current tab name + live provenance dot & text (`Live · Savant snapshot`, `Provenance · Static manifest`, `Preview · Read-only`, `Simulated · Demo`, or `Offline · Bridge unreachable`).
  2. **Command Lens Trigger (`#command-palette-trigger`):** Compact pill button (`Search or jump…` + `⌘K` keycap) opening `<dialog id="command-palette">` (centered Tier 1 Liquid Glass modal with live search across `Tabs`, `Harnesses`, `Savant Workspaces`, and `Accessibility Modes`, navigable via `↑/↓/Enter/Esc`).
  3. **Reduced Motion Toggle (`#btn-reduced-motion`):** `40×40px` icon button with `aria-pressed` and descriptive tooltip.
  4. **High Contrast Toggle (`#btn-high-contrast`):** `40×40px` icon button with `aria-pressed` and descriptive tooltip.
- *(Note: `Reduce transparency` lives in `System` and `⌘K` so the top ornament stays uncluttered at 4 items.)*

### 3.4 Shared Collapsible Right Floating Glass Inspector Drawer (`.v4-inspector`)

- **Shared Across:** `Orbital`, `Pipelines`, and `Fleet`.
- **Dimensions:** `top: var(--safe-top); right: 16px; bottom: 16px;` (or max-height `calc(100dvh - 96px)`), `width: 360px` at `>= 1600px` (`320px` at `1280px–1599px`), `--radius-island: 24px`, `padding: 16px`.
- **Material Split:** Outer `.v4-inspector` container uses Tier 1 `.v4-liquid-glass`. Every internal metadata block (`<dl class="inspector-dl">`, dependency list, action footer) uses Tier 2 `--surface-recessed-bg` (`--radius-panel: 16px` / `--radius-row: 12px`) with **zero** `backdrop-filter`.
- **Standard Header:** Title (`Harness inspector` / `Task inspector`), subtitle, and explicit `Hide` (`✕` / chevron) collapse button (`40×40px` hit target). When collapsed, a compact `Show inspector` Tier 1 pill docks cleanly at `top: var(--safe-top); right: 16px;`. **No** ambiguous decorative globes in the header.
- **Standard Body Rhythm:** Identity Header -> Metadata `<dl>` (`IBM Plex Mono` for IDs/coords/timestamps) -> Upstream/Downstream Links -> Locked Read-Only Action Footer (`disabled` dashed buttons with lock icon + `"Read-only surface: no authorized write endpoint"`).

### 3.5 Safe-Area Geometry Contract (`1920×1080` & `1440×900`)

| Viewport | Left Safe Margin | Right Safe Margin (Inspector Open) | Unobstructed Center Width | Top Safe Margin | Bottom Safe Margin | Unobstructed Center Height |
|---|---|---|---|---|---|---|
| **`1920 × 1080`** | `100px` (`16 + 68 + 16`) | `392px` (`16 + 360 + 16`) | **`1428px`** | `80px` | `80px` | **`920px`** |
| **`1440 × 900`** | `100px` (`16 + 68 + 16`) | `352px` (`16 + 320 + 16`) | **`988px`** | `80px` | `80px` | **`740px`** |

- **`Orbital` Dual-Panel Check:** When `Orbital`'s collapsible Harness Roster (`width: 272px`) is open at `left: 100px`, its right edge ends at `372px`. At `1440×900`, the clear center stage between roster (`372px + 16px = 388px`) and inspector (`352px`) is **`700px` wide × `740px` tall**—guaranteeing zero clipping of the 3D Earth or topbar! At `< 1280px` narrow widths, the inspector overlays as a slide-over sheet and the roster collapses by default.

---

## 4. Realistic Per-Tab Blueprints (All 6 Destinations)

### 4.1 `Orbital` — 3D Earth & Harness Provenance Observatory (`Live / Provenance`)
- **Visual Focal Point:** Full-bleed WebGL 3D Earth (`js/v3-earth.js`, Three.js + `assets/earth/*` + 2D SVG fallback) centered in the clear safe-area stage, with `--bg-aurora-field` behind it.
- **Floating Overlays (Strict Single-Filtered-Ancestor & Contrast Law):**
  - **Left Harness Roster (`left: 100px; top: 80px; width: 272px`):** Roster **body** uses **Tier 2** `--surface-content-thick` (`--radius-island: 24px`, zero `backdrop-filter`) so search inputs and all `8` harness rows (`Claude`, `Codex`, `Gemini`, `xAI`, `Perplexity`, `DeepSeek`, `OpenCode`, `GrokBot`; `6 mapped · 2 local`) guarantee `>= 10:1` contrast even over bright clouds; Tier 1 glass is reserved strictly for its compact floating collapse/show trigger pill.
  - **Right Shared Inspector (`.v4-inspector`):** Single Tier 1 outer frame with Tier 2 inner metadata wells (`--surface-recessed-bg`, zero inner blur), displaying selected harness orb sprite + brand SVG/monogram, geographic provenance, runtime truth (`Unavailable — no live collector wired`), and cross-tab jump `"Inspect in Fleet →"` (calling `window.__vetaTabs.selectTab('fleet')`).
  - **Bottom Contextual Viewpoint Pill (`bottom: 16px`, centered in unobstructed stage):** Tier 1 `.v4-liquid-glass` capsule using `--glass-liquid-clear` (`rgba(10, 14, 22, 0.72)` dimming scrim, guaranteeing `>= 4.5:1` over sunlit Earth frames) holding `Americas`, `Europe`, `Asia`, `Reset`, `- / +` zoom, and `2 Local / Unmapped`.
- **Truth Boundary:** Orbital arcs remain explicitly labeled `"Illustrative orbital arc (anchor only — no live traffic)"`. Zero fake live traffic counts.

### 4.2 `Pipelines` — Sculptural Spatial Flow Canvas (`Live · /api/savant/snapshot` / `Simulated demo`)
- **Visual Focal Point:** Full-bleed infinite spatial canvas replacing V3's 3-column boxed grid (detailed in Section 5 below).
- **Controls:** Floating top-left Workspace & Mode Capsule (`left: 100px; top: 80px`), floating bottom-right/center Canvas Zoom & Fit Pill (`bottom: 16px`), and shared Right Task Inspector Drawer (`.v4-inspector`).
- **Truth Boundary:** Reads strictly from same-origin `GET /api/savant/snapshot` (zero `:8090`, zero `SAVANT_API_KEY` in client JS). Mode toggle cleanly separates `Savant live` from `Simulated demo`.

### 4.3 `Fleet` — Apple HD Harness Gallery & Provenance Matrix (`Provenance` + `Contract · Simulated`)
- **Visual Focal Point:** Responsive `4×2` (`1920px`) / `2×4` (`1440px`) gallery of sculptural Tier 2 `--surface-content-regular` island cards (`--radius-island: 24px`, `padding: 16px`) over the full-bleed aurora field.
- **Controls & Card Anatomy:**
  - Top filter pill bar (`All · 8`, `Mapped · 6`, `Local · 2`, `Brand SVG · 4`) + inline notice `"Static harness manifest — live telemetry collector not wired"`.
  - Each card displays: MIT Thinking Orb (`assets/sprites/orbs/*.png`), brand SVG/monogram (`assets/sprites/brands/*.svg`), harness name (`Sora 600`), concise role (`14px`, `--text-secondary`), geographic provenance chip (`--radius-sm: 8px`), `Telemetry: Unavailable` pill, and an interactive **5-State Sprite Contract Preview** (`Idle`, `Sprinting`, `Mitosis`, `Hazard`, `Focused` from `veta_engine/sanctum.py`) explicitly tagged `Contract · Simulated`.
  - Clicking any card opens the shared Right Inspector Drawer showing local asset paths (`assets/models/*.glb`, orb/brand assets), full location precision, and `"Locate on Orbital Earth →"`.

### 4.4 `Overview` — Unified OS Command Home (`Live · /api/savant/snapshot` + `Provenance`)
- **Visual Focal Point:** Asymmetric bento composition (`max-width: 1280px` centered inside safe bounds, `gap: 24px`, Tier 2 `--surface-content-regular` tiles with `--radius-island: 24px`).
- **Realistic Content (Zero Fake KPIs):**
  - **Top-Left Hero Card (`~58%` width):** `"VetaOS Engine"` headline (`Sora 600`), live bridge connection status (`Connected to /api/savant/snapshot` in `--apple-green` or `Bridge Offline` in `--apple-red`), and direct launch pills (`Open Orbital Earth`, `Open Spatial Pipelines`, `Command Lens ⌘K`).
  - **Top-Right 2×2 Metric Grid (`~42%` width, `IBM Plex Mono` `tabular-nums`, Field-Level Provenance Badged):**
    1. `Workspaces`: live `summary.workspaces_total` + `workspaces_open` open — local badge `Live · Snapshot`; renders `—` + `Offline` on bridge failure.
    2. `Tracked Tasks`: live `summary.tasks_total` — local badge `Live · Snapshot`; renders `—` + `Offline` on bridge failure.
    3. `Dependency Edges`: live `summary.dependency_edges` — local badge `Live · Snapshot`; renders `—` + `Offline` on bridge failure.
    4. `Configured Harnesses`: `8` (`6 mapped · 2 local`) — local badge `Manifest · Static`; **remains visible even when the Savant bridge is offline** because it is derived from the local provenance manifest, not `/api/savant/snapshot`.
  - **Bottom Panoramic Active Topology Strip:** Interactive horizontal node strip listing top open Savant workspaces with recorded dependency edges (dynamically populated from snapshot, e.g. `AGY Bridge Refactor Completion`, `Veta OS`, `Savant Ecosystem`). Clicking any workspace opens `Pipelines` focused on that workspace.
  - **Runtime Collector Disclosure:** Any un-wired metric slot (latency, token throughput) renders `Unavailable — collector not wired`.

### 4.5 `Knowledge` — Savant & Design Architecture Reader (`Preview · Read-only`)
- **Visual Focal Point:** Asymmetric 2-column reading split (`1.35fr / 0.85fr`, `gap: 24px`) inside safe bounds, explicitly badged `Preview · Read-only` (`--apple-amber`).
- **Layout & Material:**
  - **Left Primary Reading Surface (`--surface-content-thick`, `--radius-island: 24px`, `padding: 24px`):** Searchable local architectural index (`VetaOS Unified Design System`, `Apple HIG Liquid Glass Optics`, `Savant Bridge Security Contract`, `Harness Provenance Manifest`) + calm `15px` `IBM Plex Sans` document reader (`max-width: 68ch`, `line-height: 1.6`).
  - **Right Context & Graph Panel (`--surface-content-regular`):** Live Savant workspace summary tags from `/api/savant/snapshot`, local spec metadata, and honest disclosure banner: `"Preview station — live Savant KG search/write endpoints are not exposed on the read-only bridge"`.

### 4.6 `System` — Optical Material Lab & Bridge Diagnostics (`Preview` + `Live /api/health`)
- **Visual Focal Point:** Structured Apple-Settings-style 2-column grid (`gap: 24px`) combining live runtime bridge telemetry with interactive optical/accessibility controls.
- **Layout & Content:**
  - **Left Card — Optical & Accessibility Lab:** Live switches for `Reduced motion`, `High contrast`, and `Reduce transparency`; live readout of detected **Liquid Glass Render Tier** (`Tier 2 · Chromium SVG Refraction`, `Tier 1 · CSS Frosted + Specular`, or `Tier 0 · Solid Accessible`); active `:root` token inspector table (`IBM Plex Mono`).
  - **Right Card — Bridge Health (`Live · /api/health`) & Deployment Posture (`Static Config`):**
    - **Measured Live (`/api/health`):** Live ping latency (`ms`), bridge reachability (`OK` / `Offline`), `Re-check Bridge` button, and client WebGL context capability (`WebGL 2` / `2D SVG Fallback`). Any unmeasured field renders `Unavailable`.
    - **Static Deployment Contract (explicitly labeled `Config · Static`, separate from live health):** Loopback bind policy (`127.0.0.1`), read-only methods (`GET, HEAD`), and server-side secret isolation (`SAVANT_API_KEY` never exposed to browser).

### 4.7 Field-Level Provenance Matrix (Binding Across All 6 Tabs)

| Displayed Value / Surface | Exact Source Field / Derivation | Local Inline Badge | Offline / Missing Behavior |
|---|---|---|---|
| `Workspaces` / `Open` count | `snapshot.summary.workspaces_total` & `workspaces_open` (`/api/savant/snapshot`) | `Live · Snapshot` (`--apple-green`) | `—` + `Offline` (`--apple-red`) + `Retry` |
| `Tracked Tasks` count | `snapshot.summary.tasks_total` (`/api/savant/snapshot`) | `Live · Snapshot` (`--apple-green`) | `—` + `Offline` + `Retry` |
| `Dependency Edges` count | `snapshot.summary.dependency_edges` (`/api/savant/snapshot`) | `Live · Snapshot` (`--apple-green`) | `—` + `Offline` + `Retry` |
| Pipeline Nodes & Conduits (Live mode) | `snapshot.tasks[]` and `task.depends_on[]` (every rendered conduit MUST resolve to an exact returned `(dep_id -> task_id)` pair) | `Live · Snapshot` | Offline recovery card + explicit `Switch to Simulated Demo` (never silent fallback) |
| Pipeline Nodes & Conduits (Demo mode) | Local static `DEMO_SNAPSHOT` fixture | `Simulated · Demo` (`--apple-amber`) | Always available when user explicitly selects `Simulated demo` |
| `Configured Harnesses (8)` & Geo Coords | Local `HARNESSES` provenance manifest (`js/v3-shell.js`) | `Manifest · Static` (`--apple-blue`) | **Remains visible offline** (local manifest) |
| Harness Runtime Telemetry / Latency | No collector endpoint exists on Savant (`404`) | `Unavailable` (`--status-neutral`) | Always reads `Unavailable — no live collector wired` |
| 5-State Sprite Contract (`Idle..Focused`) | Local `veta_engine/sanctum.py` visual state preview | `Contract · Simulated` (`--apple-amber`) | Always labeled simulated preview |
| `Knowledge` Architectural Reader | Local static architectural excerpts | `Preview · Read-only` (`--apple-amber`) | Remains readable offline; Savant tags show `Offline` |
| Bridge Ping & Status (`System`) | Measured `GET /api/health` round-trip (`ms`, HTTP status) | `Live · /api/health` (`--apple-green`) | `Offline` (`--apple-red`) + `Re-check Bridge` |
| Loopback / Read-Only / Secret Policy | Static server architecture contract (`server.py`) | `Config · Static` (`--apple-blue`) | Explicitly separated from measured `/api/health` |

---

## 5. Sculptural Spatial Pipelines Specification

V4 completely retires V3's `.pipeline-workspace-grid` (the 3-column boxed SaaS layout on opaque `#080b12`).

### 5.1 Canvas & Floating Chrome
- **Full-Bleed Infinite Spatial Field:** `100%` of the tab viewport (`z-index: 0`), combining `--bg-aurora-field` with a subtle `24px` dot-matrix grid (`--bg-pipeline-grid`) and zero hard boxed stage borders.
- **Floating Top-Left Workspace & Mode Capsule (`left: 100px; top: 80px`):** Compact Tier 1 Liquid Glass pill displaying the active Savant workspace name + task/edge counts (`IBM Plex Mono`), inline mode toggle (`Savant live` vs `Simulated demo`), and a collapsible workspace picker popover (`Open`, `With edges`, `All` filters—never a permanently open `300px` column).
- **Floating Bottom-Right Canvas Utility Pill (`bottom: 16px; right: 392px` when inspector open, `right: 24px` when collapsed):** Compact Tier 1 Liquid Glass pill with `Fit` (`0`), `−`, `100%`, `+`, and `Focus connected` (`>24` task filter toggle) plus keyboard hint tooltip (`Arrow` pan, `+/-` zoom, `Tab/Enter` inspect).

### 5.2 Sculptural Stage Nodes (Tier 2 — Zero Node Blur)
- **Geometry:** Rounded rectangular capsule (`--radius-row: 12px` or `16px`, `width: 240px`, `min-height: 84px`, `padding: 12px 16px`).
- **Material:** `--surface-node-bg` with `1px solid var(--surface-node-rim)` and `--surface-node-rim-top` specular edge highlight. **Never** apply `backdrop-filter: blur()` to individual DAG nodes so panning/zooming stays locked at 60fps.
- **Internal Structure (Max 3 Data Points):**
  1. Left status glyph (`Done` green check, `Blocked` red alert, `Active` amber dot, `Todo` neutral ring) + Priority dot.
  2. Title (`IBM Plex Sans 500`, `14px`, 2-line clamp) + Stage chip (`12px`).
  3. Dependency count pill (`in · out` in `IBM Plex Mono 12px`).
  - *Honesty Rule:* Do NOT render arbitrary progress bars (`72%`) on live Savant tasks that have no `progress` field in `/api/savant/snapshot`. Progress bars appear only in `Simulated demo` if backed by demo subtask ratios.

### 5.3 Fiber-Optic Cubic-Bézier Conduits (3-Layer SVG, Zero `<feGaussianBlur>`)
- **Performance Law:** Do **NOT** attach SVG `<feGaussianBlur>` filters to dynamic paths (causes severe frame drops during pan/zoom). Achieve luminous depth with **3 stacked `<path>` strokes** along the same cubic-Bézier geometry:
  1. **Outer Halo Stroke:** `stroke-width: 8px`, `opacity: 0.16`, `stroke-linecap: round`
  2. **Mid Semantic Stroke:** `stroke-width: 2.5px`, `opacity: 0.88`
  3. **Inner Specular Core:** `stroke-width: 1px`, `opacity: 0.92` (`var(--conduit-core)` for active/selected paths)
- **Semantic Conduit Palette:**
  - **Active / Critical Path / Blocked Flow:** `--apple-amber` (`#ff9220`)
  - **Resting / Ready / Selected Focus Path:** `--apple-blue` (`#0091ff`)
  - **Completed Upstream Flow:** `--apple-green` (`#30d158`)
  - **Downstream Todo Flow:** `--status-neutral` (`opacity: 0.36`)
- **Directionality:** Crisp `<marker>` directional arrowheads at target ports and subtle animated `stroke-dashoffset` flow pulses on active amber paths only (frozen instantly under `Reduced Motion`).

### 5.4 Honest State Matrix for `Pipelines`
1. **Live DAG State (Edges > 0):** Topological layered spline graph with interactive pan/zoom, node selection, upstream/downstream path highlighting, and right Task Inspector.
2. **Zero-Edge Constellation Mode (Edges == 0):** When a live Savant workspace has `0` dependency edges, **never draw fake splines**. Arrange nodes into four clean floating spatial lane constellations (`Blocked`, `Ready / In Progress`, `Todo`, `Done`) with an inline Tier 1 notice pill: `"No dependency edges recorded in Savant — grouped by task status"`.
3. **Empty State (Tasks == 0):** Centered Tier 2 empty card explaining `"No tasks recorded in this workspace"` with a shortcut to switch workspace or preview `Simulated demo`.
4. **Simulated Demo State:** Explicitly badged `Simulated · Demo` (`--apple-amber`) in the top capsule and inspector.
5. **Offline / Error State:** Honest `--apple-red` notice with `Retry /api/savant/snapshot` and explicit `Switch to Simulated Demo` button.

### 5.5 Same-Origin Bridge & Edge-Fidelity Invariant
- `js/v4-pipelines.js` and `js/v4-shell.js` fetch `/api/savant/snapshot` and `/api/health` **only** via same-origin relative URLs. `:8090` and `SAVANT_API_KEY` MUST NEVER appear in client code.
- **Exact Edge Mapping Law:** Every rendered live conduit `<path>` MUST bind to an exact `(source_task_id -> target_task_id)` edge present in `snapshot.tasks[].depends_on` (carried as `data-edge-source` and `data-edge-target` attributes). Zero invented conduits; preview and demo data must NEVER inherit `Live` badges.

---

## 6. Strict Anti-Slop Ban List & 4-Question Subtraction Gate

### 6.1 Concrete Rejection Rules (Hard Fail in Phase 2–5 Reviews)
1. **NO Duplicate Navigation:** Never pair a left navigation rail with a bottom navigation dock or a flat topbar tab strip. `#v4-nav-rail` is the sole top-level tab switcher.
2. **NO Fake OS Window Chrome:** Never render macOS menu bars (`Apple logo / File / Edit / Tue Jan 9 9:41 AM`) or red/yellow/green traffic lights inside the web app.
3. **NO Synthetic KPIs or Vanity Sparklines:** Never display invented numbers (`1.42B events/day`, `128 active agents`, `99.99% uptime`) or axis-less decorative charts/signal bars.
4. **NO Stacked `backdrop-filter: blur()`:** Never nest blurred cards inside blurred containers, and never place `backdrop-filter` on individual DAG nodes.
5. **NO Magenta or Purple Chrome:** Zero `#ff00ff`, `#d946ef`, `#a855f7`, `#9333ea`, `#8b3dff`, `#c084fc`, or purple aurora blobs anywhere in `tokens.css`, `engine.css`, or SVGs.
6. **NO Raw Color Literals in `styles/engine.css`:** Zero `#hex` or `rgb()/rgba()` values in `styles/engine.css` (`tests/test_v4_gates.py` gate #3).
7. **NO Boxed 3-Column Pipeline Layouts or Fake Splines:** Retire `.pipeline-workspace-grid` permanently; draw zero splines on `0`-edge workspaces.
8. **NO Sub-Floor Typography or Tiny Hit Targets:** Zero functional text `< 12px`, zero badge padding `< 8px` horizontal, zero interactive hit targets `< 40px`, and zero `ALL-CAPS` body headers.
9. **NO Action Tabs or Hidden Empty Tabs:** Tabs switch persistent destinations only and remain visible with honest empty/preview explanations.

### 6.2 The 4-Question Subtraction Gate (Run Before Shipping Any Screen)
Before any Phase 2–5 component or view passes visual QA, the builder MUST answer **Yes** or subtract the offending element:
1. **Single-Nav Proof:** Does every top-level destination live exclusively inside `#v4-nav-rail` without being duplicated in a header bar or bottom dock?
2. **Glass Restraint Proof:** Is `backdrop-filter` restricted strictly to floating Tier 1 chrome, with zero blur on inner content cards or animated graph nodes?
3. **Truth Provenance Proof:** Can every single number, badge, and arc on screen be traced to `/api/savant/snapshot`, `/api/health`, the local harness manifest, or an explicit `Preview` / `Simulated` badge?
4. **Safe-Area & Focus Proof:** At both `1920×1080` and `1440×900`, does every panel avoid overlapping the top ornament, rail, and Earth/DAG stage, and pass `>= 4.5:1` text contrast (including bright sunlit Earth frames, hover/active/focus states, and accessibility overrides) plus `Reduced Motion` / `High Contrast` / `Reduce Transparency`?

---

## 7. Phase 2 Divergent Tournament Comparison Brief (3 Parallel Concepts)

To ensure Phase 2 produces genuinely distinct creative directions that remain 100% compatible with V4's unified OS contract, all 3 parallel builders obey one frozen foundation and diverge cleanly on spatial expression and Pipelines topology:

### 7.1 Frozen Across All 3 Concepts (Non-Negotiable)
- The 6 exact `data-v4-tab` IDs (`orbital`, `pipelines`, `fleet`, `overview`, `knowledge`, `system`), `window.__vetaTabs.selectTab(id)`, `#v4-viewport-shell`, `#v4-nav-rail` (sole top-level navigation), `#v4-topbar`, `#command-palette`, and `.v4-inspector`.
- Preserved 3D WebGL Earth (`js/v3-earth.js` + `assets/earth/*`) and hardened `server.py` `/api/savant/snapshot` bridge.
- Zero raw color literals in `styles/engine.css`, zero magenta/purple chrome, single filtered ancestor per glass group, Tier 2 zero-blur content/nodes, field-level provenance badges (§4.7), and `>= 4.5:1` contrast over bright Earth frames.

### 7.2 Permitted Creative Divergence (Distinct Structural Hypotheses)
- **Concept A (`v4-concept-a`) — VisionOS Spatial Float & Dependency-First Topology:**
  - *Shell Expression:* Ultra-lightweight floating capsule rail + suspended translucent top lens with generous negative space and optical concentric rings; switching to `Pipelines` softens the obsidian depth field into an ambient blue-horizon void.
  - *Pipelines Hypothesis:* **Dependency-First Topological Flow** — arranges connected dependency chains left-to-right by topological depth (roots -> intermediates -> leaves) with prominent warm-amber critical-path conduits and a calm peripheral tray for unlinked tasks.
- **Concept B (`v4-concept-b`) — macOS Tahoe Translucent Rail & Selected-Task Dependency Neighborhood:**
  - *Shell Expression:* Full-height sleek translucent sidebar strip (`68px` edge-floating with soft ambient color bleed) + crisp Pro-App segmented inspector chrome and tactile micro-elevation.
  - *Pipelines Hypothesis:* **Selected-Task Dependency Neighborhood Focus** — displays the workspace spatial map with an active optical spotlight on the selected task's exact upstream ancestors and downstream dependents (bright luminous conduits + elevated cards) while gracefully dimming unrelated tasks to `32%` opacity so dense 45-task workspaces (`AGY Bridge Refactor Completion`) become effortlessly scannable.
- **Concept C (`v4-concept-c`) — Swiss Modernist Observatory & Workspace Constellation Drill-Down:**
  - *Shell Expression:* High-contrast architectural typography (`Sora` oversized display headers, razor-sharp hairlines, disciplined Swiss spatial grid, floating minimal command capsule).
  - *Pipelines Hypothesis:* **Workspace-Level Spatial Clusters with Task Drill-Down** — offers a bird's-eye spatial cluster ring of open Savant workspaces (sized/badged honestly by real task & edge counts) that zooms smoothly into the selected workspace's clean fiber-optic dependency graph on click.

### 7.3 Identical Blind Evaluation Harness (Fair Comparison)
All 3 concepts are captured on `thedon` Chromium at `1920×1080` and `1440×900` across identical states (`Orbital` sunlit frame, `Pipelines` live `Veta OS` + dense `AGY Bridge` + zero-edge workspace + offline/503, `Fleet`, `Overview`, `Knowledge`, `System`) and judged blind (screenshots only, no code, no builder rationale) by `architect` (`openai-codex`) on three shared user tasks: **(1) switch cleanly across uniform tabs, (2) trace a real dependency chain, and (3) distinguish live snapshot data from manifest/preview/simulated data at a glance.**
