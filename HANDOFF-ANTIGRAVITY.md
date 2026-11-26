# VetaOS Engine — Antigravity Handoff Package

- **Master Branch:** `main` (tagged `v1.0-holographic-hud-master`)
- **Repository:** `vetaos-engine-design` (private GitHub master)
- **Status:** Pure-Design Holographic HUD Master — all 7 automated test suites + loopback HTTP verification PASS
- **Design DNA:** `Vetaos.pen` Holographic HUD + `v5` Spatial Earth Shell + `v4.1` polish (`v6` rounded twilight/bokeh pills explicitly rejected)

---

## 1. Canonical Architecture

The finalized UI shell renders a viewport-locked (`1440×900` / `1920×1080`) spatial command center over a persistent 3D WebGL Earth core:

1. **Backdrop Stack (`index.html`, `styles/engine.css`)**:
   - `#sky-backdrop`: Deep-space Hubble Ring Galaxy AM 0644-741 (`assets/hubble-backdrop.jpg`), switchable via `data-sky="hubble | aurora | void"`.
   - `#earth-stage`: Persistent 3D WebGL Earth (`js/earth.js`, untouched) mounted outside tab panels so orbital telemetry remains visible across all views.
   - `#tether-svg`: Safe `createElementNS` SVG energy tethers connecting Earth orbital markers to tilted floating side wings (`.hv-wing-left`, `.hv-wing-right`).
2. **Navigation & Optics (`js/shell.js`)**:
   - Bottom-center **Spatial Prism Dock** (`#prism-dock-wrap` / `#prism-dock`, WAI-ARIA `tablist`) with `#dock-lens`, `#dock-fan`, `#dock-ruler`, keyboard navigation (`ArrowLeft`/`ArrowRight`/`Home`/`End`, `1`–`6`, `⌘K`), and single-fire `#btn-topbar-inspector`.
   - Floating chamfered telemetry hairline (`#v4-topbar`) with `Design Sample` provenance pill, 5 `tabular-nums` metrics, and live Optics Lab toggles (`crystal | frosted | solid`, `vivid | subtle | off`, `3d | flat`, `hubble | aurora | void`, `dark | light`).
3. **Six Living Tabs (`js/tabs.js`, `js/pipelines.js`)**:
   - `01 Orbital`, `02 Pipelines` (DAG `72px` + Constellation `56px` column gutters with pointer-capture pan/zoom), `03 Fleet`, `04 Overview`, `05 Knowledge` (`Savant Knowledge Sector · Design Sample`), and `06 System` (Optics Lab + accessibility switches).

---

## 2. Token & Integrity Contract (`hv-*`)

- **Single source of truth:** `tokens.json` (W3C/DTCG format) synced 1:1 with `styles/tokens.css`, verified by `tests/test_design_system.py`.
- **Core `hv-*` tokens:**
  - `45°` chamfers: `6px / 8px / 12px / 14px` (`--hv-chamfer-sm/md/lg/xl`)
  - Cyan accent & edges: `#6FE3FF` accent, `#9FEBFF` active edge, `55%` `#7FE3FF` dim edge
  - Chromatic aberration fringes: `#FF5CD866` (magenta) / `#5CF0FF66` (cyan)
  - 4 distinct 3-cue statuses: `● Working #5CF2A8`, `○ Idle #8AD8F0`, `▲ Attention #FFC857`, `⊘ Offline #FF8A8A`
  - 5 role spectral accents + 12-notch segmented context meters (`.hv-notch-meter`)
  - Boot-up & transition timings: `80 / 140 / 180 / 250ms` with `prefers-reduced-motion` parity
- **Strict boundaries:**
  - `js/earth.js` and `server.py` are **untouched** (`0`-byte diff from baseline).
  - Zero raw hex or `rgb()`/`rgba()` literals in `styles/engine.css`.
  - Zero `.innerHTML =` or `insertAdjacentHTML` outside `js/earth.js`.
  - Zero live Savant backend APIs (`127.0.0.1:8090`, `/api/savant`, `mcp__savant`) or external CDN URLs.

---

## 3. Next-Phase Backlog for Antigravity

When continuing VetaOS Engine in Antigravity, keep **this repo as the clean UI/design-system master** (or build the runtime backend in a sibling `vetaos-engine` repo that serves/mounts this HUD):

1. **Final Aesthetic Sign-Off & 7-Harness UI Spec**:
   - Open `http://127.0.0.1:8474/` in Antigravity's browser to sign off on live optics/chamfers/dock feel.
   - Finalize the exact **7-harness roster** (spectral accents, capabilities, context meters, approval-gate badges) across `Orbital`, `Fleet`, and `Pipelines`.
2. **Standalone Multi-Harness Orchestrator Backend (`vetaos-engine`)**:
   - Implement a thin Python `async` Orchestrator Kernel modeled on Antigravity's `run_workflow` primitives (`agent`, `parallel`, `pipeline`, `phase`, JSON-schema `finish` outputs, git worktree isolation `inherit | share | branch`).
   - Implement the uniform 4-method **Harness Adapter** interface (`probe()`, `dispatch()`, `stream_events()`, `collect()`) for your 7 harnesses (Hermes, Antigravity, Codex, Claude Code, Cursor, local Ollama, etc.) so Hermes is a first-class worker harness rather than the meta-orchestrator.
   - Enforce epistemic verification in code: Red-Green SHA-256 test-immutability gate, `builder_harness != verifier_harness`, progress-monotonic repair caps (max 3), and strict `VERIFIED | FAILED | UNVERIFIED | BLOCKED` verdicts.
3. **Live Telemetry Bridge (replacing `Design Sample` mode)**:
   - Stream normalized harness events (`Working | Idle | Attention | Offline`) over WebSocket/SSE into `js/tabs.js` and `js/pipelines.js`, keeping `Design Sample` as an automatic offline fallback.
4. **Asset Licensing Cleanup (`PROVENANCE.md`)**:
   - Resolve upstream font/Earth texture license provenance documented in `PROVENANCE.md` before any public release.
