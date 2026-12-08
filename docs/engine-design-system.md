# Engine Design System

The interface is Engine. Every station inherits this sheet; nothing invents its own.

This is not a mood board. Every number below was read off the running build — Engine Overview and Engine Map at 1440×900, both themes — through the guarded capture harness, not chosen by taste. Where the sheet and the running app disagree, the app wins and this file is corrected.

**Authority order:** this sheet → `web/src/tokens/hud.css` (HUD vocabulary) → `web/src/tokens/tokens.css` (surface vocabulary) → the station module. A station never overrides a rule from here with a local literal.

## Sources

| Layer | File |
|---|---|
| HUD tokens (the Engine chrome vocabulary) | `web/src/tokens/hud.css` — 116 declarations |
| Surface/Apple tokens | `web/src/tokens/tokens.css` — 708 declarations |
| Engine chrome | `web/src/shell/EngineChrome.module.css` |
| Shared components | `web/src/components/` — `GlassSurface`, `StatusChip`, `Segmented`, `chamfer.module.css` |
| Engine's own views (reference, never restyled) | `web/src/stations/engine/*` |
| Measured evidence | `d1-parity/d0-engine-reference.json`, `d1-capture/receipt.json` |

## 1. Type

- **One family**: `var(--font-ui)`. Technical values, IDs, timestamps and counts use `var(--font-mono)`. Nothing else.
- **The ramp** — measured from Engine, union of both views: **11, 12, 13, 14, 16, 17, 19, 20, 24 px**. No station declares a size outside it. Remap rather than invent: 10→11, 15→16, 18→17, 22→20, 34→24.
- **Weights**: 400, 500, 600. No 700+.
- **Case**: sentence case everywhere. `text-transform: uppercase` is forbidden on station surfaces. Engine's own Map/Fleet/Pipelines keep their labels; that exception does not travel.
- **Line-height**: 14 px for 11 px text, 16 px for 12 px, 20 px for 15–17 px. Dense rows never drop below 1.25.

Enforced by `python3 d1-capture/audit.py --ramp` (must exit 0).

## 2. Colour and meaning

Colour carries meaning, never decoration:

| Role | Token | Rule |
|---|---|---|
| Interactive, focus, structure | `--hv-edge`, `--hv-accent` | Blue/cyan. Interactive affordances only. |
| Running | neutral text | Running is a word plus a neutral dot. Never green, never an accent. |
| Healthy / complete / gain | `--hv-status-working` | Done, synced, nominal, stock up. A word with it. |
| Attention / waiting / gated | `--hv-status-attention` | Amber. |
| Failure | `--hv-status-offline` | Red plus a shape **and** a label. |
| Secondary text | `--hv-text-secondary` | Metadata, labels, captions. |

- Station CSS uses **no literal colour**: no `#hex`, no `rgb()`/`rgba()` outside `color-mix()` over a token. Measured: zero literals across all six stations; keep it that way.
- One accent per view. The Engine status strip is the only place cyan may sit as instrumentation.

Enforced by `python3 d1-capture/audit.py --status`.

## 3. Materials

Two materials, no third:

- **Island / card** — `--hud-card-bg` fill, `blur(14px) saturate(160%)`, `inset 0 0 0 1px var(--hv-edge-dim)` hairline. This is what Engine's panels are.
- **Window** — `--glass-window-fill` with `blur(var(--glass-window-blur))` (`22px`); used for the app window and sheets, not for data panels.
- **Reading surfaces** are allowed to be *solid* — opaque fill, hairline. A surface is never half-transparent **and** unblurred: that is the muddy middle. Either it shows the room through blur, or it is a solid plate.

`--hud-window-filter` is `blur(14px) saturate(160%)`; `prefers-reduced-transparency: reduce` falls back to `none` and solid fills.

Enforced by `python3 d1-capture/audit.py --glass`.

## 4. Geometry

- Corners are **chamfered**, not rounded: `--hv-chamfer-sm|md|lg|panel` = 6 / 8 / 12 / 14 px, applied with `clip-path` from `components/chamfer.module.css`. `border-radius: 50%` stays for circles only.
- Hairline: 1 px `--hv-edge-dim`. No 2 px borders, no glow rings on passive panels.

## 5. Space

- Steps: **2, 3, 4, 6, 8, 16** px (measured gap values in Engine). 4 and 8 dominate.
- Panel padding 12–16 px; row height 24–38 px; section gap 8 px.
- 1440 desktop and 1024 compact are the only layouts. No mobile, no horizontal overflow (`scrollWidth - clientWidth == 0`).

## 6. Motion

- 200 ms for state, 300 ms for transitions.
- `prefers-reduced-motion` freezes to a static frame — measured 0.00 pixel delta.
- No always-on motion inside reading surfaces. A hero may be alive; a table may not.

## 7. Composition

- One left rail, one status strip, islands for work. Stations keep their own information architecture; they inherit the material, type, spacing and meaning rules above.
- Every island has a heading and a state. Empty space inside an island means the island is unfinished, not "airy".
- Navigation is navigation: a destination label may carry a route, never a decorative chip.

## Conformance

| Station | Ramp | Case | Status colour | Glass | Notes |
|---|---|---|---|---|---|
| Life | ✅ | ✅ | ✅ | ✅ | Hero is an island: clock + three stats |
| School | ✅ | ✅ | ✅ | ✅ | |
| Fitness | ✅ | ✅ | ✅ | ✅ | |
| Money | ✅ | ✅ | ✅ | ✅ | |
| Knowledge | ✅ | ✅ | ✅ | ✅ | Reader is a solid reading surface |
| Settings | ✅ | ✅ | ✅ | ✅ | |
| Engine (reference) | — | — | — | — | Never restyled by station work |

Re-run the three audits after any station change; a station that fails one is not done.
