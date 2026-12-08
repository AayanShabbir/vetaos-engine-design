# Unified Engine Surface — Implementation Plan

> **For agentic workers:** Execute phases in order with TDD. Steps use checkbox (`- [ ]`) syntax. Each phase ends in a saved red output and a saved green output for the same check, on unchanged test code.

**Goal:** One continuous Engine surface — every station shares the same background, Life's hero Sun is replaced by a stylized, visibly animated Sun, and the remaining parity defects close — then keyboard, walkthrough, publish.

**Architecture:** The solar stage already renders one shared three.js scene and moves the camera per station (`resolveSolarFocus`: life→sun, school→mars, money→jupiter, fitness→venus, knowledge→saturn, settings→mercury). That per-station camera is why nothing feels like one room. Phase U1 pins one composition for every station domain and proves it by pixel-diffing the sky across stations. Phase U2/U3 take the Sun out of the backdrop camera and render it as a hero-local object on its own small canvas that reuses `createHeroSunMaterial`, so the backdrop can stay fixed while the Sun becomes the animated subject. Phase U4 closes the parity leftovers, U5 is keyboard last, U6 verifies one exact commit, U7 is the owner gate and publication.

**Tech Stack:** React 19 + TypeScript, CSS Modules, three.js (WebGL2), Vitest + Testing Library, Vite, guarded Playwright-core Chrome harness on local ephemeral `127.0.0.1`.

**Spec:**
- `/Users/aayan/code/ee-artifacts/overnight-2layer-2026-12-05/z-qa/engine-quality-sun/20261208T010908Z/design-review-full.md`
- `/Users/aayan/code/ee-artifacts/overnight-2layer-2026-12-05/z-qa/engine-quality-sun/20261208T010908Z/design-critique.md`
- Owner direction this plan implements: "everything needs to have the same background", "I don't like the sun", "it should be more animated".

## Global Constraints

- Reuse the existing renderer contract and React/TSX/CSS Modules. No framework, dependency, token-system, config, profile or power change.
- Engine Map keeps its own composition (`orbital`→earth, `overview`→solar, else optics-gated). Do not restyle or rebuild it.
- Never touch `server.py`, `js/earth.js`, `web/public/js/earth.js`, `web/public/assets/earth/*`, `tokens.json`, `.github/workflows/ci.yml`, `web/package.json`, `tests/test_bridge_host_static_security.py`, `tests/test_capture_security.py`.
- `border-radius: 50%` circles and `--apple-*` semantic colours stay. Geometry is chamfer-only.
- One writer per phase. Single GPU owner: never two Chrome captures or two WebGL contexts in flight.
- Captures run through `d1-capture/capture.cjs` semantics: production `createVetaServer`, ephemeral `127.0.0.1`, `/api` denied before upstream, wrong-origin negative before app navigation, route allowlist of the exact origin, SW/WS/SSE blocked, own profile, own cleanup, ports closed in `finally`.
- Reduced motion must freeze the Sun to a good still frame — animation is never required for comprehension.
- Budget discipline: this owner has spent two repair loops on earlier phases. Each phase gets **2 repairs max**, then a FAILED write-up.

## Review Focus

- **A station switch that still moves the camera.** If any path resolves a per-station focus (deep link, restored tab, Engine→station return), the background jumps and the whole phase is void.
- **Two WebGL contexts fighting for the GPU**, or a hero canvas that keeps rendering while Life is hidden. Expect frame drops on the M2 if both run unthrottled.
- **The Sun rendered twice** — leftover backdrop Sun behind the hero canvas, ghosting the edges.
- **Reduced motion showing a dead orange disc**, because the still frame was never tuned for the new stylization.
- **Chamfer plus clip-path on a transformed element**, which clips the focus ring away from the keyboard user.

---

## U1. One background for every station

**Files:**
- Modify: `web/src/shell/backdropArbiter.ts`
- Modify: `web/src/shell/SolarStage.tsx` (focus prop wiring only)
- Test: `web/src/shell/__tests__/backdropArbiter.test.ts` (exists; extend), `web/src/shell/__tests__/solarStage.test.tsx`, `web/src/stations/engine/__tests__/EngineOverview.test.tsx`

**Interfaces:**
- Produces: `resolveSolarFocus(domain: StationId): SolarFocusTarget` returns `'overview'` for every station domain and `'sun'` for `'engine'`; `STATION_TO_SOLAR_FOCUS` is replaced by a single constant `STATION_BACKDROP_FOCUS: SolarFocusTarget = 'overview'`.
- Consumes: existing `SolarFocusTarget` union; no new types.

- [ ] **Step 1: Write the failing test** — all six station domains resolve to the same focus, and Engine still resolves as today.

```ts
it('gives every station the same backdrop composition', () => {
  const stations = ['life','school','money','fitness','knowledge','settings'] as const;
  const focuses = stations.map((d) => resolveSolarFocus(d));
  expect(new Set(focuses).size).toBe(1);
  expect(focuses[0]).toBe('overview');
});
```

- [ ] **Step 2: Run it on unchanged code and save the red output**

Run: `npx vitest run src/shell/__tests__/backdropArbiter.test.ts -t 'same backdrop composition'`
Expected: FAIL — set size 6, first focus `'sun'`. Save stdout to `d1-parity/u1-red.txt`.

- [ ] **Step 3: Implement** — replace the per-station map with `STATION_BACKDROP_FOCUS = 'overview'` and return it from `resolveSolarFocus`; update the three tests that assert per-station `data-focus` values to expect `'overview'` and keep Engine's assertions unchanged.

- [ ] **Step 4: Run the same test unchanged**

Run: `npx vitest run src/shell/__tests__/backdropArbiter.test.ts src/shell/__tests__/solarStage.test.tsx src/stations/engine/__tests__/EngineOverview.test.tsx`
Expected: PASS. Save to `d1-parity/u1-green.txt`.

- [ ] **Step 5: Pixel proof** [CREATE] `d1-capture/sky-diff.py` — capture all six stations dark at 1440×900 on the built commit; mask the UI chrome bands and assert the sky region differs by 0 pixels between stations.

Run: `node d1-capture/capture.cjs` then `python3 d1-capture/sky-diff.py`
Expected: max differing pixels in the sky band = 0 across all six (tolerance: 0; composition is identical, only the layout above it changes).

- [ ] **Step 6: Commit** — `One backdrop composition for every station`

## U2. Hero Sun becomes a local object, not the backdrop camera

**Files:**
- [CREATE] `web/src/stations/life/LifeSunHero.tsx`, `web/src/stations/life/LifeSunHero.module.css`
- [CREATE] `web/src/stations/life/__tests__/LifeSunHero.test.tsx`
- Modify: `web/src/stations/life/LifeTodayPane.tsx:109` (`.lifeHero` container hosts the canvas)
- Modify: `web/src/shell/solar/solarShaders.ts` (export the hero material factory for reuse; no behaviour change)
- Modify: `web/src/shell/solar/solarScene.ts` (drop the `focus === 'sun'` camera composition when Life is active — Life now uses `overview` like every other station)

**Interfaces:**
- Consumes: `createHeroSunMaterial(three, sunTex)` from `solarShaders.ts`; `SUN_TEXTURE_URL` from `solarConfig.ts`.
- Produces: `<LifeSunHero active={boolean} reducedMotion={boolean} />` — owns one WebGL context, renders only while `active`, DPR capped at 2, fixed 30 fps cap, disposes on unmount.

- [ ] **Step 1: Write the failing test** — the hero renders a canvas with the station's accessible name, mounts nothing when inactive, and disposes its context on unmount (jsdom, no GL: assert lifecycle only, and skip pixel work in unit tests).

```tsx
it('renders only while active', () => {
  const { rerender, container } = render(<LifeSunHero active={false} reducedMotion={false} />);
  expect(container.querySelector('canvas')).toBeNull();
  rerender(<LifeSunHero active reducedMotion={false} />);
  expect(container.querySelector('canvas')).not.toBeNull();
});
```

- [ ] **Step 2: Red** — run it, save FAIL output to `d1-parity/u2-red.txt`.

- [ ] **Step 3: Implement** `LifeSunHero` — orthographic camera, sphere with the shared sun texture and `createHeroSunMaterial`, tone-mapped, `ResizeObserver`, rAF cap, `prefers-reduced-motion` honored via the `reducedMotion` prop, full teardown (`renderer.dispose()`, `geometry.dispose()`, `cancelAnimationFrame`).

- [ ] **Step 4: Green** — same test unchanged, save to `d1-parity/u2-green.txt`.

- [ ] **Step 5: Anti-ghost proof** — capture Life dark; assert the region outside the hero rectangle matches the School capture's sky (the shared background) and that no second sun disc exists behind the hero (count contiguous warm-luminance blobs above threshold in the sky band = 1).

- [ ] **Step 6: Commit** — `Render the Life Sun in its own hero canvas`

## U3. Sun: stylized, visibly animated

**Files:**
- Modify: `web/src/shell/solar/solarShaders.ts` (`createHeroSunMaterial` only)
- Modify: `web/src/stations/life/LifeSunHero.tsx` (time base and speed)

**Interfaces:**
- Produces: uniforms `uTime` (seconds), `uEnergy` (0.8 subtle / 1.0 normal), unchanged public signature so the backdrop can still use the material.

- [ ] **Step 1: Red — motion measured, not guessed** [CREATE] `d1-capture/motion.cjs` Two frames 1200 ms apart on the built app; assert the hero rectangle differs by ≥ 1.5 % of pixels (mean channel delta ≥ 3) and that the reduced-motion pair differs by 0.

Run: `node d1-capture/motion.cjs`
Expected now: FAIL — surface drift at `uTime * 0.055` changes < 0.3 % of pixels in 1.2 s.

- [ ] **Step 2: Implement the stylization** — cut granulation to two octaves at larger scale (42/96 → 26/64), add a domain-warped flow band so motion reads as bulk convection rather than noise shimmer, animate the chromospheric rim (limb licks) with a 3-lobe sine bank at 0.6–1.4 Hz, and drive the corona shell from the same clock at 4× the old rate. Keep the 5800 K core → gold → crimson rim ramp; keep limb darkening.

- [ ] **Step 3: Green** — rerun `motion.cjs`; hero delta ≥ 1.5 %, reduced-motion delta 0. Save to `d1-parity/u3-green.txt` with the two numbers.

- [ ] **Step 4: Owner look** — capture 3 stills (t, t+0.6 s, t+1.2 s) plus a 3-second WebM for the same commit; deliver as MEDIA. This is the phase's real gate: he said he does not like the Sun, so his eyes decide.

- [ ] **Step 5: Commit** — `Stylize and animate the hero Sun`

## U4. Parity leftovers

**Files:**
- Modify: `web/src/stations/life/LifeStation.module.css` (inspector density only)
- Modify: `web/src/stations/life/LifeTodayPane.tsx` (panel ordering only if density needs it)
- Modify: `web/src/components/GlassSurface.tsx` + `.module.css` only if the alpha must be raised at the surface; otherwise the Life panel selector in `LifeStation.module.css`

- [ ] **Step 1: Measure glass pairs** — sample the composited text/background pairs for Activity and Stocks over the brightest hero pixels; write the numbers to `d1-parity/u4-contrast-before.json`.
- [ ] **Step 2: Red** — assert both pairs ≥ 4.5:1 in a harness check; expected FAIL with the measured values.
- [ ] **Step 3: Raise only those two panels' backing alpha** (no global token change). Re-measure; green.
- [ ] **Step 4: Density** — the inspector column must fill its height at 1440×900 and 1024×600 without an empty block below the last card; verify by measuring the bottom gap ≤ 24 px in both sizes.
- [ ] **Step 5: Commit** — `Close the Life density and glass contrast defects`

## U5. Keyboard and focus (last, as instructed)

- [ ] Life tab strip: arrows move selection, Home/End jump, activation on Enter/Space; focus ring visible on every chamfered control.
- [ ] Drawer close returns focus to its opener.
- [ ] `forced-colors: active` keeps every control distinguishable.
- [ ] Compact 1024×600: the end control stays reachable without horizontal scroll.
- [ ] Red first: a scripted harness run that records the current failures to `d1-parity/u5-red.txt`, then green after the fixes.

## U6. Exact-commit verification

- [ ] One commit hash pinned; `typecheck`, `lint`, `build`, full `vitest`, `git diff --check` all exit 0 with saved logs.
- [ ] Guarded capture of all six stations, both themes, at 1440×900 and 1024×600; guard/cleanup PASS; ports closed; no owned processes left.
- [ ] Row-for-row comparison against `s3-baseline/` and `d1-capture/` for the sky band, hero rectangle, and corner geometry.

## U7. Owner gate and publication

- [ ] Owner walkthrough of the exact candidate (his eyes, his machine).
- [ ] PR opened against `main` with the evidence bundle; CI green; squash-merge only after his approval.
- [ ] Issue #24 closed only when its own requirements and approval gates are met — not by this plan's completion.

---

## Phase Table

| Phase ID | Owner Profile | Exact Deliverables | Red Check | Verification Command | Repair Cap | Escalation Cap |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `U1` | `engineer` | `backdropArbiter.ts` single focus; updated tests; sky-diff 0 | `vitest -t 'same backdrop composition'` fails on current code | `node d1-capture/capture.cjs && python3 d1-capture/sky-diff.py` | 2 | 1 |
| `U2` | `engineer` | `LifeSunHero.tsx` + test; backdrop no longer composes a sun focus for Life | lifecycle test fails before the component exists | `vitest run src/stations/life/__tests__/LifeSunHero.test.tsx` | 2 | 1 |
| `U3` | `engineer` (design review by Root) | stylized shader; motion numbers; 3 stills + WebM | `node d1-capture/motion.cjs` reports < 0.3 % changed | `node d1-capture/motion.cjs` ≥ 1.5 % and reduced-motion 0 | 2 | 2 |
| `U4` | `engineer` | measured contrast pairs ≥ 4.5:1; density gaps ≤ 24 px | harness contrast check fails with current alphas | same harness check + density measurement | 2 | 1 |
| `U5` | `engineer` + `verifier` | keyboard/focus/forced-colors scripted results | recorded failures | scripted harness exits 0 | 2 | 1 |
| `U6` | Root + `verifier` | exact-commit evidence bundle | n/a (gate phase) | full check suite + guarded captures | 1 | 1 |
| `U7` | Root (owner-gated) | PR, CI, merge | n/a | CI green on the exact head | 1 | 1 |

**Profile reality at time of writing:** the `engineer` lane (gemini via proxy) is exhausted for ~114 h and the Codex-based `verifier`/`designer` lanes resume ~00:54 EST. Root implements `U1`–`U4` locally with the same briefs and evidence, and dispatches `verifier` for `U5`–`U6` once its lane is live. No plan step may be marked passed on a dead lane's silence.

**Skills in use:** `plan` + `writing-plans` (this document and its gate), `impeccable` and `frontend-design-skill` (Sun treatment and backdrop continuity critique), `app-experience-design` (station-to-station continuity), `design-system-implementation` (component and CSS-module edits), `superpowers:test-driven-development` (red-green form), `superpowers:verification-before-completion` (gate discipline). `pencil-design` and `design-canvas-automation` are unavailable on this machine (Pencil app not running, MCP transport down) and are not used rather than substituted.

**Tools in use:** guarded Chrome harness (`d1-capture/capture.cjs`), new `motion.cjs` and `sky-diff.py`, Python pixel math for composited contrast, `vision_analyze` once its quota resets (~00:54 EST), `delegate_task` for verifier phases after that, `git`, `npm`.

## Verification Gates

| Gate | Proven by | Blocks |
|---|---|---|
| One background | sky-diff = 0 across six stations, both themes | U2 |
| Sun is local | anti-ghost blob count = 1; hero canvas lifecycle test | U3 |
| Sun is animated | 1.2 s pixel delta ≥ 1.5 %; reduced-motion delta = 0 | U4 |
| Legibility | composited contrast ≥ 4.5:1 on the two measured panels | U5 |
| Accessibility | keyboard script exits 0 | U6 |
| Candidate integrity | exact-commit suite + guarded capture receipts | U7 |
| Publication | owner walkthrough, CI green, PR approval | merge, #24 |

## Risks

- **Sky-diff tolerance is unforgiving.** Any residual camera easing after a station switch will fail it; the fix is to settle the camera before the capture, not to widen the tolerance.
- **Two WebGL contexts on an M2** can halve the frame rate. Mitigation: hero canvas paused unless Life is active, DPR ≤ 2, 30 fps cap; measure FPS in U6 and record it.
- **A stylized Sun can read as cheap.** The first attempt trades realism for legibility; U3's owner look is a real gate and a second failure means going back to the concept stills before touching the shader again.
- **The Sun is the owner's stated dislike.** Changing only its animation speed would not answer "I don't like the sun"; the plan changes treatment (fewer, larger cells; bulk motion; limb licks) precisely because speed alone is not the ask.

## Open Questions

1. Should the shared station backdrop show the system small and far (`overview`) or a near-empty starfield with no planets? Default in this plan: `overview`, because it is the composition Engine already uses and it keeps the app feeling inhabited.
2. Should the hero Sun keep a thin corona beyond its rectangle? Default: no — the hero is a bounded object, and bleeding light would break the "same background" rule.
