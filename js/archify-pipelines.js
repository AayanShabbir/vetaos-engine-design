/**
 * VetaOS Engine — Full Archify-Style Interactive Pipelines Deck
 * Features:
 *   - 5 Root Plan tabs + inline "+ New root" simulated draft creator
 *   - View switch: "Autonomy models" | "Task composer" | "Run history"
 *   - Interactive SVG Archify Workflow DAG (orthogonal/curved corridors, phase boundaries,
 *     paired V-1..V-6 verifier gates, animated signal packets, Live/Still, pan/zoom/fit,
 *     causal-chain focus, and slide-down Node Evidence Inspector synced with Decisions)
 *   - Pinned "DESIGN A TASK" composer with live recalculated simulated estimates
 *   - 4-Card visual Analytics strip (Throughput curve, Pass rate bars, Spend donut, better-interface gate)
 * All data and telemetry are explicitly SIMULATED.
 */

import { ROOT_PLANS, ANALYTICS, PIPELINE_RUN_HISTORY, HARNESSES } from './data.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function statusCueSvg(status) {
  if (status === 'working' || status === 'passed' || status === 'active') {
    return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="currentColor"/></svg>';
  }
  if (status === 'idle' || status === 'waiting' || status === 'queued' || status === 'standby') {
    return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  }
  return '<svg class="status-cue" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.4" fill="none" stroke="currentColor" stroke-width="1.4"/><line x1="2.2" y1="7.8" x2="7.8" y2="2.2" stroke="currentColor" stroke-width="1.4"/></svg>';
}

function toneForStatus(status) {
  if (status === 'passed' || status === 'working') return 'go';
  if (status === 'active') return 'signal';
  if (status === 'blocked') return 'alert';
  if (status === 'waiting' || status === 'idle' || status === 'queued' || status === 'standby') return 'hold';
  if (status === 'offline') return 'down';
  return 'signal';
}

function parseComposerPhases(plan) {
  return (plan.dag?.phases || []).map((ph, idx) => ({
    id: ph.id || `ph-${idx + 1}`,
    name: ph.title || `Phase ${idx + 1}`,
    workers: Math.max(1, ph.workers?.length || 1),
    verifiers: Math.max(1, ph.workers?.length || 1),
  }));
}

function buildSimulatedPlanFromDraft(title) {
  const cleanTitle = title.trim() || 'Custom simulated root';
  const slug = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 18) || 'draft';
  const pid = `plan-${slug}-${Date.now().toString().slice(-4)}`;
  return {
    id: pid,
    name: cleanTitle,
    summary: '3 phases · 3 workers · V-1..V-3',
    statusLabel: 'Draft (sim)',
    statusTone: 'idle',
    rootHarness: 'claude',
    progressPct: 0,
    composer: {
      taskTitle: cleanTitle,
      goal: 'Simulated draft plan — define phases, workers, and paired verifier gates before dispatch.',
      phasesText: 'Phase 1 Scope · Phase 2 Build · Phase 3 Verify',
      acceptanceCriteria: [
        'All phases paired with V-1..V-3 gates',
        'Simulated budget cap respected',
      ],
      budget: '$10',
      estCost: '~$4.20',
      timeBox: '2h',
      retries: '2 / tier',
    },
    dag: {
      rootNode: {
        id: `${pid}-root`,
        type: 'root',
        title: cleanTitle,
        role: 'ROOT · PLAN OWNER',
        harnessId: 'claude',
        harnessName: 'Claude',
        status: 'idle',
        metric: '0% · draft',
        evidence: 'Simulated draft root plan staged for composer preview',
      },
      phases: [
        {
          id: `${pid}-p1`,
          code: 'PHASE 1 · SCOPE',
          title: 'Scope & Contract',
          subtitle: '1 worker · paired V-1',
          architect: {
            id: `${pid}-p1-arch`,
            type: 'architect',
            title: 'Scope Architect',
            role: 'ARCHITECT',
            harnessId: 'gemini',
            harnessName: 'Gemini',
            status: 'idle',
            metric: 'Draft',
            evidence: 'Phase 1 boundary ready for dispatch',
          },
          workers: [
            {
              id: `${pid}-w1`,
              type: 'worker',
              role: 'RESEARCHER',
              title: 'Spec discovery',
              harnessId: 'perplexity',
              harnessName: 'Perplexity',
              status: 'idle',
              metric: 'Queued',
              evidence: 'Awaiting simulated dispatch',
              verifier: {
                id: `${pid}-v1`,
                gateCode: 'V-1',
                title: 'Scope gate',
                status: 'queued',
                summary: 'Queued · V-1',
                evidence: 'Checks acceptance criteria completeness',
              },
            },
          ],
        },
        {
          id: `${pid}-p2`,
          code: 'PHASE 2 · BUILD',
          title: 'Implementation',
          subtitle: '1 worker · paired V-2',
          architect: {
            id: `${pid}-p2-arch`,
            type: 'architect',
            title: 'Build Architect',
            role: 'ARCHITECT',
            harnessId: 'codex',
            harnessName: 'Codex',
            status: 'idle',
            metric: 'Draft',
            evidence: 'Phase 2 boundary isolated under 2-layer contract',
          },
          workers: [
            {
              id: `${pid}-w2`,
              type: 'worker',
              role: 'ENGINEER',
              title: 'Core implementation',
              harnessId: 'codex',
              harnessName: 'Codex',
              status: 'idle',
              metric: 'Queued',
              evidence: 'Awaiting Phase 1 receipt',
              verifier: {
                id: `${pid}-v2`,
                gateCode: 'V-2',
                title: 'Build gate',
                status: 'queued',
                summary: 'Queued · V-2',
                evidence: 'Requires green unit + integration check',
              },
            },
          ],
        },
        {
          id: `${pid}-p3`,
          code: 'PHASE 3 · VERIFY',
          title: 'Final Verification',
          subtitle: '1 worker · paired V-3',
          architect: {
            id: `${pid}-p3-arch`,
            type: 'architect',
            title: 'Verify Architect',
            role: 'ARCHITECT',
            harnessId: 'grokbot',
            harnessName: 'GrokBot',
            status: 'idle',
            metric: 'Draft',
            evidence: 'Final merge gate staged',
          },
          workers: [
            {
              id: `${pid}-w3`,
              type: 'worker',
              role: 'DESIGNER',
              title: 'Visual & A11y pass',
              harnessId: 'xai',
              harnessName: 'xAI',
              status: 'idle',
              metric: 'Queued',
              evidence: 'Awaiting Phase 2 artifact',
              verifier: {
                id: `${pid}-v3`,
                gateCode: 'V-3',
                title: 'Release gate',
                status: 'queued',
                summary: 'Queued · V-3',
                evidence: 'Final Root acceptance gate',
              },
            },
          ],
        },
      ],
      edges: [
        { id: `${pid}-e1`, from: `${pid}-root`, to: `${pid}-p1-arch`, kind: 'delegate', label: 'P1 scope' },
        { id: `${pid}-e2`, from: `${pid}-root`, to: `${pid}-p2-arch`, kind: 'delegate', label: 'P2 build' },
        { id: `${pid}-e3`, from: `${pid}-root`, to: `${pid}-p3-arch`, kind: 'delegate', label: 'P3 verify' },
        { id: `${pid}-e4`, from: `${pid}-p1-arch`, to: `${pid}-w1`, kind: 'delegate', label: 'discover' },
        { id: `${pid}-e5`, from: `${pid}-w1`, to: `${pid}-v1`, kind: 'gate', label: 'V-1 gate' },
        { id: `${pid}-e6`, from: `${pid}-p2-arch`, to: `${pid}-w2`, kind: 'delegate', label: 'build' },
        { id: `${pid}-e7`, from: `${pid}-w2`, to: `${pid}-v2`, kind: 'gate', label: 'V-2 gate' },
        { id: `${pid}-e8`, from: `${pid}-p3-arch`, to: `${pid}-w3`, kind: 'delegate', label: 'audit' },
        { id: `${pid}-e9`, from: `${pid}-w3`, to: `${pid}-v3`, kind: 'gate', label: 'V-3 gate' },
      ],
    },
  };
}

export function initArchifyPipelines({
  state,
  onSelectHarness,
  onSelectPlan,
  onApproveDecision,
  onReopenDecision,
  onSwitchView,
  onFocusCore,
  onToast,
}) {
  const rootTabsEl = document.getElementById('pipeline-root-tabs');
  const workspaceEl = document.querySelector('.pipeline-workspace');
  const dagPanelEl = document.getElementById('archify-dag');
  const designerEl = document.getElementById('task-designer');
  const analyticsEl = document.getElementById('pipeline-analytics');
  const modeSwitchEl = document.getElementById('pipeline-mode-switch');

  const plans = JSON.parse(JSON.stringify(ROOT_PLANS));
  const composerDrafts = new Map();

  const dagUi = {
    mode: 'autonomy', // 'autonomy' | 'composer' | 'history'
    zoom: 1,
    panX: 0,
    panY: 0,
    liveMotion: !state.reducedMotion,
    selectedNodeId: null,
    highlightedHarnessId: null,
    newRootOpen: false,
    newRootDraftName: '',
    historyFilter: 'all',
    isPanning: false,
    panStartX: 0,
    panStartY: 0,
    panOriginX: 0,
    panOriginY: 0,
    didDrag: false,
  };

  function getActivePlan() {
    return plans.find((p) => p.id === state.activePlanId) || plans[0];
  }

  function getComposerDraft(plan) {
    if (!composerDrafts.has(plan.id)) {
      composerDrafts.set(plan.id, {
        taskTitle: plan.composer.taskTitle,
        goal: plan.composer.goal,
        phases: parseComposerPhases(plan),
        criteria: (plan.composer.acceptanceCriteria || []).map((text) => ({ text, done: false })),
        budget: plan.composer.budget || '$12',
        timeBox: plan.composer.timeBox || '3h',
        retries: plan.composer.retries || '2 / tier',
        previewUpdatedAt: null,
      });
    }
    return composerDrafts.get(plan.id);
  }

  /**
   * Resolves live node & gate states from state.decisions so approving V-3 or V-2
   * anywhere immediately updates the Archify DAG and Inspector.
   */
  function resolveLiveDag(plan) {
    const decRelease = state.decisions.find((d) => d.id === 'dec-release-gate');
    const decSync = state.decisions.find((d) => d.id === 'dec-sync-evidence');
    const decWrite = state.decisions.find((d) => d.id === 'dec-opencode-write');

    const v3Cleared = Boolean(decRelease?.resolved || decSync?.resolved);
    const v2Cleared = Boolean(decWrite?.resolved);
    const isRelease09 = plan.id === 'plan-release-09';

    const cloned = JSON.parse(JSON.stringify(plan.dag));
    const nodeMap = new Map();

    const registerNode = (node) => {
      const linkedDec = state.decisions.find((d) => d.linkedDagNodeId === node.id);
      if (linkedDec) node.linkedDecisionId = linkedDec.id;
      nodeMap.set(node.id, node);
    };

    if (isRelease09) {
      if (v3Cleared) {
        cloned.rootNode.metric = '64% · V-3 cleared';
        cloned.rootNode.evidence = 'Simulated V-3 approval applied — Phase 3 release gate ready';
      }
    }
    registerNode(cloned.rootNode);

    cloned.phases.forEach((ph) => {
      registerNode(ph.architect);
      ph.workers.forEach((w) => {
        if (isRelease09 && w.id === 'r09-w2') {
          if (v2Cleared) {
            w.status = 'working';
            w.metric = '312+ / 94− · /dist ok';
          } else {
            w.collision = true;
          }
        }
        if (isRelease09 && w.id === 'r09-w3' && v3Cleared) {
          w.status = 'working';
          w.metric = '244+ / 84− · verified';
        }
        registerNode(w);

        if (w.verifier) {
          const vNode = {
            ...w.verifier,
            type: 'verifier',
            harnessId: w.harnessId,
            harnessName: w.harnessName,
            role: `VERIFIER · ${w.verifier.gateCode}`,
            metric: w.verifier.summary,
          };
          if (isRelease09 && vNode.id === 'r09-v3') {
            vNode.linkedDecisionId = decRelease ? 'dec-release-gate' : 'dec-sync-evidence';
            if (v3Cleared) {
              vNode.status = 'passed';
              vNode.summary = 'Passed · V-3 cleared';
              vNode.metric = 'Passed · V-3 cleared';
              vNode.evidence = 'Simulated approval recorded — 2-layer lock released for Phase 3';
            }
          }
          if (isRelease09 && vNode.id === 'r09-v2') {
            vNode.linkedDecisionId = 'dec-opencode-write';
            if (v2Cleared) {
              vNode.status = 'passed';
              vNode.summary = 'Passed · /dist granted';
              vNode.metric = 'Passed · /dist granted';
              vNode.evidence = 'Write grant applied (simulated); bundle target unlocked';
            }
          }
          w.verifier = vNode;
          registerNode(vNode);
        }
      });
    });

    if (isRelease09 && v3Cleared) {
      const v4 = nodeMap.get('r09-v4');
      if (v4) {
        v4.status = 'active';
        v4.summary = 'Active · V-3 cleared';
        v4.metric = 'Active · V-3 cleared';
      }
      cloned.edges.forEach((e) => {
        if (e.id === 'e-r09-9') {
          e.kind = 'gate';
          e.label = 'V-3 pass';
        }
        if (e.id === 'e-r09-10') {
          e.kind = 'artifact';
          e.label = 'P3 ready';
        }
      });
    }

    return { dag: cloned, nodeMap, v3Cleared, v2Cleared };
  }

  /**
   * Computes crisp, non-overlapping SVG layout geometry for the Archify DAG.
   * Generous phase gutters (+40px), wide Worker->Verifier corridors (>=96px),
   * +68px wider Verifier Gate cards (178px), and clean top boundary docking.
   */
  function computeDagLayout(dag) {
    const phases = dag.phases || [];
    const colCount = Math.max(1, phases.length);
    const marginX = 32;
    const colGap = 64;
    const canvasW = 1640;
    const phaseW = Math.floor((canvasW - marginX * 2 - colGap * (colCount - 1)) / colCount);

    const maxWorkers = Math.max(...phases.map((p) => p.workers?.length || 1), 1);
    const rowPitch = 102;
    const phaseTopY = 164;
    const workerStartY = phaseTopY + 154;
    const phaseHeight = Math.max(264, workerStartY - phaseTopY + maxWorkers * rowPitch + 14);
    const canvasH = phaseTopY + phaseHeight + 48;

    const boxes = new Map();
    const phaseBoxes = [];

    // Root node centered at top
    const rootW = 320;
    const rootH = 74;
    const rootX = (canvasW - rootW) / 2;
    const rootY = 20;
    boxes.set(dag.rootNode.id, {
      node: dag.rootNode,
      x: rootX,
      y: rootY,
      w: rootW,
      h: rootH,
      cx: rootX + rootW / 2,
      cy: rootY + rootH / 2,
      phaseIdx: -1,
    });

    phases.forEach((ph, idx) => {
      const px = marginX + idx * (phaseW + colGap);
      const py = phaseTopY;
      phaseBoxes.push({
        phase: ph,
        idx,
        x: px,
        y: py,
        w: phaseW,
        h: phaseHeight,
        cx: px + phaseW / 2,
      });

      // Architect inside top of phase boundary
      const archX = px + 16;
      const archY = py + 54;
      const archW = phaseW - 32;
      const archH = 66;
      boxes.set(ph.architect.id, {
        node: ph.architect,
        x: archX,
        y: archY,
        w: archW,
        h: archH,
        cx: archX + archW / 2,
        cy: archY + archH / 2,
        phaseIdx: idx,
      });

      // Workers + Paired Verifier Gates (>=82px corridor, >=176px verifier width, wide enough for RESEARCHER + Perplexity)
      const workerX = px + 22;
      const workerW = 186;
      const gateGap = 82;
      const gateX = workerX + workerW + gateGap;
      const gateW = Math.max(176, px + phaseW - 14 - gateX);

      (ph.workers || []).forEach((w, wIdx) => {
        const wy = workerStartY + wIdx * rowPitch;
        const wh = 76;
        boxes.set(w.id, {
          node: w,
          x: workerX,
          y: wy,
          w: workerW,
          h: wh,
          cx: workerX + workerW / 2,
          cy: wy + wh / 2,
          phaseIdx: idx,
          busX: px + 16,
        });

        if (w.verifier) {
          boxes.set(w.verifier.id, {
            node: w.verifier,
            x: gateX,
            y: wy,
            w: gateW,
            h: wh,
            cx: gateX + gateW / 2,
            cy: wy + wh / 2,
            phaseIdx: idx,
          });
        }
      });
    });

    // Compute clean orthogonal/corridor paths for all edges
    const routedEdges = (dag.edges || [])
      .map((edge) => {
        const fromBox = boxes.get(edge.from);
        const toBox = boxes.get(edge.to);
        if (!fromBox || !toBox) return null;

        let path = '';
        let labelX = 0;
        let labelY = 0;

        if (fromBox.node.type === 'root' && toBox.node.type === 'architect') {
          // Dock cleanly at the top edge of the Phase Boundary container (never slicing through phase titles)
          const pb = phaseBoxes[toBox.phaseIdx];
          const sx = fromBox.cx;
          const sy = fromBox.y + fromBox.h;
          const busY = sy + 26;
          const tx = pb ? pb.cx : toBox.cx;
          const ty = pb ? pb.y : toBox.y;
          if (Math.abs(tx - sx) < 4) {
            path = `M ${sx} ${sy} L ${tx} ${ty}`;
            labelX = tx;
            labelY = sy + 32;
          } else {
            const dir = tx > sx ? 1 : -1;
            const r = 10;
            path = `M ${sx} ${sy} L ${sx} ${busY - r} Q ${sx} ${busY} ${sx + dir * r} ${busY} L ${tx - dir * r} ${busY} Q ${tx} ${busY} ${tx} ${busY + r} L ${tx} ${ty}`;
            labelX = tx;
            labelY = busY + 20;
          }
        } else if (fromBox.node.type === 'architect' && toBox.node.type === 'worker') {
          const busX = toBox.busX ?? fromBox.x + 12;
          const sy = fromBox.y + fromBox.h;
          const ty = toBox.cy;
          const tx = toBox.x;
          const r = 8;
          path = `M ${busX} ${sy} L ${busX} ${ty - r} Q ${busX} ${ty} ${busX + r} ${ty} L ${tx} ${ty}`;
          labelX = 0; // clean spine — no clutter label on spine
          labelY = 0;
        } else if (fromBox.node.type === 'worker' && toBox.node.type === 'verifier') {
          const sx = fromBox.x + fromBox.w;
          const sy = fromBox.cy;
          const tx = toBox.x;
          const ty = toBox.cy;
          path = `M ${sx} ${sy} L ${tx} ${ty}`;
          labelX = (sx + tx) / 2;
          labelY = sy - 12;
        } else if (fromBox.node.type === 'verifier' && toBox.node.type === 'architect') {
          // Cross-phase dependency routed cleanly through the centered 64px inter-phase gutter
          const pbFrom = phaseBoxes[fromBox.phaseIdx];
          const pbTo = phaseBoxes[toBox.phaseIdx];
          const gutterX = pbFrom && pbTo ? (pbFrom.x + pbFrom.w + pbTo.x) / 2 : fromBox.x + fromBox.w + 32;
          const sx = fromBox.x + fromBox.w;
          const sy = fromBox.cy;
          const tx = toBox.x;
          const ty = toBox.cy;
          const r = 8;
          path = `M ${sx} ${sy} L ${gutterX - r} ${sy} Q ${gutterX} ${sy} ${gutterX} ${sy - r} L ${gutterX} ${ty + r} Q ${gutterX} ${ty} ${gutterX + r} ${ty} L ${tx} ${ty}`;
          labelX = gutterX;
          labelY = (sy + ty) / 2;
        } else if (fromBox.node.type === 'verifier' && toBox.node.type === 'root') {
          // Return receipt routed cleanly up the Phase 1/2 inter-phase gutter to Root left edge
          const pbFrom = phaseBoxes[fromBox.phaseIdx];
          const pbNext = phaseBoxes[fromBox.phaseIdx + 1];
          const corridorX = pbFrom && pbNext ? (pbFrom.x + pbFrom.w + pbNext.x) / 2 : fromBox.x + fromBox.w + 32;
          const sx = fromBox.x + fromBox.w;
          const sy = fromBox.cy;
          const tx = toBox.x;
          const ty = toBox.cy;
          const r = 10;
          path = `M ${sx} ${sy} L ${corridorX - r} ${sy} Q ${corridorX} ${sy} ${corridorX} ${sy - r} L ${corridorX} ${ty + r} Q ${corridorX} ${ty} ${corridorX + r} ${ty} L ${tx} ${ty}`;
          labelX = corridorX;
          labelY = 128;
        } else {
          const sx = fromBox.cx;
          const sy = fromBox.y + fromBox.h;
          const tx = toBox.cx;
          const ty = toBox.y;
          const midY = (sy + ty) / 2;
          path = `M ${sx} ${sy} C ${sx} ${midY}, ${tx} ${midY}, ${tx} ${ty}`;
          labelX = (sx + tx) / 2;
          labelY = midY;
        }

        return { ...edge, path, labelX, labelY };
      })
      .filter(Boolean);

    return { canvasW, canvasH, phaseBoxes, boxes, routedEdges };
  }

  function getConnectedSet(dag, focusNodeId) {
    const connectedNodes = new Set();
    const connectedEdges = new Set();
    if (!focusNodeId) return { connectedNodes, connectedEdges };

    connectedNodes.add(focusNodeId);
    const edges = dag.edges || [];

    // Upstream traversal
    const upQueue = [focusNodeId];
    const upSeen = new Set([focusNodeId]);
    while (upQueue.length) {
      const cur = upQueue.shift();
      edges.forEach((e) => {
        if (e.to === cur) {
          connectedEdges.add(e.id);
          connectedNodes.add(e.from);
          if (!upSeen.has(e.from)) {
            upSeen.add(e.from);
            upQueue.push(e.from);
          }
        }
      });
    }

    // Downstream traversal
    const downQueue = [focusNodeId];
    const downSeen = new Set([focusNodeId]);
    while (downQueue.length) {
      const cur = downQueue.shift();
      edges.forEach((e) => {
        if (e.from === cur) {
          connectedEdges.add(e.id);
          connectedNodes.add(e.to);
          if (!downSeen.has(e.to)) {
            downSeen.add(e.to);
            downQueue.push(e.to);
          }
        }
      });
    }

    return { connectedNodes, connectedEdges };
  }

  function renderRootTabs(activePlan) {
    if (!rootTabsEl) return;
    const decRelease = state.decisions.find((d) => d.id === 'dec-release-gate');
    const v3Cleared = Boolean(decRelease?.resolved);

    rootTabsEl.innerHTML = `
      ${plans
        .map((p) => {
          const isActive = p.id === activePlan.id;
          const tone =
            p.id === 'plan-release-09'
              ? v3Cleared
                ? 'working'
                : 'alert'
              : p.statusTone || 'working';
          const statusText =
            p.id === 'plan-release-09' && v3Cleared ? 'V-3 cleared · ready' : p.statusLabel;

          return `
            <button
              type="button"
              class="root-tab ${isActive ? 'is-active' : ''} tone-${escapeHtml(tone)}"
              role="tab"
              aria-selected="${isActive}"
              data-plan-id="${escapeHtml(p.id)}"
            >
              <span class="root-tab-top">
                <span class="root-tab-title">${escapeHtml(p.name)}</span>
                <span class="root-tab-dot tone-${escapeHtml(tone)}" aria-hidden="true"></span>
              </span>
              <span class="root-tab-meta">${escapeHtml(p.summary)} · ${escapeHtml(statusText)}</span>
            </button>
          `;
        })
        .join('')}
      <button
        type="button"
        class="root-tab root-tab-add ${dagUi.newRootOpen ? 'is-active' : ''}"
        data-action="toggle-new-root"
        aria-expanded="${dagUi.newRootOpen}"
      >
        <span class="root-tab-title">+ New root</span>
        <span class="root-tab-meta">Simulated draft plan</span>
      </button>
      ${
        dagUi.newRootOpen
          ? `
          <form class="new-root-inline" id="new-root-form">
            <input
              id="new-root-input"
              type="text"
              placeholder="Name simulated root plan (e.g. Telemetry audit)..."
              value="${escapeHtml(dagUi.newRootDraftName)}"
              aria-label="New simulated root plan title"
              required
            >
            <button type="submit" class="btn-primary hud-btn-xs">Create simulated root</button>
            <button type="button" class="btn-ghost hud-btn-xs" data-action="cancel-new-root">Cancel</button>
          </form>
        `
          : ''
      }
    `;
  }

  function renderRunHistoryPanel(activePlan) {
    if (!dagPanelEl) return;
    const rows = PIPELINE_RUN_HISTORY.filter((r) => {
      if (dagUi.historyFilter === 'accepted') return r.outcome.toLowerCase().includes('accepted');
      if (dagUi.historyFilter === 'attention') {
        return r.outcome.toLowerCase().includes('high') || r.outcome.toLowerCase().includes('revision');
      }
      if (dagUi.historyFilter === 'paused') return r.outcome.toLowerCase().includes('paused');
      return true;
    });

    dagPanelEl.innerHTML = `
      <div class="dag-toolbar">
        <div class="dag-toolbar-left">
          <span class="dag-toolbar-label">Run history · ${rows.length} of ${PIPELINE_RUN_HISTORY.length} simulated runs</span>
          <span class="sim-chip">SIMULATED</span>
        </div>
        <div class="dag-toolbar-actions" role="group" aria-label="Filter run history">
          ${[
            { id: 'all', label: 'All' },
            { id: 'accepted', label: 'Accepted' },
            { id: 'attention', label: 'Needs review' },
            { id: 'paused', label: 'Paused' },
          ]
            .map(
              (f) => `
            <button
              type="button"
              class="hud-btn hud-btn-xs ${dagUi.historyFilter === f.id ? 'is-active' : ''}"
              data-history-filter="${f.id}"
            >${f.label}</button>
          `
            )
            .join('')}
        </div>
      </div>

      ${
        rows.length
          ? `
          <div class="history-table-wrap">
            <table class="telemetry-table">
              <thead>
                <tr>
                  <th>Run</th>
                  <th>Root plan</th>
                  <th>Phase</th>
                  <th>Owner</th>
                  <th>Verifier</th>
                  <th>Outcome</th>
                  <th>Duration</th>
                  <th>Est. Cost</th>
                  <th>Inspect</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map((r) => {
                    const tone = r.outcome.toLowerCase().includes('accepted')
                      ? 'working'
                      : r.outcome.toLowerCase().includes('paused')
                      ? 'offline'
                      : 'idle';
                    const matchedPlan = plans.find((p) => p.name === r.plan);
                    return `
                      <tr class="${matchedPlan?.id === activePlan.id ? 'is-selected-row' : ''}">
                        <td class="mono-cell">${escapeHtml(r.id)}</td>
                        <td><strong>${escapeHtml(r.plan)}</strong></td>
                        <td>${escapeHtml(r.phase)}</td>
                        <td>${escapeHtml(r.owner)}</td>
                        <td class="mono-cell">${escapeHtml(r.verifier)}</td>
                        <td>
                          <span class="status-pill status-${tone}">
                            ${statusCueSvg(tone)}
                            <span>${escapeHtml(r.outcome)}</span>
                          </span>
                        </td>
                        <td class="mono-cell">${escapeHtml(r.duration)}</td>
                        <td class="mono-cell">${escapeHtml(r.cost)}</td>
                        <td>
                          <button
                            type="button"
                            class="btn-ghost hud-btn-xs"
                            data-action="load-history-plan"
                            data-plan-name="${escapeHtml(r.plan)}"
                          >Open in DAG</button>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        `
          : `
          <div class="empty-inline">
            <span>No simulated runs match this outcome filter.</span>
            <button type="button" class="btn-ghost hud-btn-xs" data-history-filter="all">Show all runs</button>
          </div>
        `
      }
    `;
  }

  function renderInspectorDrawer(plan, nodeMap) {
    if (!dagUi.selectedNodeId) return '';
    const node = nodeMap.get(dagUi.selectedNodeId);
    if (!node) return '';

    const harness = HARNESSES.find((h) => h.id === node.harnessId);
    const tone = toneForStatus(node.status);
    const linkedDec = node.linkedDecisionId
      ? state.decisions.find((d) => d.id === node.linkedDecisionId)
      : state.decisions.find((d) => d.linkedDagNodeId === node.id);

    const upstream = (plan.dag.edges || [])
      .filter((e) => e.to === node.id)
      .map((e) => nodeMap.get(e.from))
      .filter(Boolean);
    const downstream = (plan.dag.edges || [])
      .filter((e) => e.from === node.id)
      .map((e) => nodeMap.get(e.to))
      .filter(Boolean);

    return `
      <aside class="dag-inspector" role="region" aria-label="Node evidence inspector">
        <div class="dag-inspector-head">
          <div class="dag-inspector-title-group">
            <span class="dag-role-chip tone-${escapeHtml(tone)}">${escapeHtml(node.role || node.type?.toUpperCase())}</span>
            <strong class="dag-inspector-title">${escapeHtml(node.title)}</strong>
            <span class="status-pill status-${tone === 'go' ? 'working' : tone === 'alert' ? 'offline' : 'idle'}">
              ${statusCueSvg(node.status)}
              <span>${escapeHtml(node.status)}</span>
            </span>
          </div>
          <button type="button" class="btn-ghost hud-btn-xs" data-action="close-dag-inspector" aria-label="Close node inspector">Close ×</button>
        </div>

        <div class="dag-inspector-grid">
          <div class="dag-inspector-block">
            <div class="readout-kicker">HARNESS &amp; OBSERVED ROUTE</div>
            <div><strong>${escapeHtml(node.harnessName || 'Unassigned')}</strong> · ${escapeHtml(node.metric || '—')}</div>
            <div class="policy-note">Configured: ${escapeHtml(harness?.configuredRoute || 'Simulated fixture')}</div>
            <div class="policy-note">Observed: ${escapeHtml(harness?.observedRoute || 'Not observed (simulated)')}</div>
          </div>

          <div class="dag-inspector-block">
            <div class="readout-kicker">EVIDENCE &amp; GATE NOTES</div>
            <div class="decision-summary">${escapeHtml(node.evidence || 'No additional evidence recorded.')}</div>
          </div>

          <div class="dag-inspector-block">
            <div class="readout-kicker">CAUSAL CHAIN</div>
            <div class="dag-chain-links">
              ${upstream
                .map(
                  (u) =>
                    `<button type="button" class="hud-btn hud-btn-xs" data-select-dag-node="${escapeHtml(u.id)}">↑ ${escapeHtml(u.title)}</button>`
                )
                .join('')}
              ${downstream
                .map(
                  (d) =>
                    `<button type="button" class="hud-btn hud-btn-xs" data-select-dag-node="${escapeHtml(d.id)}">↓ ${escapeHtml(d.title)}</button>`
                )
                .join('')}
              ${!upstream.length && !downstream.length ? '<span class="policy-note">Terminal node</span>' : ''}
            </div>
          </div>
        </div>

        <div class="decision-actions">
          ${
            linkedDec
              ? linkedDec.resolved
                ? `<span class="decision-resolved-pill">✓ Gate cleared (simulated)</span>
                   <button type="button" class="btn-ghost hud-btn-xs" data-dag-reopen="${escapeHtml(linkedDec.id)}">Reopen gate</button>`
                : `<button type="button" class="btn-primary hud-btn-xs" data-dag-approve="${escapeHtml(linkedDec.id)}">Approve ${escapeHtml(node.gateCode || linkedDec.title)} (simulated)</button>`
              : ''
          }
          ${
            node.harnessId
              ? `<button type="button" class="hud-btn hud-btn-xs" data-dag-open-harness="${escapeHtml(node.harnessId)}">Open harness workspace →</button>
                 <button type="button" class="btn-ghost hud-btn-xs" data-dag-focus-core="${escapeHtml(node.harnessId)}">Focus in Mission Core</button>`
              : ''
          }
        </div>
      </aside>
    `;
  }

  function renderArchifyDag(activePlan) {
    if (!dagPanelEl) return;
    if (dagUi.mode === 'history') {
      renderRunHistoryPanel(activePlan);
      return;
    }

    const { dag, nodeMap, v3Cleared } = resolveLiveDag(activePlan);
    const layout = computeDagLayout(dag);
    const motionLive = dagUi.liveMotion && !state.reducedMotion;
    const zoomPct = Math.round(dagUi.zoom * 100);

    const activeFocusId = dagUi.selectedNodeId;
    const { connectedNodes, connectedEdges } = getConnectedSet(dag, activeFocusId);
    const hasNodeSelection = Boolean(activeFocusId && nodeMap.has(activeFocusId));
    const hasHarnessHighlight = Boolean(dagUi.highlightedHarnessId);

    const cx = layout.canvasW / 2;
    const cy = layout.canvasH / 2;
    const viewportTransform = `translate(${(cx + dagUi.panX).toFixed(1)} ${(cy + dagUi.panY).toFixed(1)}) scale(${dagUi.zoom.toFixed(3)}) translate(${-cx} ${-cy})`;

    const renderNodeBox = (box) => {
      const n = box.node;
      const tone = toneForStatus(n.status);
      const isSelected = n.id === dagUi.selectedNodeId;
      const isHarnessMatch = hasHarnessHighlight && n.harnessId === dagUi.highlightedHarnessId;
      const isConnected = hasNodeSelection && connectedNodes.has(n.id);
      const isDimmed =
        (hasNodeSelection && !isConnected) ||
        (!hasNodeSelection && hasHarnessHighlight && !isHarnessMatch && n.type !== 'root');

      const classes = [
        'dag-node',
        `dag-node-${n.type}`,
        `tone-${tone}`,
        isSelected ? 'is-selected' : '',
        isHarnessMatch ? 'is-harness-match' : '',
        isDimmed ? 'is-dimmed' : '',
        n.collision ? 'is-collision' : '',
      ]
        .filter(Boolean)
        .join(' ');

      const clipId = `dag-clip-${String(n.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;

      if (n.type === 'verifier') {
        // Shield / chamfered verifier gate card (>=174px wide, >=12px right padding)
        const r = 10;
        const cut = 12;
        const x = box.x;
        const y = box.y;
        const w = box.w;
        const h = box.h;
        const chamferPath = `M ${x + cut} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} L ${x + cut} ${y + h} L ${x} ${y + h - cut} L ${x} ${y + cut} Z`;
        return `
          <g
            class="${classes}"
            data-dag-node="${escapeHtml(n.id)}"
            tabindex="0"
            role="button"
            aria-label="${escapeHtml(n.gateCode)} ${escapeHtml(n.title)}: ${escapeHtml(n.summary)}"
          >
            <defs>
              <clipPath id="${clipId}">
                <rect x="${x + 8}" y="${y + 4}" width="${w - 20}" height="${h - 8}"/>
              </clipPath>
            </defs>
            <path class="dag-node-bg dag-gate-shield" d="${chamferPath}"/>
            <rect class="dag-gate-badge-bg" x="${x + 12}" y="${y + 10}" width="36" height="18" rx="9"/>
            <text class="dag-gate-code" x="${x + 30}" y="${y + 22}" text-anchor="middle">${escapeHtml(n.gateCode)}</text>
            <circle class="dag-status-dot tone-${tone}" cx="${x + w - 16}" cy="${y + 19}" r="4.5"/>
            <g clip-path="url(#${clipId})">
              <text class="dag-node-title" x="${x + 12}" y="${y + 45}">${escapeHtml(n.title)}</text>
              <text class="dag-node-sub" x="${x + 12}" y="${y + 62}">${escapeHtml(n.summary)}</text>
            </g>
          </g>
        `;
      }

      const roleText = n.type === 'root' ? 'ROOT · PLAN OWNER' : n.type === 'architect' ? 'ARCHITECT' : n.role || 'WORKER';
      const pillLabel = n.harnessName || '';
      const pillW = Math.max(50, Math.round(pillLabel.length * 6.4 + 14));
      const pillX = box.x + box.w - pillW - 8;
      const collisionPillW = 64;
      const collisionPillX = box.x + box.w - collisionPillW - 10;
      const subClipW = n.collision ? box.w - collisionPillW - 26 : box.w - 20;

      return `
        <g
          class="${classes}"
          data-dag-node="${escapeHtml(n.id)}"
          tabindex="0"
          role="button"
          aria-label="${escapeHtml(roleText)} ${escapeHtml(n.title)} (${escapeHtml(pillLabel)}, ${escapeHtml(n.status)})"
        >
          <defs>
            <clipPath id="${clipId}">
              <rect x="${box.x + 8}" y="${box.y + 4}" width="${box.w - 18}" height="${box.h - 8}"/>
            </clipPath>
            <clipPath id="${clipId}-sub">
              <rect x="${box.x + 8}" y="${box.y + 46}" width="${subClipW}" height="${box.h - 50}"/>
            </clipPath>
          </defs>
          <rect class="dag-node-bg" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="12"/>
          <line class="dag-node-accent" x1="${box.x + 12}" y1="${box.y + 1}" x2="${box.x + box.w - 12}" y2="${box.y + 1}"/>
          <text class="dag-node-role" x="${box.x + 12}" y="${box.y + 21}">${escapeHtml(roleText)}</text>
          <rect class="dag-harness-pill" x="${pillX}" y="${box.y + 9}" width="${pillW}" height="18" rx="9"/>
          <text class="dag-harness-pill-text" x="${pillX + pillW / 2}" y="${box.y + 21}" text-anchor="middle">${escapeHtml(pillLabel)}</text>
          <g clip-path="url(#${clipId})">
            <text class="dag-node-title" x="${box.x + 12}" y="${box.y + 44}">${escapeHtml(n.title)}</text>
          </g>
          <g clip-path="url(#${clipId}-sub)">
            <text class="dag-node-sub" x="${box.x + 12}" y="${box.y + 62}">${escapeHtml(n.metric || n.status)}</text>
          </g>
          ${
            n.collision
              ? `<rect class="dag-collision-pill" x="${collisionPillX}" y="${box.y + box.h - 23}" width="${collisionPillW}" height="16" rx="8"/>
                 <text class="dag-collision-text" x="${collisionPillX + collisionPillW / 2}" y="${box.y + box.h - 12}" text-anchor="middle">COLLISION</text>`
              : ''
          }
        </g>
      `;
    };

    dagPanelEl.innerHTML = `
      <div class="dag-toolbar" id="dag-toolbar">
        <div class="dag-toolbar-left">
          <span class="dag-toolbar-label">Archify DAG · ${escapeHtml(activePlan.name)}</span>
          <span class="sim-chip">${escapeHtml(
            activePlan.id === 'plan-release-09'
              ? v3Cleared
                ? 'V-3 CLEARED · SIMULATED'
                : 'V-3 BLOCKED · SIMULATED'
              : `${activePlan.progressPct}% · SIMULATED`
          )}</span>
        </div>
        <div class="dag-toolbar-actions" role="toolbar" aria-label="DAG canvas controls">
          <button type="button" class="hud-btn hud-btn-xs" data-dag-control="zoom-out" aria-label="Zoom out">Zoom −</button>
          <span class="dag-zoom-readout" aria-live="polite">${zoomPct}%</span>
          <button type="button" class="hud-btn hud-btn-xs" data-dag-control="zoom-in" aria-label="Zoom in">Zoom +</button>
          <button type="button" class="hud-btn hud-btn-xs" data-dag-control="fit">Fit</button>
          <button type="button" class="hud-btn hud-btn-xs" data-dag-control="reset">Reset</button>
          <span class="dag-toolbar-sep" aria-hidden="true"></span>
          <button
            type="button"
            class="hud-btn hud-btn-xs ${motionLive ? 'is-active' : ''}"
            data-dag-control="live"
            aria-pressed="${motionLive}"
            ${state.reducedMotion ? 'disabled title="Reduced motion active"' : ''}
          >Live</button>
          <button
            type="button"
            class="hud-btn hud-btn-xs ${!motionLive ? 'is-active' : ''}"
            data-dag-control="still"
            aria-pressed="${!motionLive}"
          >Still</button>
        </div>
      </div>

      <div id="archify-dag-canvas" class="archify-dag-canvas ${motionLive ? 'is-live' : 'is-still'}">
        <svg
          id="archify-dag-svg"
          class="archify-dag-svg"
          viewBox="0 0 ${layout.canvasW} ${layout.canvasH}"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Archify pipeline DAG for ${escapeHtml(activePlan.name)}: Root, phase boundaries, architects, workers, and paired V-1 to V-6 verifier gates"
        >
          <defs>
            <pattern id="archify-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="12" r="1" class="dag-grid-dot"/>
            </pattern>
            ${['signal', 'pulse', 'go', 'hold', 'alert', 'dim']
              .map(
                (t) => `
              <marker id="dag-arrow-${t}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" class="dag-arrow-${t}"/>
              </marker>
            `
              )
              .join('')}
          </defs>

          <rect x="0" y="0" width="${layout.canvasW}" height="${layout.canvasH}" fill="url(#archify-dot-grid)"/>

          <g id="archify-dag-viewport" transform="${viewportTransform}">
            <!-- Phase Boundary Containers -->
            ${layout.phaseBoxes
              .map((pb) => {
                const ph = pb.phase;
                return `
                  <g class="dag-boundary-group" data-phase-id="${escapeHtml(ph.id)}">
                    <rect class="dag-boundary" x="${pb.x}" y="${pb.y}" width="${pb.w}" height="${pb.h}" rx="16"/>
                    <line class="dag-boundary-rail" x1="${pb.x + 16}" y1="${pb.y + 1}" x2="${pb.x + pb.w - 16}" y2="${pb.y + 1}"/>
                    <text class="dag-boundary-code" x="${pb.x + 16}" y="${pb.y + 22}">${escapeHtml(ph.code)}</text>
                    <text class="dag-boundary-title" x="${pb.x + 16}" y="${pb.y + 40}">${escapeHtml(ph.title)}</text>
                    <text class="dag-boundary-sub" x="${pb.x + pb.w - 16}" y="${pb.y + 22}" text-anchor="end">${escapeHtml(ph.subtitle)}</text>
                  </g>
                `;
              })
              .join('')}

            <!-- Routed Connectors -->
            ${layout.routedEdges
              .map((e) => {
                const edgeTone =
                  e.kind === 'blocked'
                    ? 'alert'
                    : e.kind === 'feedback'
                    ? 'hold'
                    : e.kind === 'artifact'
                    ? 'go'
                    : e.kind === 'gate'
                    ? 'pulse'
                    : 'signal';
                const isEdgeActive = !hasNodeSelection || connectedEdges.has(e.id);
                const markerId = isEdgeActive ? `dag-arrow-${edgeTone}` : 'dag-arrow-dim';
                const edgeClass = [
                  'dag-edge',
                  `tone-${edgeTone}`,
                  isEdgeActive ? 'is-active' : 'is-dimmed',
                ].join(' ');

                return `
                  <g class="${edgeClass}">
                    <path class="dag-edge-path" d="${e.path}" marker-end="url(#${markerId})"/>
                    ${
                      motionLive && isEdgeActive
                        ? `<path class="dag-edge-flow" d="${e.path}"/>
                           <circle class="dag-signal-packet tone-${edgeTone}" r="3.2">
                             <animateMotion dur="${e.kind === 'blocked' ? '3.4s' : '2.4s'}" repeatCount="indefinite" path="${e.path}"/>
                           </circle>`
                        : ''
                    }
                  </g>
                `;
              })
              .join('')}

            <!-- All DAG Nodes -->
            ${Array.from(layout.boxes.values()).map(renderNodeBox).join('')}

            <!-- Edge Pill Labels (Top Layer — never covered by node boxes) -->
            <g class="dag-edge-labels-layer">
              ${layout.routedEdges
                .filter((e) => e.label && e.labelX > 0 && e.labelY > 0)
                .map((e) => {
                  const edgeTone =
                    e.kind === 'blocked'
                      ? 'alert'
                      : e.kind === 'feedback'
                      ? 'hold'
                      : e.kind === 'artifact'
                      ? 'go'
                      : e.kind === 'gate'
                      ? 'pulse'
                      : 'signal';
                  const isEdgeActive = !hasNodeSelection || connectedEdges.has(e.id);
                  const pillW = Math.max(54, e.label.length * 6.4 + 14);
                  const edgeClass = [
                    'dag-edge',
                    `tone-${edgeTone}`,
                    isEdgeActive ? 'is-active' : 'is-dimmed',
                  ].join(' ');
                  return `
                    <g class="${edgeClass}">
                      <rect class="dag-edge-pill-bg" x="${e.labelX - pillW / 2}" y="${e.labelY - 9}" width="${pillW}" height="18" rx="9"/>
                      <text class="dag-edge-pill-text" x="${e.labelX}" y="${e.labelY + 3}" text-anchor="middle">${escapeHtml(e.label)}</text>
                    </g>
                  `;
                })
                .join('')}
            </g>
          </g>
        </svg>

        <div class="dag-canvas-hint">
          Drag canvas to pan · Ctrl/⌘ + wheel or toolbar to zoom · Click any node or gate to inspect evidence
        </div>
      </div>

      ${renderInspectorDrawer(activePlan, nodeMap)}
    `;
  }

  function renderTaskDesigner(activePlan) {
    if (!designerEl) return;
    const draft = getComposerDraft(activePlan);
    const totalWorkers = draft.phases.reduce((sum, ph) => sum + Number(ph.workers || 1), 0);
    const retryMult = Number(String(draft.retries).match(/\d+/)?.[0] || 2);
    const simCost = (totalWorkers * 1.15 + draft.phases.length * 0.45 + retryMult * 0.25).toFixed(2);
    const simHours = (totalWorkers * 0.35 + draft.phases.length * 0.25).toFixed(1);

    designerEl.innerHTML = `
      <div class="island-header">
        <div>
          <span class="readout-kicker">DESIGN A TASK</span>
          <h3 class="island-title">Plan composer</h3>
        </div>
        <span class="sim-chip">SIMULATED</span>
      </div>

      <div class="composer-field">
        <label class="composer-label" for="composer-title">Task title</label>
        <input id="composer-title" type="text" value="${escapeHtml(draft.taskTitle)}">
      </div>

      <div class="composer-field">
        <label class="composer-label" for="composer-goal">Goal &amp; scope</label>
        <textarea id="composer-goal" rows="2">${escapeHtml(draft.goal)}</textarea>
      </div>

      <div class="composer-field">
        <div class="composer-field-head">
          <span class="composer-label">Phases (${draft.phases.length})</span>
          <button type="button" class="hud-btn hud-btn-xs" data-composer-action="add-phase">+ Add phase</button>
        </div>
        <div class="composer-phases-list">
          ${draft.phases
            .map(
              (ph, idx) => `
            <div class="composer-phase-row" data-phase-idx="${idx}">
              <input
                type="text"
                class="composer-phase-name"
                value="${escapeHtml(ph.name)}"
                aria-label="Phase ${idx + 1} name"
                data-phase-field="name"
                data-phase-idx="${idx}"
              >
              <label class="composer-mini-select">
                <span>W</span>
                <select aria-label="Phase ${idx + 1} worker count" data-phase-field="workers" data-phase-idx="${idx}">
                  ${[1, 2, 3].map((n) => `<option value="${n}" ${Number(ph.workers) === n ? 'selected' : ''}>${n}</option>`).join('')}
                </select>
              </label>
              <label class="composer-mini-select">
                <span>V</span>
                <select aria-label="Phase ${idx + 1} verifier count" data-phase-field="verifiers" data-phase-idx="${idx}">
                  ${[1, 2, 3].map((n) => `<option value="${n}" ${Number(ph.verifiers) === n ? 'selected' : ''}>${n}</option>`).join('')}
                </select>
              </label>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="composer-field">
        <span class="composer-label">Acceptance criteria</span>
        <div class="composer-criteria-list">
          ${draft.criteria
            .map(
              (c, idx) => `
            <label class="composer-criterion">
              <input type="checkbox" data-criterion-idx="${idx}" ${c.done ? 'checked' : ''}>
              <span>${escapeHtml(c.text)}</span>
            </label>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="composer-limits-grid">
        <div class="composer-field">
          <label class="composer-label" for="composer-budget">Budget cap</label>
          <input id="composer-budget" type="text" value="${escapeHtml(draft.budget)}">
        </div>
        <div class="composer-field">
          <label class="composer-label" for="composer-timebox">Time box</label>
          <input id="composer-timebox" type="text" value="${escapeHtml(draft.timeBox)}">
        </div>
        <div class="composer-field">
          <label class="composer-label" for="composer-retries">Retries</label>
          <select id="composer-retries">
            ${['1 / tier', '2 / tier', '3 / tier']
              .map((opt) => `<option value="${opt}" ${draft.retries === opt ? 'selected' : ''}>${opt}</option>`)
              .join('')}
          </select>
        </div>
      </div>

      <div class="composer-bottom-group">
        <div class="composer-estimate-box">
          <div class="composer-estimate-left">
            <span class="readout-kicker">SIMULATED ESTIMATE</span>
            <div class="composer-estimate-val">~$${simCost} · ~${simHours}h</div>
          </div>
          <div class="composer-estimate-right">
            <span class="composer-estimate-workers">${totalWorkers} workers</span>
            <span class="policy-note composer-no-dispatch">No live dispatch</span>
          </div>
        </div>

        ${
          draft.previewUpdatedAt
            ? `<div class="composer-preview-banner">Simulated plan preview staged at ${escapeHtml(draft.previewUpdatedAt)} · ${draft.phases.length} phases, ${totalWorkers} workers</div>`
            : ''
        }

        <button type="button" class="btn-primary composer-submit-btn" data-composer-action="simulate-preview">
          Simulate plan preview
        </button>
      </div>
    `;
  }

  function renderAnalytics() {
    if (!analyticsEl) return;

    // 1. Throughput SVG area + polyline chart
    const tp = ANALYTICS.throughput;
    const tpW = 280;
    const tpH = 88;
    const padX = 24;
    const padY = 10;
    const maxVal = Math.max(...tp.series.map((s) => s.accepted + s.rejected), 12);
    const stepX = (tpW - padX - 8) / Math.max(1, tp.series.length - 1);

    const accPoints = tp.series.map((s, i) => {
      const x = padX + i * stepX;
      const y = tpH - padY - ((s.accepted / maxVal) * (tpH - padY * 2));
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const rejPoints = tp.series.map((s, i) => {
      const x = padX + i * stepX;
      const y = tpH - padY - ((s.rejected / maxVal) * (tpH - padY * 2));
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const areaPoints = `${padX},${tpH - padY} ${accPoints.join(' ')} ${(padX + (tp.series.length - 1) * stepX).toFixed(1)},${tpH - padY}`;

    // 2. Pass rate bars
    const pr = ANALYTICS.passRate;

    // 3. Spend multi-segment donut
    const sp = ANALYTICS.spend;
    const r = 38;
    const circ = 2 * Math.PI * r;
    let accum = 0;
    const donutSegments = sp.slices.map((sl) => {
      const segLen = (sl.pct / 100) * circ;
      const offset = -accum;
      accum += segLen;
      return { ...sl, segLen, offset };
    });

    // 4. better-interface gate
    const bi = ANALYTICS.betterInterfaceGate;

    analyticsEl.innerHTML = `
      <!-- Card 1: Throughput -->
      <article class="analytics-card">
        <div class="analytics-card-head">
          <div>
            <div class="readout-kicker">${escapeHtml(tp.title.toUpperCase())}</div>
            <div class="analytics-big-val">${tp.total} <span class="analytics-unit">${escapeHtml(tp.unit)}</span></div>
          </div>
          <span class="readout-pill is-ok">${escapeHtml(tp.delta)}</span>
        </div>
        <div class="analytics-inline-legend">
          <span class="legend-item"><span class="legend-line is-cyan" aria-hidden="true"></span><span>Accepted</span></span>
          <span class="legend-item"><span class="legend-dash is-alert" aria-hidden="true"></span><span>Rejected</span></span>
        </div>
        <svg class="analytics-chart-svg" viewBox="0 0 ${tpW} ${tpH}" role="img" aria-label="Throughput across 12 intervals">
          <line class="chart-grid-line" x1="${padX}" y1="12" x2="${tpW}" y2="12"/>
          <line class="chart-grid-line" x1="${padX}" y1="45" x2="${tpW}" y2="45"/>
          <line class="chart-grid-line" x1="${padX}" y1="${tpH - padY}" x2="${tpW}" y2="${tpH - padY}"/>
          <text class="chart-y-label" x="2" y="15">${maxVal}</text>
          <text class="chart-y-label" x="2" y="48">${Math.round(maxVal / 2)}</text>
          <text class="chart-y-label" x="2" y="${tpH - padY + 3}">0</text>
          <polygon class="chart-area-signal" points="${areaPoints}"/>
          <polyline class="chart-line-signal" points="${accPoints.join(' ')}"/>
          <polyline class="chart-line-alert" points="${rejPoints.join(' ')}"/>
        </svg>
        <div class="analytics-axis-row analytics-card-footer">
          <span>01:00</span>
          <span>06:00</span>
          <span>Now</span>
        </div>
      </article>

      <!-- Card 2: Pass rate -->
      <article class="analytics-card">
        <div class="analytics-card-head">
          <div>
            <div class="readout-kicker">${escapeHtml(pr.title.toUpperCase())}</div>
            <div class="analytics-big-val">${escapeHtml(pr.rate)}</div>
          </div>
          <span class="readout-pill">${escapeHtml(pr.caption)}</span>
        </div>
        <div class="pass-rate-bars">
          ${pr.tiers
            .map(
              (t) => `
            <div class="pass-bar-row">
              <span class="pass-bar-label">${escapeHtml(t.label)}</span>
              <span class="pass-bar-track"><span class="pass-bar-fill tone-${escapeHtml(t.tone)}" style="width:${t.pct}%"></span></span>
              <span class="pass-bar-val">${t.pct}%</span>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="analytics-callout analytics-card-footer">${escapeHtml(pr.callout)}</div>
      </article>

      <!-- Card 3: Spend Donut -->
      <article class="analytics-card">
        <div class="analytics-card-head">
          <div>
            <div class="readout-kicker">${escapeHtml(sp.title.toUpperCase())}</div>
            <div class="analytics-big-val">${escapeHtml(sp.totalTokens)} <span class="analytics-unit">tokens</span></div>
          </div>
          <span class="readout-pill is-warn">${sp.budgetPct}% cap</span>
        </div>
        <div class="spend-donut-wrap">
          <svg class="spend-donut-svg" viewBox="0 0 100 100" role="img" aria-label="Spend by harness">
            <circle class="donut-track" cx="50" cy="50" r="${r}"/>
            ${donutSegments
              .map(
                (seg) => `
              <circle
                class="donut-seg"
                cx="50"
                cy="50"
                r="${r}"
                stroke="var(${seg.colorToken})"
                stroke-dasharray="${seg.segLen.toFixed(2)} ${circ.toFixed(2)}"
                stroke-dashoffset="${seg.offset.toFixed(2)}"
                transform="rotate(-90 50 50)"
              />
            `
              )
              .join('')}
            <text class="donut-center-val" x="50" y="48" text-anchor="middle">$8.40</text>
            <text class="donut-center-sub" x="50" y="61" text-anchor="middle">of $12</text>
          </svg>
          <div class="spend-legend">
            ${sp.slices
              .map(
                (sl) => `
              <div class="spend-legend-row">
                <span class="spend-swatch" style="background:var(${sl.colorToken})"></span>
                <span class="spend-name">${escapeHtml(sl.label)}</span>
                <span class="spend-pct">${sl.pct}%</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="policy-note analytics-card-footer">${sp.slices.length} active tiers · ${sp.budgetPct}% of simulated $12 cap</div>
      </article>

      <!-- Card 4: better-interface gate -->
      <article class="analytics-card">
        <div class="analytics-card-head">
          <div>
            <div class="readout-kicker">${escapeHtml(bi.title.toUpperCase())}</div>
            <div class="analytics-sub-meta">${escapeHtml(bi.subtitle)}</div>
          </div>
          <span class="readout-pill is-warn">${escapeHtml(bi.verdict)}</span>
        </div>
        <div class="bi-coverage-row">
          <span class="pass-bar-track"><span class="pass-bar-fill tone-working" style="width:${bi.coveragePct}%"></span></span>
          <span class="pass-bar-val">${escapeHtml(bi.coverageLabel)}</span>
        </div>
        <div class="bi-checks-grid">
          ${bi.checks
            .map(
              (ck) => `
            <span class="bi-check-pill tone-${escapeHtml(ck.tone)}">${escapeHtml(ck.label)}: ${escapeHtml(ck.value)}</span>
          `
            )
            .join('')}
        </div>
        <div class="bi-findings-list">
          ${bi.findings
            .map(
              (f) => `
            <div class="bi-finding-item">
              <span class="bi-sev ${f.severity === 'HIGH' ? 'is-high' : 'is-med'}">${escapeHtml(f.severity)}</span>
              <span class="bi-loc">${escapeHtml(f.loc)}</span>
              <span class="bi-msg">${escapeHtml(f.msg)}</span>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="policy-note bi-footer-line analytics-card-footer">SIMULATED · ${escapeHtml(bi.footer)}</div>
      </article>
    `;
  }

  function renderModeSwitch() {
    if (modeSwitchEl) {
      modeSwitchEl.querySelectorAll('[data-pipeline-mode]').forEach((btn) => {
        const active = btn.dataset.pipelineMode === dagUi.mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }
    workspaceEl?.classList.toggle('is-composer-focused', dagUi.mode === 'composer');
  }

  function render() {
    const activePlan = getActivePlan();
    renderModeSwitch();
    renderRootTabs(activePlan);
    renderArchifyDag(activePlan);
    renderTaskDesigner(activePlan);
    renderAnalytics();
  }

  function applyZoomTransformOnly() {
    const vp = document.getElementById('archify-dag-viewport');
    const svg = document.getElementById('archify-dag-svg');
    const readout = dagPanelEl?.querySelector('.dag-zoom-readout');
    if (!vp || !svg) return;
    const vb = svg.viewBox.baseVal;
    const cx = (vb?.width || 1280) / 2;
    const cy = (vb?.height || 620) / 2;
    vp.setAttribute(
      'transform',
      `translate(${(cx + dagUi.panX).toFixed(1)} ${(cy + dagUi.panY).toFixed(1)}) scale(${dagUi.zoom.toFixed(3)}) translate(${-cx} ${-cy})`
    );
    if (readout) readout.textContent = `${Math.round(dagUi.zoom * 100)}%`;
  }

  // Event delegation: Mode switch
  modeSwitchEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pipeline-mode]');
    if (!btn) return;
    dagUi.mode = btn.dataset.pipelineMode;
    render();
  });

  // Event delegation: Root tabs & + New root
  rootTabsEl?.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-action="toggle-new-root"]');
    if (toggleBtn) {
      dagUi.newRootOpen = !dagUi.newRootOpen;
      renderRootTabs(getActivePlan());
      if (dagUi.newRootOpen) document.getElementById('new-root-input')?.focus();
      return;
    }
    const cancelBtn = e.target.closest('[data-action="cancel-new-root"]');
    if (cancelBtn) {
      dagUi.newRootOpen = false;
      renderRootTabs(getActivePlan());
      return;
    }
    const planBtn = e.target.closest('[data-plan-id]');
    if (planBtn) {
      dagUi.selectedNodeId = null;
      dagUi.highlightedHarnessId = null;
      dagUi.zoom = 1;
      dagUi.panX = 0;
      dagUi.panY = 0;
      if (dagUi.mode === 'history') dagUi.mode = 'autonomy';
      onSelectPlan?.(planBtn.dataset.planId);
    }
  });

  rootTabsEl?.addEventListener('submit', (e) => {
    if (e.target.id !== 'new-root-form') return;
    e.preventDefault();
    const input = document.getElementById('new-root-input');
    const created = buildSimulatedPlanFromDraft(input?.value || '');
    plans.push(created);
    dagUi.newRootOpen = false;
    dagUi.newRootDraftName = '';
    dagUi.selectedNodeId = null;
    dagUi.mode = 'autonomy';
    state.activePlanId = created.id;
    render();
    onToast?.(`Created simulated root plan "${created.name}"`);
  });

  // Event delegation: DAG controls, node clicks, pan/zoom, inspector actions, history filters
  dagPanelEl?.addEventListener('click', (e) => {
    if (dagUi.didDrag) {
      dagUi.didDrag = false;
      return;
    }

    const ctrl = e.target.closest('[data-dag-control]');
    if (ctrl) {
      const action = ctrl.dataset.dagControl;
      if (action === 'zoom-in') {
        dagUi.zoom = Math.min(2.2, Number((dagUi.zoom + 0.15).toFixed(2)));
        applyZoomTransformOnly();
      } else if (action === 'zoom-out') {
        dagUi.zoom = Math.max(0.65, Number((dagUi.zoom - 0.15).toFixed(2)));
        applyZoomTransformOnly();
      } else if (action === 'fit') {
        dagUi.zoom = 1;
        dagUi.panX = 0;
        dagUi.panY = 0;
        applyZoomTransformOnly();
      } else if (action === 'reset') {
        dagUi.zoom = 1;
        dagUi.panX = 0;
        dagUi.panY = 0;
        dagUi.selectedNodeId = null;
        dagUi.highlightedHarnessId = null;
        renderArchifyDag(getActivePlan());
      } else if (action === 'live') {
        dagUi.liveMotion = true;
        renderArchifyDag(getActivePlan());
      } else if (action === 'still') {
        dagUi.liveMotion = false;
        renderArchifyDag(getActivePlan());
      }
      return;
    }

    const histFilter = e.target.closest('[data-history-filter]');
    if (histFilter) {
      dagUi.historyFilter = histFilter.dataset.historyFilter;
      renderRunHistoryPanel(getActivePlan());
      return;
    }

    const loadHist = e.target.closest('[data-action="load-history-plan"]');
    if (loadHist) {
      const matched = plans.find((p) => p.name === loadHist.dataset.planName);
      dagUi.mode = 'autonomy';
      if (matched) onSelectPlan?.(matched.id);
      else render();
      return;
    }

    const closeInsp = e.target.closest('[data-action="close-dag-inspector"]');
    if (closeInsp) {
      dagUi.selectedNodeId = null;
      renderArchifyDag(getActivePlan());
      return;
    }

    const approveBtn = e.target.closest('[data-dag-approve]');
    if (approveBtn) {
      onApproveDecision?.(approveBtn.dataset.dagApprove);
      return;
    }

    const reopenBtn = e.target.closest('[data-dag-reopen]');
    if (reopenBtn) {
      onReopenDecision?.(reopenBtn.dataset.dagReopen);
      return;
    }

    const openHarnessBtn = e.target.closest('[data-dag-open-harness]');
    if (openHarnessBtn) {
      onSelectHarness?.(openHarnessBtn.dataset.dagOpenHarness);
      onSwitchView?.('harnesses');
      return;
    }

    const focusCoreBtn = e.target.closest('[data-dag-focus-core]');
    if (focusCoreBtn) {
      onFocusCore?.(focusCoreBtn.dataset.dagFocusCore);
      return;
    }

    const jumpNodeBtn = e.target.closest('[data-select-dag-node]');
    if (jumpNodeBtn) {
      dagUi.selectedNodeId = jumpNodeBtn.dataset.selectDagNode;
      renderArchifyDag(getActivePlan());
      return;
    }

    const nodeEl = e.target.closest('[data-dag-node]');
    if (nodeEl) {
      const nodeId = nodeEl.dataset.dagNode;
      dagUi.selectedNodeId = dagUi.selectedNodeId === nodeId ? null : nodeId;
      const { nodeMap } = resolveLiveDag(getActivePlan());
      const node = nodeMap.get(nodeId);
      if (node?.harnessId && dagUi.selectedNodeId) {
        dagUi.highlightedHarnessId = node.harnessId;
        onSelectHarness?.(node.harnessId);
      }
      renderArchifyDag(getActivePlan());
    }
  });

  // Keyboard activation on SVG DAG nodes
  dagPanelEl?.addEventListener('keydown', (e) => {
    const nodeEl = e.target.closest('[data-dag-node]');
    if (nodeEl && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      nodeEl.click();
    } else if (e.key === 'Escape' && dagUi.selectedNodeId) {
      dagUi.selectedNodeId = null;
      renderArchifyDag(getActivePlan());
    }
  });

  // Pointer pan on DAG canvas background
  dagPanelEl?.addEventListener('pointerdown', (e) => {
    const canvas = e.target.closest('#archify-dag-canvas');
    if (!canvas || e.target.closest('[data-dag-node]')) return;
    dagUi.isPanning = true;
    dagUi.didDrag = false;
    dagUi.panStartX = e.clientX;
    dagUi.panStartY = e.clientY;
    dagUi.panOriginX = dagUi.panX;
    dagUi.panOriginY = dagUi.panY;
    canvas.classList.add('is-panning');
  });

  window.addEventListener('pointermove', (e) => {
    if (!dagUi.isPanning) return;
    const dx = e.clientX - dagUi.panStartX;
    const dy = e.clientY - dagUi.panStartY;
    if (Math.hypot(dx, dy) > 4) dagUi.didDrag = true;
    dagUi.panX = Math.max(-420, Math.min(420, dagUi.panOriginX + dx));
    dagUi.panY = Math.max(-260, Math.min(260, dagUi.panOriginY + dy));
    applyZoomTransformOnly();
  });

  window.addEventListener('pointerup', () => {
    if (!dagUi.isPanning) return;
    dagUi.isPanning = false;
    document.getElementById('archify-dag-canvas')?.classList.remove('is-panning');
  });

  // Ctrl/Cmd + Wheel zoom (normal scroll is never hijacked)
  dagPanelEl?.addEventListener(
    'wheel',
    (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (!e.target.closest('#archify-dag-canvas')) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      dagUi.zoom = Math.max(0.65, Math.min(2.2, Number((dagUi.zoom + delta).toFixed(2))));
      applyZoomTransformOnly();
    },
    { passive: false }
  );

  // Task Designer interactive wiring
  designerEl?.addEventListener('input', (e) => {
    const plan = getActivePlan();
    const draft = getComposerDraft(plan);
    if (e.target.id === 'composer-title') draft.taskTitle = e.target.value;
    else if (e.target.id === 'composer-goal') draft.goal = e.target.value;
    else if (e.target.id === 'composer-budget') draft.budget = e.target.value;
    else if (e.target.id === 'composer-timebox') draft.timeBox = e.target.value;
    else if (e.target.dataset.phaseField === 'name') {
      const idx = Number(e.target.dataset.phaseIdx);
      if (draft.phases[idx]) draft.phases[idx].name = e.target.value;
    }
  });

  designerEl?.addEventListener('change', (e) => {
    const plan = getActivePlan();
    const draft = getComposerDraft(plan);
    if (e.target.id === 'composer-retries') {
      draft.retries = e.target.value;
      renderTaskDesigner(plan);
    } else if (e.target.dataset.phaseField) {
      const idx = Number(e.target.dataset.phaseIdx);
      const field = e.target.dataset.phaseField;
      if (draft.phases[idx] && (field === 'workers' || field === 'verifiers')) {
        draft.phases[idx][field] = Number(e.target.value);
        renderTaskDesigner(plan);
      }
    } else if (e.target.dataset.criterionIdx !== undefined) {
      const idx = Number(e.target.dataset.criterionIdx);
      if (draft.criteria[idx]) draft.criteria[idx].done = e.target.checked;
    }
  });

  designerEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-composer-action]');
    if (!btn) return;
    const plan = getActivePlan();
    const draft = getComposerDraft(plan);
    const act = btn.dataset.composerAction;
    if (act === 'add-phase') {
      draft.phases.push({
        id: `custom-${draft.phases.length + 1}`,
        name: `Phase ${draft.phases.length + 1}`,
        workers: 1,
        verifiers: 1,
      });
      renderTaskDesigner(plan);
    } else if (act === 'simulate-preview') {
      const now = new Date();
      draft.previewUpdatedAt = now.toTimeString().slice(0, 5);
      renderTaskDesigner(plan);
      onToast?.(`Simulated plan preview staged for "${draft.taskTitle}" (no live dispatch)`);
    }
  });

  render();

  return {
    render,
    syncMotion() {
      dagUi.liveMotion = !state.reducedMotion;
      renderArchifyDag(getActivePlan());
    },
    highlightHarness(harnessId) {
      dagUi.highlightedHarnessId = harnessId;
      renderArchifyDag(getActivePlan());
    },
    highlightNode(nodeId) {
      dagUi.mode = 'autonomy';
      dagUi.selectedNodeId = nodeId;
      const activePlan = getActivePlan();
      const { nodeMap } = resolveLiveDag(activePlan);
      const node = nodeMap.get(nodeId);
      if (node?.harnessId) dagUi.highlightedHarnessId = node.harnessId;
      render();
    },
  };
}
