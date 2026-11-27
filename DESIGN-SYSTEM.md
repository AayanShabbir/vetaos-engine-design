# VetaOS Engine Design System

- **Version:** `6.0.0` (Pencil canon)
- **Status:** Canonical. `tokens.json` and `styles/tokens.css` are synced 1:1. The live gallery is `gallery.html`.
- **Source of truth:** the Pencil file `Vetaos.pen`, extracted in the vault note `01-Vetaos-Pen-Holographic-HUD-DNA`. Code is where the system is built. Figma is a record, never a working surface.

---

## 1. Foundations

Six rules govern every surface.

1. **Cut, don't round.** Corners are 45° chamfers: `--hv-chamfer-sm` 6px for tabs and chips, `--hv-chamfer-md` 8px for rows, fields and buttons, `--hv-chamfer-lg` 12px for featured rows, `--hv-chamfer-panel` 14px for windows and drawers. Rounded corners are reserved for round things: avatars, status dots, the thinking orb.
2. **One bright element.** Per view, one element carries the peak edge (`--hv-edge`, `#9FEBFF`) and the projection glow. Everything else uses the quiet outline.
3. **Cyan means interactive.** `--hv-accent` (`#6FE3FF`) marks selection, links, primary actions and the active station. It is never decoration.
4. **Status is three cues.** Color, shape and word together: filled dot `--hv-status-working` (`#5CF2A8`, Working), hollow ring `--hv-status-idle` (`#FFC857`, Idle), outlined triangle `--hv-status-attention` (`#FFC857`, Attention), slashed circle `--hv-status-offline` (`#FF8A8A`, Offline). Idle and Attention share amber on purpose; the shape tells them apart.
5. **Depth is projection.** Liquid glass at three tiers, a 1px rim, a 1px top specular, and a restrained chromatic fringe (`--hv-fringe-magenta`, `--hv-fringe-cyan`). No heavy black drop shadows.
6. **Motion is boot-up.** Fast projector lock, never a slow fade. See section 6.

### 1.1 Backdrop

Stations other than Engine use a calm dark field (`--hv-surface`, `#0A141C`). The Hubble sky and the Earth belong to Engine only.

### 1.2 Liquid glass, three tiers

| Tier | Fill | Blur | Rim | Specular | Use |
| --- | --- | --- | --- | --- | --- |
| Window | `--glass-window-fill` (18%) | `--glass-window-blur` 22px | `--glass-rim` 1px | `--glass-specular-line` 1px top | Top bar, drawers, large panes |
| Card | `--glass-card-fill` (28%) | `--glass-card-blur` 16px | `--glass-rim` | `--glass-specular-line` | Cards, tiles, chat bar |
| Row | `--glass-row-fill` (40%) | none | `--glass-rim` | `--glass-specular-line` | List rows, chips, inputs |

`prefers-reduced-transparency` drops the blur and falls back to the solid `--hv-surface`.

### 1.3 The quiet edge and its contrast companion

`--hv-edge-dim` is the Pencil value `#7FE3FF` at 25% alpha. At that alpha it cannot clear a 3:1 contrast floor against a flat surface, so the live app draws inactive outlines with `--hv-edge-dim-solid` (`#7FB6C4`), the same hue lifted to an opaque tone that does. The translucent value stays available for edges that sit over a brighter field.

---

## 2. Color and accessibility

| Token | Value | Role |
| --- | --- | --- |
| `--hv-text-primary` | `#F2F7FA` | Primary ink |
| `--hv-text-secondary` | `#B4C4CD` | Secondary labels |
| `--hv-text-tertiary` | `#A9BCC6` | Metadata |
| `--hv-accent` | `#6FE3FF` | Interactive, active, selected |
| `--hv-edge` | `#9FEBFF` | The one bright edge |
| `--hv-edge-dim` | `#7FE3FF40` | Quiet translucent outline |
| `--hv-edge-dim-solid` | `#7FB6C4` | Quiet outline, contrast-safe |
| `--hv-focus-ring` | `#6FE3FF` | Keyboard focus, 2px, 3px offset |
| `--hv-surface` | `#0A141C` | Solid fallback and page ground |
| `--hv-glass-tint` | `#0E4A66` | Glass tint |
| `--hv-status-working` | `#5CF2A8` | Working |
| `--hv-status-idle` | `#FFC857` | Idle |
| `--hv-status-attention` | `#FFC857` | Attention |
| `--hv-status-offline` | `#FF8A8A` | Offline |

Text must clear 4.5:1 against the surface it actually sits on, judged from rendered pixels, not from the hex alone. Focus rings and outlines clear 3:1.

Older compatibility tokens (`--apple-*`, `--text-*`, `--glass-liquid-*`) remain so `styles/engine.css` keeps working. New work uses the `hv-*` names.

---

## 3. Typography

Two faces, both self-hosted under `assets/fonts/`, licensed SIL OFL 1.1 (see `PROVENANCE.md`).

- `--font-ui` and `--font-display`: `'Geist', system-ui, sans-serif`
- `--font-mono`: `'Geist Mono', ui-monospace, monospace`

| Role | Size / line | Weight | Tracking | Face |
| --- | --- | --- | --- | --- |
| Display | 32 / 40 | 600 | -0.02em | Geist |
| Title | 24 / 32 | 600 | -0.01em | Geist |
| Heading | 16 / 24 | 600 | — | Geist |
| Body | 14 / 20 | 400 | — | Geist |
| Label | 12 / 16 | 500 | 0.02em | Geist |
| Data | 13 / 20 | 400 | tabular figures | Geist Mono |
| Micro | 11 / 16 | 500 | 0.08em, uppercase | Geist Mono |

Sentence case everywhere. Numbers that a person compares use `font-variant-numeric: tabular-nums`.

---

## 4. Spacing

`--space-hairline` 4px is for hairlines and chip padding only. Everything else lands on 8, 12, 16, 24, 32, 48, 64. Twelve is the one step between the eights, used for tight groups inside a card.

---

## 5. Components

Every component lives in `styles/components.css` and is shown in `gallery.html`.

| Component | States shown | Not applicable |
| --- | --- | --- |
| Button (primary, secondary, ghost) | default, hover, focus, loading, error, disabled | empty |
| Top bar | default, active station, hover, focus | loading, empty, error |
| Station tab (5-layer stack) | default, hover, selected, focus | loading, empty, error |
| Glass window | default, empty, error | hover, selected, loading |
| Chamfered card | default, hover, selected, loading, empty, error | — |
| List row | default, hover, selected, loading, empty, error | — |
| Status chip | working, idle, attention, offline | hover, loading, empty, error |
| Selection outline | default, selected, focus | hover, loading, empty, error |
| Metric tile | default, selected, loading, empty, error | hover |
| Task card | default, selected, loading, empty, error | hover |
| Athena drawer | default, focus, loading, empty, error | hover |
| Chat bar | default, focus, loading, error | hover, empty |
| Thinking orb | idle, thinking, error | hover, loading, empty |

The station tab stacks five optical layers: a top-down cyan light leak, a magenta fringe offset +1.5px, a cyan fringe offset -1.5px, the bright outer edge, and an inner underline that runs from the active tab into its panel.

The Athena input is a solid field (`--hv-panel-solid` with a 1px `--hv-edge-dim-solid` border) so typed text stays readable over any backdrop.

---

## 6. Motion

| Token | Value | Use |
| --- | --- | --- |
| `--hv-motion-intent` | 80ms | Hover intent |
| `--hv-motion-lock` | 140ms | Tab projector lock |
| `--hv-motion-rise` | 180ms | Content rise |
| `--hv-motion-open` | 250ms | Drawer and preview open |
| `--hv-motion-close` | 150ms | Close |
| `--hv-ease-boot` | `cubic-bezier(0.22, 1, 0.36, 1)` | The single easing |

`prefers-reduced-motion` removes animation and keeps every state legible through opacity alone.

---

## 7. Domain boundary

Life, School, Fitness, Money and Knowledge are calm operating surfaces on the dark field. Engine is the only station that shows the Earth and the Hubble sky. No component in this system calls a backend.

---

## Changed from v5

- **Type.** Geist and Geist Mono replace SF Pro, Inter, IBM Plex and JetBrains Mono. Sora and IBM Plex files are removed.
- **Color.** `--hv-accent`, `--hv-edge`, `--hv-edge-dim`, `--hv-glass-tint` and `--hv-surface` return to the `Vetaos.pen` values. v5 had drifted them to brushed silver.
- **Status.** Idle returns to amber `#FFC857`. v5 had recolored it ice-cyan, which collided with the interactive color.
- **Shape.** Chamfers replace the 3px radius on shared components. Rounded corners remain only on round things.
- **Glass.** Three named tiers (window, card, row) replace the earlier crystal/frosted/solid presets for new work. The old presets stay as aliases so the current app does not break.
- **Gallery.** `gallery.html` is the first place a component is proven, before it reaches a station.
