# VetaOS

VetaOS is a local-first dual-surface desktop web interface pairing **6 Apple-style stations** (Life, School, Fitness, Money, Knowledge, Settings in macOS Tahoe dark Liquid Glass) with the **Engine HUD** (Map/Orbital 3D Earth core via `js/earth.js`, Pipelines, Fleet, Overview, System in `45°` chamfers and `#6FE3FF` cyan), plus the **Athena** copilot drawer and Spotlight/Command Palette.

`main` holds the vanilla HTML/CSS/JS baseline while the front end is being rebuilt 1:1 into React 19 + TypeScript + Vite under `web/` (starting in Phase R1 per `.hermes/plans/2026-11-29-vetaos-react-rebuild.md`).

---

## Quick Start (Local Loopback Preview)

```bash
python3 server.py --host 127.0.0.1 --port 8474
```

Open `http://127.0.0.1:8474/`. `server.py` is a hardened read-only loopback static server (`GET`/`HEAD` only, loopback Host/Origin allowlist) with a read-only Savant snapshot bridge (`/api/health`, `/api/savant/snapshot`).

**Static allowlist caveat:** `server.py` only serves `index.html`, `js/*.{js,mjs}`, `styles/*.css`, `assets/*.{css,woff,woff2,svg,png,jpg,jpeg,glb}`, `shaders/*.glsl`, and three Three.js files in `vendor/`. Requests to `.webp` wallpapers and `vendor/uplot/` return `403`, and `gallery.html` returns `403` through `server.py` (R1 Vite dev proxy and R6 `web/server/serve.mjs` handle full static serving).

---

## Verification & Tests

Python test suite (41 tests, 55 subtests):

```bash
env -u PYTHONPATH uv run -q --with pytest python -m pytest -q tests/
```

Pure-Node behavioral & unit suites:

```bash
node tests/test_engine_ui.cjs \
  && node tests/test_v4_pipeline_pointer.cjs \
  && node tests/test_earth_location_mapping.cjs \
  && node tests/test_charts.cjs \
  && node tests/test_orb_status.cjs \
  && node tests/test_school_quicklook.cjs
```

JS syntax check:

```bash
for f in js/*.js; do node --check "$f"; done
```

Headed Chrome interaction runner (Mac, Phase Z):

```bash
tests/interaction/mac/run.sh
```

---

## Repository Layout

```text
.
├── index.html                   # Vanilla app shell (kept through R5; replaced by web/ at R6)
├── gallery.html                 # Component gallery (kept through R5; replaced by web/ at R6)
├── server.py                    # Read-only loopback static server and Savant snapshot bridge
├── tokens.json                  # Canonical W3C/DTCG tokens (1:1 with styles/tokens.css)
├── DESIGN-SYSTEM.md             # Design system specification
├── PROVENANCE.md                # Asset provenance and license inventory
├── LICENSES/                    # Third-party notices
├── js/                          # Current vanilla runtime modules
├── styles/                      # Current stylesheets
├── assets/                      # Local fonts, Earth textures, sprites, wallpapers, models
├── vendor/                      # Vendored runtime libraries (Three.js, uPlot, GridStack, etc.)
├── scripts/                     # Asset generation and import scripts
├── tests/                       # Python security/design/gallery tests, .cjs suites, tests/interaction/
├── docs/
│   ├── system-reference.md      # System tab developer reference
│   └── archive/                 # Archived CHECKPOINT.md, HANDOFF-ANTIGRAVITY.md, 2026-11-28-vetaos-human-verified-polish.md
└── .hermes/plans/
    └── 2026-11-29-vetaos-react-rebuild.md  # Active v3 React rebuild plan (web/ introduced in R1)
```

---

## Protected Files & Invariants

- **Never edit (CI-enforced):** `server.py`, `js/earth.js`, `tests/test_bridge_host_static_security.py`, `tests/test_capture_security.py`.
- Zero `innerHTML` / `insertAdjacentHTML` outside `js/earth.js`.
- `tokens.json` synced 1:1 with `styles/tokens.css`.
- Zero external CDN or font requests.
