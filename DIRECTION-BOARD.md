# VetaOS Engine V3 — Orbital Observatory Direction Board

Status: Canonical Phase 0 design spec for autonomous V3 build (`v3-orbital-earth`).
Generated non-app aesthetic concept reference: `evidence/phase0/direction-concept-reference.png` (inspected separately via `vision_analyze`; not an app screenshot).

## 1. Anti-References (What V3 Replaces from Rejected V2 `1c1de40`)
- Reject the flat 3-column dark-navy/cyan dashboard (`#6fe3ff` zero-offset glows, repeating-stripe scanlines, nested card-in-card panels).
- Reject overused fonts (`Geist` / `Geist Mono`) and all functional text under `11px` (`impeccable detect` flagged 20 anti-patterns on V2).
- Reject the overcrowded center stage (4 corner telemetry boxes + 90-tick flight recorder + GLB clutter obscuring the hero).
- Reject fake geographic coordinates, fake live telemetry, fake active status, and active-looking mutation buttons without an authorized backend.

## 2. Visual World & Palette (Obsidian Observatory)
- **Canvas void**: `#07090e` (deep obsidian charcoal-graphite) with subtle radial depth (`#0d121c` behind Earth horizon) — NO navy-cyan wash, NO purple/magenta.
- **Smoked Atmospheric Glass**:
  - Primary glass (`--surface-glass`): `rgba(14, 18, 26, 0.72)` with `backdrop-filter: blur(20px) saturate(135%)` and 1px hairline `rgba(218, 226, 238, 0.12)` + subtle top-edge specular highlight `inset 0 1px 0 rgba(255, 255, 255, 0.08)`.
  - Secondary recessed surface (`--surface-recessed`): `rgba(10, 13, 20, 0.84)` — flat separation via spacing and subtle hairlines, ZERO nested cards.
  - Neutral elevation shadows only (`0 18px 48px rgba(0, 0, 0, 0.55)`) — ZERO zero-offset colored glows (`dark-glow` ban).
- **Focal Accents**:
  - **Champagne Amber (`--accent-amber: #e6b86a`)**: active selection border/indicator, Earth night-side warmth, primary orbital arcs, focus highlight.
  - **Atmospheric Ice (`--accent-ice: #9ec5e8`)**: Earth limb rim scatter, subtle secondary focus/coordinate ticks.
  - **Semantic Status (always paired with glyph + text)**:
    - Available / Done / Live: `#4fd196`
    - Attention / Blocked / Metadata / Demo: `#eab354`
    - Error / Offline: `#ef6f6c`
    - Neutral / Unmapped / Unavailable: `#8f9bad`
- **Contrast Floor**: Primary text `#eef2f7` (>= 14:1 on glass), secondary `#b4bfce` (>= 7:1), muted `#8e9bad` (>= 4.7:1). High-contrast mode (`data-contrast="more"`) boosts surfaces to opaque `#090c12`, borders to `rgba(238, 242, 247, 0.42)`, and text to `#ffffff`.

## 3. Typography & Copy Discipline
- **Display / Headings**: `'Sora', sans-serif` (weights 500, 600, 700, self-hosted OFL).
- **UI / Body**: `'IBM Plex Sans', sans-serif` (weights 400, 500, 600, self-hosted OFL).
- **Telemetry / Coordinates / IDs**: `'IBM Plex Mono', monospace` with `font-variant-numeric: tabular-nums`.
- **Legibility Floor**: Every functional text element (labels, badges, pills, buttons, metadata) MUST be `>= 12px` (`0.75rem`) — strictly above the `11px` Impeccable floor!
- **Padding Floor**: Every bordered/filled badge, pill, button, or container MUST have `>= 8px` vertical/horizontal breathing room (`padding: 8px 14px` or `12px 16px`) — zero `cramped-padding`.
- **Sentence case** everywhere. Concise factual telemetry copy.

## 4. Spatial Composition (1920×1080 & 1440×900)
### Above the Fold: Full-Bleed Orbital Earth Stage (`100vh`, min-height `720px`)
1. **Earth Hero Layer (`#earth-stage`)**: Full-bleed WebGL Three.js scene centered with generous negative space.
   - Real textured Earth sphere (`earth_atmos_2048.jpg`, `earth_normal_2048.jpg`, `earth_specular_2048.jpg`, `earth_lights_2048.png` on night side via custom terminator blend, slowly drifting `earth_clouds_1024.png`, Fresnel Rayleigh atmospheric rim shader).
   - Geographically grounded 3D surface markers for the 6 mapped harnesses (San Francisco cluster for Claude/Codex/Perplexity with clean separation, Memphis for xAI, London for Gemini, Hangzhou for DeepSeek), with subtle elevated leader ticks, occlusion culling on the far hemisphere, and gentle great-circle arcs ONLY when a harness is selected (linking selected pin to subtle orbital reference — labeled `Illustrative orbital arc`, NEVER claiming live network traffic!).
   - Reduced-motion (`data-motion="reduced"` or `prefers-reduced-motion: reduce`) freezes Earth/cloud rotation and arc animation immediately.
   - WebGL-unavailable fallback renders a crisp 2D equirectangular/orthographic SVG Earth fallback with interactive markers and explicit fallback banner.
2. **Floating Top Capsule (`#v3-topbar`)**: Flush, centered-or-anchored top smoked-glass capsule (`height: 56px`, generous `12px 18px` padding):
   - Brand mark + `VetaOS Engine`
   - Primary navigation tabs: `Orbital view` (`#hero-orbital`), `Project pipelines` (`#section-pipelines`)
   - Compact accessible controls: `Reduced motion`, `High contrast`, plus truthful provenance status badge (`Savant snapshot · Read-only` or `Offline · Snapshot unavailable`).
3. **Left Floating Harness Dock (`#harness-dock`)**: Collapsible smoked-glass dock anchored left (`width: 300px` at 1920px, `272px` at 1440px) with header (`Harnesses · 8`), search filter, and 8 clean rows:
   - Each row displays: MIT Thinking Orbs state sprite (`assets/sprites/orbs/*.png`) with graceful SVG fallback on load error, harness name, concise role, honest location chip (`San Francisco · HQ` / `London · HQ` / `Memphis · Facility` / `Hangzhou · HQ` / `Local · Unmapped`), and explicit telemetry state (`Unavailable` or `Configured`).
   - Full keyboard navigation (`ArrowUp`/`ArrowDown`, `Enter`/`Space`, visible 2px champagne-amber `:focus-visible` ring).
4. **Right Floating Harness Inspector (`#harness-inspector`)**: Collapsible smoked-glass drawer anchored right (`width: 344px` at 1920px, `310px` at 1440px):
   - Large expressive orb sprite + brand SVG monogram (`assets/sprites/brands/` or geometric emblem) + harness title & role.
   - **Geographic provenance block**: City, lat/lon (or `Withheld / Unmapped`), `Location type`, `Precision`, `Source attribution`.
   - **Runtime truth block**: Configured route note, live telemetry (`Unavailable — no live collector wired`), active tasks (`Not linked in Savant /api/tasks`).
   - **Safe control footer**: Disabled action buttons (`Dispatch task`, `Approve gate`) with explicit inline reason: `Read-only surface: no authorized write endpoint`.
5. **Bottom Floating Orbital Bar (`#orbital-controls`)**: Compact pill strip centered at bottom of hero:
   - Globe viewpoint presets (`Americas`, `Europe`, `Asia`, `Reset view`) — smoothly rotates camera to inspect each hemisphere (instant jump in reduced motion).
   - `2 Local / Unmapped` quick-focus pill (OpenCode, GrokBot).
   - Smooth scroll CTA: `Project pipelines ↓`.

### Below the Fold: Project Pipelines Surface (`#section-pipelines`)
- Dedicated full-width section below the orbital fold with clear visual transition and breathing room.
- **Data Source Mode Bar**:
  - Live fetch via loopback read-only bridge `/api/savant/snapshot` (default when server bridge is reachable), displaying exact fetch timestamp, workspace count, task count, and explicit label: `SAVANT SNAPSHOT · METADATA ONLY (open ≠ active execution)`.
  - Explicit state switcher / resilient handling for:
    - `Savant live` (real workspaces & tasks)
    - `Simulated demo` (clearly badged `SIMULATED DEMO — ILLUSTRATIVE ONLY` multi-phase Archify pipeline)
    - Plus automatic truthful `Offline / Unavailable` and `Empty workspace` states (and testable via query/state hooks for deterministic verification).
- **Accessible Workspace / Project Selector (`#pipeline-project-list`)**:
  - Lists real Savant workspaces (`open` first, filterable `Open` / `All` / search) showing name, workspace status badge (`Open metadata` / `Closed`), task count, and dependency edge count.
- **Archify-Inspired Flow Canvas (`#pipeline-flow-canvas`)**:
  - Pan/zoom/fit interactive SVG DAG canvas with keyboard alternatives (`Arrow` keys pan, `+`/`-` zoom, `0` fit, `Tab`/`Enter` focus nodes).
  - Groups tasks cleanly into status/stage columns (`Blocked`, `Ready / In Progress`, `Todo`, `Done / Completed`) with curved SVG dependency paths for real `depends_on` edges.
  - When a workspace has `0` dependency edges, displays an honest notice (`No dependency edges recorded in Savant — showing grouped task inventory`) rather than fabricating arrows.
  - Clicking/selecting any node opens an accessible inline **Task Inspector** showing real fields (`task_id`, `title`, `status`, `priority`, `depends_on`, `created_at`, `updated_at`) and disabled mutation controls with explanation.
