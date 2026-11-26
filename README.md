# VetaOS Engine Design — Holographic HUD & Spatial Earth

Canonical pure-design frontend and token system for **VetaOS Engine**: the `Vetaos.pen` Holographic HUD DNA (`45°` chamfers, Crystal/Frosted/Solid Liquid Glass, cyan+magenta lens refraction, 4 distinct 3-cue statuses, Hubble AM 0644-741 deep-space backdrop) layered over the persistent 3D WebGL Earth core (`js/earth.js`) with bottom-center Spatial Prism Dock navigation across 6 tabs.

> **Pure-design boundary:** Zero live Savant backend APIs (`127.0.0.1:8090`, `/api/savant`, `mcp__savant`) and zero external CDN/font requests. `05 Knowledge` is a `Design Sample` surface ready for future engine wiring.

---

## Quick Start (Local Loopback Preview)

```bash
python3 server.py --host 127.0.0.1 --port 8474
```

Open `http://127.0.0.1:8474/` in your browser. `server.py` is a hardened, read-only loopback static server that blocks directory traversal and non-static paths (`403`/`405`).

---

## Repository Layout

```
.
├── index.html                   # 6-tab Spatial Earth Holographic HUD shell
├── server.py                    # Hardened read-only loopback static server (UNMODIFIED baseline)
├── tokens.json                  # Canonical W3C/DTCG design tokens (1:1 with styles/tokens.css)
├── DESIGN-SYSTEM.md             # Full design system spec (hv-* layer + WCAG contrast + optics)
├── PROVENANCE.md                # Asset origins, licenses, and baseline SHA-256 records
├── CHECKPOINT.md                # Verified phase checkpoint (h1–h4)
├── HANDOFF-ANTIGRAVITY.md       # Architecture, invariants, and next-phase Antigravity backlog
├── styles/
│   ├── tokens.css               # Token definitions (Dark, Light, Crystal/Frosted/Solid, hv-*)
│   └── engine.css               # Token-bound HUD styles (zero raw hex/rgb literals)
├── js/
│   ├── earth.js                 # Persistent 3D WebGL Earth backdrop (UNMODIFIED baseline)
│   ├── shell.js                 # Prism Dock, Optics Lab, Command Palette, theme/sky toggles
│   ├── pipelines.js             # DAG & Constellation topology views with pointer pan/zoom
│   └── tabs.js                  # 6-tab living surfaces, SVG energy tethers, 12-notch meters
├── assets/
│   ├── hubble-backdrop.jpg      # NASA Hubble Ring Galaxy AM 0644-741 (1280×1263)
│   ├── earth/                   # Planet textures + Three.js license
│   ├── fonts/                   # Self-hosted Sora, IBM Plex Sans, IBM Plex Mono (woff2)
│   ├── models/                  # 9 procedural PBR/Holographic .glb models
│   └── sprites/                 # Brand SVGs & Thinking Orbs state sprites (MIT)
├── vendor/                      # Local Three.js + OrbitControls bundles
├── scripts/
│   └── generate_blender_models.py
└── tests/                       # 7 automated verification suites + capture security tests
```

---

## Verification & Test Commands

Run all 7 automated test suites plus JS syntax checks:

```bash
python3 -m unittest \
  tests/test_design_system.py \
  tests/test_glass_shell.py \
  tests/test_bridge_host_static_security.py \
  tests/test_capture_security.py

node tests/test_engine_ui.cjs \
  && node tests/test_v4_pipeline_pointer.cjs \
  && node tests/test_earth_location_mapping.cjs

node --check js/earth.js \
  && node --check js/shell.js \
  && node --check js/pipelines.js \
  && node --check js/tabs.js
```

---

## Non-Negotiable Design Invariants

1. **Preserve `js/earth.js` and `server.py` untouched** (0-byte diff from baseline) unless a dedicated backend/runtime phase explicitly supersedes the pure-design contract.
2. **Zero raw color literals in `styles/engine.css`**: every color, chamfer, tilt, and glass alpha must bind to `styles/tokens.css` (synced 1:1 with `tokens.json`).
3. **Zero `.innerHTML =` or `insertAdjacentHTML`** outside untouched `js/earth.js`; use safe DOM / `createElementNS` construction.
4. **Canonical `Vetaos.pen` DNA**: `45°` chamfers (`--hv-chamfer-sm/md/lg/xl`), `#6FE3FF` cyan accent, chromatic aberration fringes, 4 distinct 3-cue statuses (`● Working #5CF2A8`, `○ Idle #8AD8F0`, `▲ Attention #FFC857`, `⊘ Offline #FF8A8A`), Spatial Prism Dock, and Hubble/Aurora/Void sky modes. Never reintroduce rejected `v6` rounded white twilight/bokeh pills.
5. **Offline-safe & pure-design**: zero external CDN/font URLs and zero live Savant backend calls in this design master.
