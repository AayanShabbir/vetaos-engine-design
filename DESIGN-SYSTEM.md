# VetaOS Design System

- **Version:** `7.0.0` (Apple stations + Pencil Engine)
- **Status:** Canonical in this repo. `tokens.json` is the source of truth; `web/src/tokens/tokens.css` is generated from it (`npm run gen:tokens:check`). The live gallery is the React route `/gallery`.

Legacy root app removed 2026-12-02 (see PR).
- **Source of truth:** owner canon decisions 5-26. Engine still reads the Pencil file `Vetaos.pen`. Code is where the system is built. Figma is a record, never a working surface. The vault mirror of this file is frozen and is not edited from this repo.

Two layers share one spacing quantum. Stations other than Engine are full Apple, dark mode only. Engine is the Pencil HUD.

---

## 1. Foundations

1. **Apple stations are rounded.** Radii are 6, 10, 12 and 16px. Continuous-corner look, not chamfers.
2. **Engine is cut, not round.** Corners are 45° chamfers: `--hv-chamfer-sm` 6px, `--hv-chamfer-md` 8px, `--hv-chamfer-lg` 12px, `--hv-chamfer-panel` 14px.
3. **One bright element.** In Engine, one element carries the peak edge (`--hv-edge`, `#9FEBFF`). In Apple stations, system blue is the only interactive accent.
4. **Cyan means interactive** only inside Engine. `--hv-accent` (`#6FE3FF`) is never decoration and never leaves `[data-space="engine"]`.
5. **Status is three cues.** Color, shape and word together: filled dot `--hv-status-working` (`#5CF2A8`, Working), hollow ring `--hv-status-idle` (`#FFC857`, Idle), outlined triangle `--hv-status-attention` (`#FFC857`, Attention), slashed circle `--hv-status-offline` (`#FF8A8A`, Offline).
6. **Depth is material.** Apple stations use vibrancy (thin / regular / thick) with a 1px hairline and an opaque fallback. Engine uses liquid glass, a 1px rim, a 1px top specular, and a restrained fringe.

### 1.1 Backdrop

Life, School, Fitness, Money, Knowledge and Settings use generated station wallpapers under `web/public/assets/generated/wallpapers/`. The Hubble sky and the Earth belong to Engine only.

### 1.2 Liquid glass, three tiers (Engine)

| Tier | Fill | Blur | Rim | Specular | Use |
| --- | --- | --- | --- | --- | --- |
| Window | `--glass-window-fill` (18%) | `--glass-window-blur` 22px | `--glass-rim` 1px | `--glass-specular-line` 1px top | Engine panes |
| Card | `--glass-card-fill` (28%) | `--glass-card-blur` 16px | `--glass-rim` | `--glass-specular-line` | Cards |
| Row | `--glass-row-fill` (40%) | none | `--glass-rim` | `--glass-specular-line` | List rows |

`prefers-reduced-transparency` drops the blur and falls back to the solid `--hv-surface`.

Apple materials (blur 30 / 40 / 50px) fall back to `--apple-material-opaque` (`#1C1C1E`) under the same preference.

---

## 2. Color and accessibility

Apple dark system colors (`styles/apple.css`):

| Token | Value | Role |
| --- | --- | --- |
| `--apple-label` | white 92% | Primary ink |
| `--apple-secondary-label` | white 60% | Secondary |
| `--apple-tertiary-label` | white 30% | Tertiary |
| `--apple-system-blue` | `#0A84FF` | Interactive |
| `--apple-system-green` | `#30D158` | Positive |
| `--apple-system-red` | `#FF453A` | Destructive |
| `--apple-system-orange` | `#FF9F0A` | Caution |
| `--apple-system-yellow` | `#FFD60A` | Warning |
| `--apple-system-pink` | `#FF375F` | Accent |
| `--apple-system-purple` | `#BF5AF2` | Accent |
| `--apple-system-teal` | `#64D2FF` | Accent |
| `--apple-separator` | 65% gray | Hairline |

Engine HUD (`styles/hud.css`, `[data-space="engine"]`):

| Token | Value | Role |
| --- | --- | --- |
| `--hv-text-primary` | `#F2F7FA` | Primary ink |
| `--hv-text-secondary` | `#B4C4CD` | Secondary labels |
| `--hv-text-tertiary` | `#A9BCC6` | Metadata |
| `--hv-accent` | `#6FE3FF` | Interactive |
| `--hv-surface` | `#0A141C` | Ground |

Text must clear 4.5:1 against the surface it sits on. Focus rings clear 3:1. Dark mode only.

---

## 3. Typography

Apple stations ship no font files. The stack is `-apple-system, BlinkMacSystemFont, "SF Pro Text"`. Numbers use `ui-monospace, "SF Mono"` plus `tabular-nums`.

Engine keeps Geist and Geist Mono, self-hosted under `web/public/assets/fonts/`.

| Role | Size / line | Notes |
| --- | --- | --- |
| Large title | 32 / 40 | Line height on the 4px grid |
| Title | 24 / 32 | Geist in Engine, SF in stations |
| Heading | 16 / 24 | |
| Body | 14 / 20 | |
| Data | 13 / 20 | tabular figures |
| Label | 12 / 16 | |
| Caption | 11 / 16 | |

Sentence case everywhere. Every aligned number uses `font-variant-numeric: tabular-nums`.

---

## 4. Spacing

Shared quantum is 4px. Primary rhythm is 8. Padding and gaps land on 8, 12, 16, 24, 32, 48, 64. Data rows are 32px. Interactive rows are 36px. The menu bar is 28px. Dock icons are drawn SVG rounded squares. Image-generated icons are a later upgrade. Engine chamfer sizes stay on the HUD layer.

---

## 5. Components

Shared parts live in `styles/components.css` and are shown in `gallery.html`.

| Component | States shown | Not applicable |
| --- | --- | --- |
| Button | default, hover, focus, loading, error, disabled | empty |
| Menu bar | default, active station | loading, empty, error |
| Dock icon | default, hover, focus, active, error | empty |
| Glass window | default, empty, error | hover, selected, loading |
| Card | default, hover, selected, loading, empty, error | — |
| List row | default, hover, selected, loading, empty, error | — |
| Athena spotlight | default, focus, empty, error | hover |
| Athena panel | default, focus, loading, empty, error | hover |

**Life tab group.** One `Segmented` (variant `hud`) with a Life-local class: the group alone is chamfered (`--cut: var(--hv-chamfer-sm)`) and carries the only hairline. Fill is `--apple-material-thin-fill` with `blur(var(--apple-material-thin-blur)) saturate(180%)`, opaque under reduced transparency. The active tab is the sliding filled thumb; tabs have no border, outline, shadow or edge except the 2px `:focus-visible` ring. Arrow, Home and End move focus and selection.

---

## 6. Motion

| Token | Value | Use |
| --- | --- | --- |
| `--hv-motion-intent` | 80ms | Hover intent |
| `--hv-motion-lock` | 140ms | Projector lock |
| `--hv-motion-rise` | 180ms | Content rise |
| `--hv-motion-open` | 250ms | Panel open |
| Dock magnify | 180ms | 48px to 64px |
| Full Space | 300ms | Enter Engine |

Easing is `cubic-bezier(0.22, 1, 0.36, 1)`. `prefers-reduced-motion` removes travel and keeps state through opacity.

---

## 7. Domain boundary

Life, School, Fitness, Money, Knowledge and Settings are Apple operating surfaces. Engine is the only Full Space: menu bar and Dock fade, the HUD takes the viewport, and a back control returns to the previous station. Knowledge stays a station, not a backend call. No component calls Savant from the browser.

---

## 8. Holographic HUD layer

Engine only, scoped with `[data-space="engine"]` in `styles/hud.css`. Pencil file `Vetaos.pen` is the source. One bright element. Tokens: `--hv-chamfer-sm`, `--hv-accent`, `--hv-status-working`, `--hv-motion-lock`. Layout: 56px left rail, center, 280px inspector at 1440 and 320px at 1920, 24px status bar.

## Alignment audit

`tests/alignment_audit.cjs` runs on the rig with the same Playwright path as `rig_render.sh`. After `document.fonts.ready` it writes JSON and exits nonzero when shell chrome (`[data-shell-chrome]`) has a 1-4px left-edge or baseline near-miss, an empty band taller than 160px, or the page scrolls at 1440x900. Findings inside old station content are listed and do not fail the run.

```bash
PLAYWRIGHT_CORE=/home/zapitking/.hermes/work/figma-cua/node_modules/playwright-core \
CHROMIUM_PATH=/usr/bin/chromium \
node tests/alignment_audit.cjs http://127.0.0.1:8491/ alignment.json
```
