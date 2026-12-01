# Launch prompt: VetaOS React rebuild (executor handoff)

Paste the block below into a new Hermes session on the Mac.

```text
Run the VetaOS React rebuild plan autonomously. This is the RUN trigger; Aayan has approved execution.

AUTHORITY
1. Plan (wins over everything, including this prompt):
   /Users/aayan/code/vetaos-engine-design/.hermes/plans/2026-11-29-vetaos-react-rebuild.md (v3).
   Read it fully before acting.
2. If the plan and anything else disagree, follow the plan and report the conflict. Never silently pick.
3. Owner decisions 1–12 at the top of the plan are settled. Do not re-ask them.

LOAD THESE SKILLS FIRST
session-autonomy, delegation-brief-craft, hermes-delegation-lane, agent-output-verification,
design-system-implementation, impeccable, figma-canvas-authoring (for Penpot use the same discipline),
obsidian-vault-ops, quota:quota-check.

GROUND TRUTH (verified 2026-12-01)
Repo
- GitHub: AayanShabbir/vetaos-engine-design (private).
- Clone: /Users/aayan/code/vetaos-engine-design, `main` only.
- Old branches live as archive/* tags.
- Never edit: server.py, js/earth.js, tests/test_bridge_host_static_security.py, tests/test_capture_security.py.
Vault
- /Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/
- References: Design Kit/References/ (10 frames from Aayan's reels).
- Phase specs: Phases/ (P0 scorecard, P1/P2/P3/P5/P9 change lists, PHASE-LEAD-BRIEF owner quotes).
Penpot
- Rig `thedon`, ~/penpot, port 9001, MCP enabled. Containers are stopped.
- You may start them: `cd ~/penpot && docker compose up -d`.
- Reach from the Mac: `ssh -N -L 9001:127.0.0.1:9001 thedon`.
Testing
- All tests run on the Mac, never the rig.
- Timed tests run headed Chrome only, via tests/interaction/mac/run.sh.
- Python tests: `env -u PYTHONPATH uv run -q --with pytest python -m pytest -q tests/`
Quota
- Codex weekly was 0% with 2 resets banked.
- Spending is "go all out": activate a banked Codex reset when needed, no asking.
- Dispatch one agent at a time.

WORK ORDER
Follow the plan's phases: G0 → R0 → R1 → R2 → R3 → R4 (6 PRs) → R5 (3 PRs) → R6 → K → D1–D7 → Z.
Each phase runs:
1. designer spec;
2. engineer PR on branch rr/<phase>;
3. CI green;
4. code verifier comment `VERIFY: PASS/FAIL`;
5. Eye check, Eye 1 (verifier) + Eye 2 (you, Root), comment `EYECHECK: PASS/FAIL`;
6. squash-merge.
Rules for the run:
- Max 2 repair loops per phase. A FAILED phase is a result: write it up, then continue with any phase that doesn't depend on it.
- Early during R-phases: write the Midjourney prompt list for School and every other image the designs need, to Design Kit/Midjourney/PROMPTS.md. Tell Aayan once. Keep working while he generates them.
- Use delegate_task(profile=designer|engineer|verifier) with 7-slot briefs. Each brief must be self-contained: children know nothing of this chat.
- Keep every child tool call under 3 minutes. Macs have no `timeout` command.

STOP ONLY FOR
(a) Aayan's design approvals: K kit images, each D mock set, each D final sheet.
(b) Midjourney images needed and not yet in Design Kit/Midjourney/in/. Work on other phases while waiting.
(c) A genuinely new decision.
(d) A blocker no lane can clear after probing CLI/REST/MCP.
Visual taste is Aayan's call, not part of "done".

TRAPS
- Vision downscales whole screenshots, so 1–2 px bugs vanish. Judge only from the 2x tiles + ruler.json.
- Exit 0 piped through tail hides failures. Save output and $? to a file.
- Headless Chrome on this Mac runs about 22 fps. Never use it for speed numbers.
- server.py 403s .webp and uPlot, which is why web/server/serve.mjs exists.
- The engineer and verifier lanes may resolve to the same model (Codex). Eye 2 must be you, on Anthropic. Record the provider from each child's log.
- Children claiming "done" is not evidence. Re-run CI and look at the tiles yourself.

REPORTING
After each phase, append one line to
/Users/aayan/Documents/VetaVault/VetaOS/VetaOS Design/29-React-Rebuild-Log.md
with: phase, PR URL, merge SHA, VERIFY result, EYECHECK result, provider lanes, open minors.
Keep todo_list and the Phase Board current.
Final report states separately: VERIFIED / FAILED / UNVERIFIED / BLOCKED / WAITING-ON-AAYAN.

PICKUP
Read the plan, run `hermes quota status`, then start G0 remaining step 1:
open one GitHub issue per phase with its pass criteria.
```

## Autonomy phase table (session-autonomy contract)

| Phase ID | Owner Profile | Exact Deliverables | Red Check | Verification Command | Repair Cap | Escalation Cap |
|---|---|---|---|---|---|---|
| G0 | designer → engineer | issues per phase; `rr/g0-prune` PR; README | archive tag missing / pytest red | `git rev-parse archive/*`; pytest | 2 | 2 |
| R0 | designer | `web/INVENTORY.md` | any old testid/id missing | grep-diff script = 0 missing | 2 | 2 |
| R1 | engineer | `web/` scaffold, CI, render/parity/eyecheck, branch protection | `!important` throwaway passes lint | `gh pr checks`; eyecheck self-test on old app | 2 | 2 |
| R2 | engineer | tokens, 9 components, `/gallery` | gallery parity > 2% | `parity.ts`; EYECHECK | 2 | 2 |
| R3 | engineer | shell | route parity > 2% | `parity.ts` ×7 routes; EYECHECK | 2 | 2 |
| R4×6 | engineer | one station each | parity / ruler near-miss | `parity.ts`; EYECHECK | 2 | 2 |
| R5×3 | engineer | Engine parts + `EarthStage` | Earth doesn't resume | `parity.ts`; EYECHECK; resume check | 2 | 2 |
| R6 | engineer | `serve.mjs`, `start.sh`, old code deleted, `archive/pre-react` | serve test red / dead file | serve test; dead-file script; CI | 2 | 2 |
| K | designer → engineer | Penpot kit + vault `Design Kit/` + `Rules.md` | missing part / bad link / token drift | kit verifier checklist; EYECHECK | 2 | 2 |
| D1–D7 | designer → engineer | spec + Penpot mocks + build per station | rubric look line < 4 | spec checklist; EYECHECK vs mock | 2 | 2 |
| Z | engineer → verifier | journeys on Mac, rubric | fps/frame budget missed | `tests/interaction/mac/run.sh` | 2 | 2 |
