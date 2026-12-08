# VetaOS design finalization — one fix phase, then verify, keyboard last

Supersedes nothing. Continues the accepted Sun-first plan (`2026-12-07_200429-vetaos-engine-quality-sun.md`): S1 pilot is built, S3 station parity is partially done, S4/S5 stay gated.

Evidence base: `design-review-full.md`, `design-critique.md`, `p7-report.md`, `run-ledger.md` under
`/Users/aayan/code/ee-artifacts/overnight-2layer-2026-12-05/z-qa/engine-quality-sun/20261208T010908Z/`.

Owner direction this phase implements: **everything looks like the Engine.** No separate light look. Light and dark keep the same Engine surface; only text and surface tokens differ for legibility. Reuse existing primitives, do not rebuild.

## D1. One fix batch (Engine parity)

Status on `af22ea2599cf0b3a8b688c6d73316e54d2ef6239`: D1a and D1b done, green. D1c–D1e open, blocked on rendered verification (vision lane quota until 00:54 EST; engineer and designer model lanes are also quota-blocked). D1f retracted — the separators already existed.

Engineer profile, one writer, single GPU owner, local only. Working branch `rr/engine-quality-sun` in `H/worktree`.

**D1a — Corner language parity.** Adopt the existing `components/chamfer.module.css` primitive (`chamfer` + `chSm`/`chMd`/`chXl`), same `--hv-edge-dim` rim as Engine, and delete the rounded declarations:

- `LifeStation.module.css`: roster, Ask, glance stat, schedule row, due card, agent tile, Veta hero, priority/course pills — 10 declarations.
- `FitnessStation.module.css`: `.fitnessCard`, `.fitnessWorkout` — 2.
- `SchoolStation.module.css`: `.schoolChip` (pill), `.schoolSearchInput`, `.schoolAddInput`, `.schoolTag` — 3.
- Keep every `border-radius: 50%` circle, keep `--apple-*` semantic colours, keep all content and geometry.

**D1b — Copy defect.** `Running agents` prints its count twice (`LifeTodayPane.tsx:309` + `lifeTodayHelpers.ts:49`). Keep the count once; keep the accessible label.

**D1c — Density balance.** Rebalance the Life two-column layout so the inspector column uses its height instead of leaving an empty block under it (`joined-qa/life-dark-1440.png`). Layout within the existing grid only; no new panels, no content changes.

**D1d — Glass over the Sun.** Measure the composited Activity and Stocks text pairs on the hero, then raise only those panels' backing alpha if a pair fails 4.5:1. No global token change.

**D1e — Sun banding.** Ordered dither at the fragment output of `createHeroSunMaterial` and a softer limb ramp; before/after crops at three zoom levels. Still the same material and uniforms — no new renderer, no treatment swap.

**D1f — Status bar.** Real separators and one secondary text token (`EngineChrome.tsx:312–323`). No new component.

Acceptance for D1: `npm run build`, `typecheck`, `lint`, `npm test` all exit 0; `git diff --check` clean; one commit; the diff touches only the files named above plus their tests when an assertion legitimately changes. Every D1 item that cannot be shown working is reverted, not kept “for later”.

## D2. Verify the exact commit

Guarded headed Chrome, ephemeral `127.0.0.1`, production handler, wrong-origin and API negatives before navigation, own-process cleanup, one GPU user. Rebuild the six station captures in both themes at 1440×900 DPR 2 and compare against `s3-baseline/`; repeat the contrast probe; confirm chamfer geometry on the changed surfaces; confirm the Sun still animates and the counters read once. Nothing here is a release verdict.

## D3. Keyboard and accessibility — last, as instructed

One keyed batch on the exact commit: Tab into Life's tablist then arrows to switch; Settings activation; focus before and after drawer close by pointer, keyboard and Escape; visible focus rings; forced-colors rendering; 1024×600 end-control reach. Any defect found becomes its own bounded repair, or is documented as a known limitation with the owner's call.

## D4. Owner walkthrough

Aayan looks at the rendered result and says whether it looks like the Engine. This is the only step that can declare the design final. No approval is inferred from anything above.

## D5. Publish

Only after D4: one PR from the exact candidate, exact-head CI, attestations, squash-merge to `main`, read back the merge SHA, close #24 last. Decide before the PR whether the three interaction-fixture edits in the branch (`p1-perf-cold.json`, `p2-life.json`, `p11-all.json`) ship as reviewed test fixes or are dropped.

## Gates that stay closed

No Engine restyling. No new palette, font, component or renderer. No global token churn. No dependency, config, profile, power or deployment change. No S4 Metal sample until the Mac is on AC with load under 4. No publication, merge or issue closure without D4 authority.
