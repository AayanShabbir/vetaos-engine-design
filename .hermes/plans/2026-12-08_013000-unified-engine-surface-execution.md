# Unified Engine Surface — Execution Plan v3 (design-contract groomed)

> **For agentic workers:** Execute phases in order. Every code phase saves a failing output first, then a passing output for the same check on unchanged test code. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Make the six stations read as one Engine surface and make Life's Sun something the owner wants to look at — measured against the owner's own design rules and Engine's own numbers, not against taste.

**Architecture:** The shared backdrop and the hero-local Sun landed at `948b1bb`. The remaining gap is not geometry, it is the system behind the geometry: six different type ramps, three different gap steps, all-caps labels, a green "running" status, and unmeasured glass. This plan extracts Engine's real numbers as the contract, then moves every station onto them.

**Tech Stack:** React 19 + TypeScript, CSS Modules, three.js, Vitest, guarded Playwright-core Chrome capture on local ephemeral `127.0.0.1`.

**Spec (contract sources, in authority order):**
1. Owner design preferences — `.hermes/skills/creative/app-experience-design/references/owner-design-preferences.md`
2. Engine as built — `web/src/shell/EngineChrome.module.css`, `web/src/tokens/hud.css`
3. `impeccable` craft floor and command references (`critique`, `audit`, `typeset`, `quieter`, `distill`, `polish`, `animate`, `bolder`)
4. `design-system-implementation` look rules (one accent, tight hierarchy, two-tone dark surfaces, liquid-glass recipe)
5. `frontend-design-skill` (hierarchy over decoration, spacing scale, motion budget, WCAG AA)
6. Evidence root `/Users/aayan/code/ee-artifacts/.../engine-quality-sun/20261208T010908Z`

## Baseline captured at the merge commit

Guarded capture at `948b1bb` (lineage, guard, layout, keys, motion frames, cleanup all PASS; port closed):
`/Users/aayan/code/ee-artifacts/overnight-2layer-2026-12-05/z-qa/engine-quality-sun/20261208T010908Z/d1-capture/receipt.json`.
The per-station type sizes, gap steps, chamfer/rounded counts and the Life layout rects in the table above come from that receipt, not from source reading. `knowledge-light` is the one row that disagrees with its own dark theme and is classified in D1 before any restyle.

## Global Constraints

- Reuse primitives and tokens. No dependency, config, profile, token-system or framework change.
- Engine Map keeps its own composition (`orbital`→earth, `overview`→solar, optics-gated otherwise). Never rebuilt or restyled.
- Protected files untouched: `server.py`, `js/earth.js`, `web/public/js/earth.js`, `web/public/assets/earth/*`, `tokens.json`, `.github/workflows/ci.yml`, `web/package.json`, `tests/test_bridge_host_static_security.py`, `tests/test_capture_security.py`.
- `border-radius: 50%` circles stay circles; chrome geometry stays chamfered; `--hv-*` tokens are the vocabulary.
- Owner rules that override taste: one type family, sentence case everywhere, blue only for interactive/focus, amber only for attention/blocked, red only for failure with a shape **and** a label, running states neutral with a label, no satellite label chips around a hero, empty bands read as unfinished, both themes built with equal priority, every unwired data group labelled simulated.
- One writer per phase; one GPU owner; captures go through `d1-capture/capture.cjs` (lineage, `/api` denied pre-upstream, wrong-origin negative, exact-origin allowlist, own profile, own cleanup, ports closed in `finally`).
- Repair cap 2 per phase, escalation cap 1, then a FAILED write-up.

## Review Focus

- **A type ramp is a system, not a size list.** Six stations currently declare 3–6 sizes each with no shared scale; unifying by eye would leave a seventh ramp. The contract must come from Engine's computed values.
- **`knowledge-light` disagrees with everything, including its own dark theme.** The audit measured 12 chamfered / 0 rounded in light against 46 / 7 in dark. That is either a capture-state artefact or a real theme bug, and it must be classified before any styling work.
- **Deleting chrome can delete a route.** The `Mars · School` cue is the only path from Life's overview to School; `distill` must remove satellites without removing navigation.
- **Amber and green carry meaning already.** The running count uses `--hv-status-working` (green); "blocked" needs amber and failure needs red-plus-label. Recolouring without re-labelling breaks the owner's rule twice.
- **A glass recipe that reads as flat fill has failed.** Fill alpha, blur radius and the 1px stroke must be measured on a patterned backdrop, not asserted from CSS source.
- **The Sun is a live object, not a still.** Motion needs a live view; a Pen/Figma frame is only the static spec.

---

## D0. Engine reference numbers (read-only, blocks everything)

**Files:**
- [CREATE] `d1-capture/audit.py`
- [CREATE] `d1-parity/d0-engine-reference.json`

- [ ] **Step 1:** Capture Engine Map (`/engine` orbital) and Engine Overview at 1440×900, both themes, through the guarded harness (add `engine` to the station list).
- [ ] **Step 2:** From the live DOM record: distinct font sizes and their line-heights, weight usage, gap/row-gap steps, letter-spacing, text-transform usage, accent colour usage counts, panel fill alpha, `backdrop-filter` blur, stroke widths.
- [ ] **Step 3:** Write `d0-engine-reference.json` with one entry per metric and the selector each came from.
- [ ] **Step 4: Gate.** `python3 d1-capture/audit.py --engine` exits 0 and every entry has a number. No station may be restyled before this file exists.

## D1. Audit every station against the contract

**Files:**
- [CREATE] `d1-parity/d1-findings.md`

- [ ] **Step 1: Red.** `audit.py --stations` exits non-zero listing every station whose type ramp, gap steps, text case, accent usage or glass recipe differs from D0.
- [ ] **Step 2: Classify the `knowledge-light` divergence** (capture artefact vs real theme bug) by re-capturing that station alone and reading `data-theme` off the DOM. Record the verdict; if it is a bug, file it as its own fix inside D3.
- [ ] **Step 3:** Rank findings by visibility (hero, first viewport, then the rest). Each row carries `station`, `metric`, `current`, `engine`, `selector`.
- [ ] **Step 4: Gate.** `d1-findings.md` has ≥ 10 numeric rows and no row without a selector.

## D2. One type ramp (`impeccable typeset`)

**Files:**
- Modify: `web/src/tokens/tokens.css` (add ramp aliases only if Engine's ramp already covers the sizes)
- Modify: `web/src/stations/{life,school,fitness,money,knowledge,settings}/*.module.css`

- [ ] **Step 1: Red.** `audit.py --ramp` fails while any station declares a size outside Engine's ramp (±0 px) or any `text-transform: uppercase` remains outside Engine's own usage (37 declarations today).
- [ ] **Step 2: Implement** — map each station's sizes onto the Engine ramp, one family, sentence case in copy and CSS. No layout redesign; sizes and case only.
- [ ] **Step 3: Green.** `audit.py --ramp` = 0 findings; `vitest` unchanged or updated only where a test asserted a literal size.
- [ ] **Step 4: Commit** one commit per station, message naming the ramp.

## D3. Accent discipline (`impeccable quieter` / `colorize`)

**Files:**
- Modify: status-colour consumers in `web/src/stations/life/*`, `web/src/shell/EngineChrome.*`
- Modify: `web/src/tokens/hud.css` only if a status token is missing (no palette invention)

- [ ] **Step 1: Red.** `audit.py --accent` fails while: blue is used on a non-interactive surface, amber is used decoratively, red appears without a shape+label, or a running state uses an accent colour instead of neutral+label.
- [ ] **Step 2: Implement** — running = neutral chip with the word "running"; blocked/attention = amber; failure = red plus a glyph and the word; interactive = blue.
- [ ] **Step 3: Green.** `audit.py --accent` = 0; the running count is neutral and still readable at 3:1.
- [ ] **Step 4: Commit.**

## D4. Glass, measured (`impeccable polish`)

**Files:**
- Modify: the panel/surface CSS for the six stations (one recipe, applied by class, not per file)

- [ ] **Step 1: Red.** `audit.py --glass` fails while any reading panel lacks the frosted recipe (fill 8–14 %, blur 20–24, 1px light stroke, soft outer shadow) or the hero lacks the liquid recipe.
- [ ] **Step 2: Implement** two named recipes — liquid for the hero surface, frosted for reading surfaces — and apply them.
- [ ] **Step 3: Green.** Readback confirms alpha, blur and stroke per panel; a glass sample placed over the patterned backdrop shows visible blur (a flat fill fails).
- [ ] **Step 4: Commit.**

## D5. De-chrome without losing routes (`impeccable distill`)

- [ ] **Step 1: Red.** Inventory every satellite label, caption chip and status ticker around the hero and the work area (today: `Mars · School` cue, `Orbital overview · not to scale` caption, station label clusters).
- [ ] **Step 2: Implement** — keep exactly one navigation path per destination. The Mars cue stays *only* as navigation and loses its chip styling; the scale caption stays only if it is information, not chrome.
- [ ] **Step 3: Green.** Route tests still pass (Mars → School once, focus preserved); the inventory list is empty except the retained navigation.
- [ ] **Step 4: Commit.**

## D6. Hero presence and the Sun (`impeccable bolder` + `animate`)

- [ ] **Step 1: Measure** — hero at 252×240 today; roster and inspector rects pinned as invariants.
- [ ] **Step 2: Implement** the smallest layout change that gives the hero ≥ 340 CSS px at 1440 without moving the roster or inspector beyond 2 px, and a Sun framing at ≥ 60 % of hero height.
- [ ] **Step 3: Sun treatment v2** — fewer/larger cells with visible churn, a brighter limb band with travelling licks, slower large-scale convection. Motion threshold unchanged (≥ 1.5 % pixels, reduced motion 0).
- [ ] **Step 4: Owner look.** Three stills (t, +0.6 s, +1.2 s) plus a 3-second WebM. This is the phase gate; a second rejection returns to concept stills before any further shader work.

## D7. Both themes, then publish

- [ ] Light and dark built with equal priority: contrast ≥ 4.5:1 body, ≥ 3:1 large; identical geometry counts; no light-only spacing.
- [ ] One exact commit: full suite, 6 stations × 2 themes × 2 sizes, guard/cleanup PASS, ports closed.
- [ ] PR against `main` with the evidence table; CI green; squash-merge after the owner's walkthrough.
- [ ] Issue #24 stays open until its own requirements and approval are met.

---

## Phase Table

| Phase ID | Owner Profile | Exact Deliverables | Red Check | Verification Command | Repair Cap | Escalation Cap |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `D0` | `engineer` (Root; gemini lane exhausted) | `audit.py`, `d0-engine-reference.json` | `audit.py --engine` exits non-zero until every metric has a number | `python3 d1-capture/audit.py --engine` | 2 | 1 |
| `D1` | `engineer` (Root) | `d1-findings.md` with ≥10 numeric rows | `audit.py --stations` lists every deviation | same command exits 0 | 2 | 1 |
| `D2` | `engineer` (Root) | station diffs onto Engine's ramp; case fixes | `audit.py --ramp` lists offenders | `audit.py --ramp` + `vitest` | 2 | 1 |
| `D3` | `engineer` (Root) | accent/status diffs | `audit.py --accent` lists violations | `audit.py --accent` | 2 | 1 |
| `D4` | `engineer` (Root) | two named glass recipes applied | `audit.py --glass` lists panels | `audit.py --glass` | 2 | 1 |
| `D5` | `engineer` (Root) | de-chrome diff, routes intact | inventory file with the current satellites | route tests + inventory empty | 2 | 1 |
| `D6` | `engineer` (Root), gate by owner | hero layout + shader v2, 3 stills + WebM | motion/frame baseline recorded | `node d1-capture/capture.cjs` motion pair | 2 | 2 |
| `D7` | Root + `verifier` (codex lane) | exact-commit bundle, PR | n/a (gate phase) | full suite + guarded capture + CI | 1 | 1 |

**Profile reality:** `engineer` (gemini via proxy) is exhausted for ~110 h; Codex-based `verifier`/`designer` reset around 00:54 EST. Root executes D0–D6 locally with these briefs and evidence; a `verifier` dispatch is added at D7 if the lane is live. No phase passes on a dead lane's silence.

**Skills in use:** `plan`, `writing-plans`, `continuous-planning`, `session-autonomy`, `impeccable` (critique/audit/typeset/quieter/colorize/polish/distill/bolder/animate), `design-system-implementation`, `frontend-design-skill`, `app-experience-design` + `owner-design-preferences`, `superpowers:test-driven-development`, `superpowers:verification-before-completion`. `pencil-design` / `design-canvas-automation` remain unavailable (Pencil transport down) and are not substituted.

**Tools:** `d1-capture/capture.cjs` (guarded Chrome), `audit.py`, `vision_analyze` (quota permitting, never sole evidence), Playwright CDP for forced-colors, `git`, `npm`, `gh`.

## Verification Gates

| Gate | Proven by | Blocks |
|---|---|---|
| Contract exists | `d0-engine-reference.json` with a number per metric | D1 |
| Stations measured | `audit.py --stations` exits 0 | D2 |
| One ramp, sentence case | `audit.py --ramp` = 0 | D3 |
| Accent semantics | `audit.py --accent` = 0 | D4 |
| Glass is glass | readback alpha/blur/stroke + patterned-backdrop sample | D5 |
| Chrome removed, routes kept | inventory empty + route tests green | D6 |
| Sun is wanted | owner look on stills + WebM | D7 |
| Candidate integrity | exact-commit suite + guarded captures + CI | merge |

## Risks

- **The contract can be wrong if Engine itself violates the owner's rules** (for example uppercase micro-labels). Resolution: owner rules outrank Engine's habits; where they conflict, the station follows the rule and the Engine file is left untouched as the visual reference.
- **Type-ramp unification can change wrapping** and push panels into overflow. D2 pins panel `scrollWidth - clientWidth == 0` at 1440 and 1024 as a hard invariant.
- **`knowledge-light` may be a stale capture**, in which case D1's classification step must say so instead of restyling a theme that is already correct.
- **De-chroming can strand navigation.** D5's gate is the route test, not an opinion about bits.
- **The Sun may still be disliked after v2.** The plan then goes back to concept stills (flat banded disc vs volumetric), not to another blind shader round.

## Open Questions

1. Backdrop material: the owner's rulebook calls a starfield a failed material and prefers a real aurora scene, but this product *is* a solar system and the owner asked for the solar view. Default: keep the solar scene and treat that rule as overridden by the product brief — flagged here rather than silently decided.
2. Hero growth: inside the left column (default) or a full-width band above the panes (larger sun, moves every pane).
