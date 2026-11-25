/**
 * VetaOS Engine · Spatial Pipelines (Pure Design Sample DAG)
 * Kahn topological depth layering, critical-path 3-layer fiber-optic cubic-Bezier
 * conduits (zero <feGaussianBlur>), OR-within-status / AND-across-priority filtering,
 * calm peripheral tray for unlinked tasks, zero-edge constellation fallback, and
 * local Offline/Empty state preview (zero network or Savant backend calls).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

const STAGES = [
  { key: 'blocked', label: 'Blocked' },
  { key: 'active', label: 'Ready / In Progress' },
  { key: 'todo', label: 'Todo' },
  { key: 'done', label: 'Done' }
];

const NODE_W = 240;
const NODE_H = 88;
const COL_GAP = 72;
const CONSTELLATION_COL_GAP = 56;
const ROW_GAP = 20;
const HEADER_Y = 0;
const HEADER_H = 34;
const NODES_TOP_Y = 54;
const WORLD_PAD = 24;

const DEMO_SNAPSHOT = {
  status: 'ok',
  source: 'design_sample',
  metadata_only: true,
  read_only: true,
  note: 'Design Sample dataset — illustrative topological flow only, zero backend wiring.',
  fetched_at: '2026-11-24T00:00:00Z',
  summary: {
    workspaces_total: 4,
    workspaces_open: 3,
    tasks_total: 12,
    dependency_edges: 10
  },
  workspaces: [
    {
      workspace_id: 'demo-ws-observatory',
      name: 'Orion Production Pipeline',
      status: 'open',
      description: 'Illustrative dependency-first topological pipeline.',
      priority: 'high',
      created_at: '2026-11-20T09:00:00Z',
      updated_at: '2026-11-24T00:00:00Z'
    },
    {
      workspace_id: 'demo-ws-shader',
      name: 'Orbital Shader Calibration',
      status: 'open',
      description: 'Illustrative sequential calibration chain.',
      priority: 'medium',
      created_at: '2026-11-21T11:30:00Z',
      updated_at: '2026-11-23T18:15:00Z'
    },
    {
      workspace_id: 'demo-ws-inventory',
      name: 'Unlinked Inventory Sample',
      status: 'closed',
      description: 'Illustrative workspace with zero dependency edges.',
      priority: 'low',
      created_at: '2026-11-18T14:00:00Z',
      updated_at: '2026-11-19T16:40:00Z'
    },
    {
      workspace_id: 'demo-ws-empty',
      name: 'Empty Sandbox Workspace',
      status: 'open',
      description: 'Illustrative empty workspace state.',
      priority: 'low',
      created_at: '2026-11-22T08:00:00Z',
      updated_at: '2026-11-22T08:00:00Z'
    }
  ],
  tasks: [
    {
      task_id: 'demo-t01',
      workspace_id: 'demo-ws-observatory',
      title: 'Project Intake & Spec Lock',
      status: 'done',
      priority: 'high',
      depends_on: [],
      seq: 1,
      harness: 'Codex (Design Sample)',
      elapsed: '08m 12s',
      budget: '15m',
      stepLog: [
        '09:10:02 [intake] Locked 6-tab spatial cockpit contract',
        '09:14:40 [spec] Verified zero Savant backend endpoints',
        '09:18:14 [done] Published baseline DAG manifest'
      ],
      created_at: '2026-11-20T09:10:00Z',
      updated_at: '2026-11-21T10:00:00Z'
    },
    {
      task_id: 'demo-t02',
      workspace_id: 'demo-ws-observatory',
      title: 'Design System Tokens & Glass Rim',
      status: 'done',
      priority: 'medium',
      depends_on: ['demo-t01'],
      seq: 2,
      harness: 'Gemini (Design Sample)',
      elapsed: '12m 05s',
      budget: '20m',
      stepLog: [
        '10:02:11 [tokens] Synced Clear / Liquid / Tinted alpha bounds',
        '10:08:45 [wcag] Verified Dark & Light >= 4.5:1 AA contrast',
        '10:14:16 [done] Exported tokens.json 1:1'
      ],
      created_at: '2026-11-20T09:30:00Z',
      updated_at: '2026-11-21T15:20:00Z'
    },
    {
      task_id: 'demo-t03',
      workspace_id: 'demo-ws-observatory',
      title: 'Build Topological Canvas Core',
      status: 'in-progress',
      priority: 'critical',
      depends_on: ['demo-t01'],
      seq: 3,
      harness: 'Claude (Design Sample)',
      elapsed: '14m 20s',
      budget: '30m',
      stepLog: [
        '11:02:14 [depth=1] Verified Kahn topological DAG sort',
        '11:02:19 [edge] Routed 10 fiber-optic Bezier conduits',
        '11:02:24 [state] Active — wiring OR/AND filter pills'
      ],
      created_at: '2026-11-21T16:00:00Z',
      updated_at: '2026-11-23T20:10:00Z'
    },
    {
      task_id: 'demo-t04',
      workspace_id: 'demo-ws-observatory',
      title: 'Content & Provenance Copy Audit',
      status: 'ready',
      priority: 'medium',
      depends_on: ['demo-t01'],
      seq: 4,
      harness: 'Perplexity (Design Sample)',
      elapsed: '04m 48s',
      budget: '15m',
      stepLog: [
        '11:10:05 [audit] Checked illustrative city anchor disclosure',
        '11:14:53 [ready] Pending final inspector review'
      ],
      created_at: '2026-11-21T16:15:00Z',
      updated_at: '2026-11-23T21:00:00Z'
    },
    {
      task_id: 'demo-t05',
      workspace_id: 'demo-ws-observatory',
      title: 'Design Contrast & APCA Review',
      status: 'ready',
      priority: 'medium',
      depends_on: ['demo-t02'],
      seq: 5,
      harness: 'Gemini (Design Sample)',
      elapsed: '06m 10s',
      budget: '20m',
      stepLog: [
        '11:18:00 [contrast] Sampled glass plates over sunlit clouds',
        '11:24:10 [ready] Machado-2009 shape+color audit passed'
      ],
      created_at: '2026-11-22T09:00:00Z',
      updated_at: '2026-11-23T22:00:00Z'
    },
    {
      task_id: 'demo-t06',
      workspace_id: 'demo-ws-observatory',
      title: 'Validation & Bridge Security Gate',
      status: 'blocked',
      priority: 'critical',
      depends_on: ['demo-t03'],
      seq: 6,
      harness: 'xAI (Design Sample)',
      elapsed: '02m 15s',
      budget: '15m',
      stepLog: [
        '11:26:01 [gate] Checked Host/Origin loopback allowlist',
        '11:28:16 [blocked] Waiting on Build Topological Canvas Core'
      ],
      created_at: '2026-11-22T10:00:00Z',
      updated_at: '2026-11-23T22:30:00Z'
    },
    {
      task_id: 'demo-t07',
      workspace_id: 'demo-ws-observatory',
      title: 'Release Candidate Packaging',
      status: 'todo',
      priority: 'high',
      depends_on: ['demo-t04', 'demo-t05', 'demo-t06'],
      seq: 7,
      harness: 'Codex (Design Sample)',
      elapsed: '00m 00s',
      budget: '25m',
      stepLog: [
        '11:30:00 [queued] Waiting on 3 upstream dependencies'
      ],
      created_at: '2026-11-23T08:00:00Z',
      updated_at: '2026-11-24T00:00:00Z'
    },
    {
      task_id: 'demo-s01',
      workspace_id: 'demo-ws-shader',
      title: 'Calibrate Rayleigh atmosphere Fresnel rim',
      status: 'done',
      priority: 'medium',
      depends_on: [],
      seq: 1,
      harness: 'Gemini (Design Sample)',
      elapsed: '09m 30s',
      budget: '15m',
      stepLog: [
        '12:00:04 [shader] Tuned atmospheric ice scattering rim',
        '12:09:34 [done] Locked limb luminance curve'
      ],
      created_at: '2026-11-21T12:00:00Z',
      updated_at: '2026-11-22T12:00:00Z'
    },
    {
      task_id: 'demo-s02',
      workspace_id: 'demo-ws-shader',
      title: 'Boost night-side city lights falloff',
      status: 'in-progress',
      priority: 'high',
      depends_on: ['demo-s01'],
      seq: 2,
      harness: 'DeepSeek (Design Sample)',
      elapsed: '07m 44s',
      budget: '20m',
      stepLog: [
        '13:01:12 [shader] Isolated champagne-gold lights from navy floor',
        '13:08:56 [active] Profiling terminator smoothness'
      ],
      created_at: '2026-11-22T13:00:00Z',
      updated_at: '2026-11-23T14:00:00Z'
    },
    {
      task_id: 'demo-s03',
      workspace_id: 'demo-ws-shader',
      title: 'Validate 2D SVG fallback label clearances',
      status: 'todo',
      priority: 'medium',
      depends_on: ['demo-s02'],
      seq: 3,
      harness: 'xAI (Design Sample)',
      elapsed: '00m 00s',
      budget: '10m',
      stepLog: [
        '15:00:00 [queued] Pending night-side city lights shader'
      ],
      created_at: '2026-11-23T15:00:00Z',
      updated_at: '2026-11-23T18:15:00Z'
    },
    {
      task_id: 'demo-i01',
      workspace_id: 'demo-ws-inventory',
      title: 'Catalog legacy surface tokens',
      status: 'done',
      priority: 'low',
      depends_on: [],
      seq: 1,
      harness: 'OpenCode (Design Sample)',
      elapsed: '05m 12s',
      budget: '10m',
      stepLog: [
        '14:10:00 [inventory] Indexed 124 legacy CSS variables',
        '14:15:12 [done] Mapped compatibility aliases'
      ],
      created_at: '2026-11-18T14:10:00Z',
      updated_at: '2026-11-19T12:00:00Z'
    },
    {
      task_id: 'demo-i02',
      workspace_id: 'demo-ws-inventory',
      title: 'Archive retired V2 telemetry notes',
      status: 'todo',
      priority: 'low',
      depends_on: [],
      seq: 2,
      harness: 'GrokBot (Design Sample)',
      elapsed: '00m 00s',
      budget: '10m',
      stepLog: [
        '15:00:00 [queued] Pending cleanup phase p5'
      ],
      created_at: '2026-11-18T15:00:00Z',
      updated_at: '2026-11-19T16:40:00Z'
    }
  ]
};

const pipelineState = {
  mode: 'demo', // 'demo' (Design Sample default) | 'live' (Local Offline Preview)
  status: 'ready',
  error: null,
  workspaceFilter: 'open',
  statusFilters: new Set(),
  priorityFilters: new Set(),
  searchQuery: '',
  selectedWorkspaceId: 'demo-ws-observatory',
  selectedTaskId: 'demo-t03',
  scope: 'focused',
  unlinkedExpanded: false,
  viewport: {
    tx: 0,
    ty: 0,
    scale: 1
  },
  worldBounds: {
    width: 960,
    height: 460
  },
  layoutCache: {
    nodes: [],
    edges: [],
    unlinkedTasks: [],
    depthMap: new Map(),
    totalTasksInWorkspace: 0,
    totalEdgesInWorkspace: 0,
    mode: 'dag'
  }
};

function mapTaskStage(rawStatus) {
  const s = String(rawStatus || '').trim().toLowerCase();
  if (s === 'blocked' || s === 'hold' || s === 'on-hold') return 'blocked';
  if (s === 'ready' || s === 'in-progress' || s === 'in_progress' || s === 'active' || s === 'running') {
    return 'active';
  }
  if (s === 'done' || s === 'completed' || s === 'closed') return 'done';
  return 'todo';
}

function stageDisplayLabel(stageKey) {
  if (stageKey === 'done') return 'Done';
  if (stageKey === 'blocked') return 'Blocked';
  if (stageKey === 'active') return 'Active';
  return 'Todo';
}

function formatStatusLabel(rawStatus) {
  const s = String(rawStatus || 'todo').trim().toLowerCase();
  if (!s) return 'Todo';
  return s.replace(/[-_]/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatPriorityLabel(rawPriority) {
  const p = String(rawPriority || 'medium').trim().toLowerCase();
  return p.charAt(0).toUpperCase() + p.slice(1);
}

function formatTimestamp(raw) {
  if (!raw) return 'Unavailable';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function activeDataset() {
  return pipelineState.mode === 'demo' ? DEMO_SNAPSHOT : null;
}

function computeWorkspaceStats(dataset) {
  if (!dataset || !Array.isArray(dataset.workspaces)) {
    return { workspaces: [], tasksByWs: new Map(), edgesByWs: new Map() };
  }
  const tasksByWs = new Map();
  const edgesByWs = new Map();
  const tasks = Array.isArray(dataset.tasks) ? dataset.tasks : [];

  tasks.forEach((task) => {
    const wid = String(task.workspace_id || '');
    if (!tasksByWs.has(wid)) tasksByWs.set(wid, []);
    tasksByWs.get(wid).push(task);
    const deps = Array.isArray(task.depends_on) ? task.depends_on : [];
    edgesByWs.set(wid, (edgesByWs.get(wid) || 0) + deps.length);
  });

  const workspaces = dataset.workspaces.map((ws) => {
    const wid = String(ws.workspace_id || '');
    const wsTasks = tasksByWs.get(wid) || [];
    const wsEdges = edgesByWs.get(wid) || 0;
    const doneCount = wsTasks.filter((t) => mapTaskStage(t.status) === 'done').length;
    const progressPct = wsTasks.length ? Math.round((doneCount / wsTasks.length) * 100) : 0;
    return {
      ...ws,
      workspace_id: wid,
      taskCount: wsTasks.length,
      edgeCount: wsEdges,
      doneCount,
      progressPct,
      isOpen: String(ws.status || '').trim().toLowerCase() === 'open'
    };
  });

  workspaces.sort((a, b) => {
    if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;
    if ((b.edgeCount > 0) !== (a.edgeCount > 0)) return b.edgeCount > 0 ? 1 : -1;
    if (b.edgeCount !== a.edgeCount) return b.edgeCount - a.edgeCount;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });

  return { workspaces, tasksByWs, edgesByWs };
}

function emitSnapshotSync() {
  const dataset = activeDataset();
  const { workspaces } = computeWorkspaceStats(dataset);
  const railCount = document.getElementById('rail-count-pipelines');
  if (railCount) railCount.textContent = String(workspaces.length || 0);
  const tmWs = document.getElementById('tm-workspaces');
  if (tmWs && dataset && dataset.summary) {
    tmWs.textContent = String(dataset.summary.workspaces_total ?? workspaces.length);
  }
  const tmTasks = document.getElementById('tm-tasks');
  if (tmTasks && dataset && dataset.summary) {
    tmTasks.textContent = String(dataset.summary.tasks_total ?? 0);
  }

  window.dispatchEvent(
    new CustomEvent('veta:pipelines-snapshot', {
      detail: {
        mode: pipelineState.mode,
        status: pipelineState.status,
        error: pipelineState.error,
        summary: dataset && dataset.summary ? { ...dataset.summary } : null,
        workspaces,
        tasks: dataset && Array.isArray(dataset.tasks) ? dataset.tasks.map((t) => ({ ...t })) : []
      }
    })
  );
}

function pickDefaultWorkspaceId(workspaces) {
  if (!workspaces.length) return null;
  const anyWithEdges = workspaces.find((w) => w.edgeCount > 0);
  if (anyWithEdges) return anyWithEdges.workspace_id;
  const firstOpen = workspaces.find((w) => w.isOpen);
  return firstOpen ? firstOpen.workspace_id : workspaces[0].workspace_id;
}

function getFilteredWorkspaces(workspaces, tasksByWs) {
  const q = pipelineState.searchQuery.trim().toLowerCase();
  return workspaces.filter((ws) => {
    if (pipelineState.workspaceFilter === 'open' && !ws.isOpen) return false;
    if (pipelineState.workspaceFilter === 'edges' && ws.edgeCount === 0) return false;
    if (!q) return true;
    const wsMatch =
      String(ws.name || '').toLowerCase().includes(q) ||
      String(ws.workspace_id || '').toLowerCase().includes(q) ||
      String(ws.description || '').toLowerCase().includes(q);
    if (wsMatch) return true;
    const wsTasks = tasksByWs ? (tasksByWs.get(ws.workspace_id) || []) : [];
    return wsTasks.some((t) => String(t.title || '').toLowerCase().includes(q));
  });
}

function getFilteredTasks(wsTasks) {
  const hasStatus = pipelineState.statusFilters.size > 0;
  const hasPriority = pipelineState.priorityFilters.size > 0;
  return wsTasks.filter((t) => {
    const stageKey = mapTaskStage(t.status);
    const priorityKey = String(t.priority || 'medium').trim().toLowerCase();
    // OR within status group
    if (hasStatus && !pipelineState.statusFilters.has(stageKey)) return false;
    // AND across priority group
    if (hasPriority && !pipelineState.priorityFilters.has(priorityKey)) return false;
    return true;
  });
}

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([key, val]) => {
    el.setAttribute(key, String(val));
  });
  return el;
}

function wrapTitleLines(title, maxChars = 24) {
  const words = String(title || 'Untitled task').trim().split(/\s+/);
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length === 1) {
        const rest = words.slice(i).join(' ');
        lines.push(rest.length > maxChars ? `${rest.slice(0, maxChars - 1)}…` : rest);
        return lines;
      }
      current = word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

/* ==========================================================================
   TOPOLOGICAL DEPTH LAYOUT & CRITICAL PATH ENGINE
   ========================================================================== */

function buildTopologicalFlowLayout(allWsTasks, includeUnlinked = false) {
  const byId = new Map(allWsTasks.map((t) => [String(t.task_id), t]));
  const inEdges = new Map();
  const outEdges = new Map();
  const rawEdges = [];

  allWsTasks.forEach((t) => {
    const tid = String(t.task_id);
    inEdges.set(tid, []);
    outEdges.set(tid, []);
  });

  allWsTasks.forEach((t) => {
    const targetId = String(t.task_id);
    const deps = Array.isArray(t.depends_on) ? t.depends_on : [];
    deps.forEach((rawDep) => {
      const sourceId = String(rawDep);
      if (byId.has(sourceId) && sourceId !== targetId) {
        if (!inEdges.get(targetId).includes(sourceId)) {
          inEdges.get(targetId).push(sourceId);
          outEdges.get(sourceId).push(targetId);
          rawEdges.push({ sourceId, targetId });
        }
      }
    });
  });

  if (rawEdges.length === 0) {
    return buildZeroEdgeConstellationLayout(allWsTasks);
  }

  const connectedIds = new Set();
  rawEdges.forEach(({ sourceId, targetId }) => {
    connectedIds.add(sourceId);
    connectedIds.add(targetId);
  });

  const connectedTasks = includeUnlinked
    ? [...allWsTasks]
    : allWsTasks.filter((t) => connectedIds.has(String(t.task_id)));
  const unlinkedTasks = includeUnlinked
    ? []
    : allWsTasks.filter((t) => !connectedIds.has(String(t.task_id)));

  const depthMap = new Map();
  const remainingIn = new Map();
  connectedTasks.forEach((t) => {
    const tid = String(t.task_id);
    depthMap.set(tid, 0);
    remainingIn.set(tid, (inEdges.get(tid) || []).length);
  });

  const queue = [];
  connectedTasks.forEach((t) => {
    const tid = String(t.task_id);
    if ((remainingIn.get(tid) || 0) === 0) queue.push(tid);
  });

  const topoOrder = [];
  const visited = new Set();
  while (queue.length > 0) {
    const u = queue.shift();
    if (visited.has(u)) continue;
    visited.add(u);
    topoOrder.push(u);

    const children = outEdges.get(u) || [];
    children.forEach((v) => {
      const candidateDepth = (depthMap.get(u) || 0) + 1;
      if (candidateDepth > (depthMap.get(v) || 0)) {
        depthMap.set(v, candidateDepth);
      }
      remainingIn.set(v, (remainingIn.get(v) || 0) - 1);
      if (remainingIn.get(v) <= 0 && !visited.has(v)) {
        queue.push(v);
      }
    });
  }

  connectedTasks.forEach((t) => {
    const tid = String(t.task_id);
    if (!visited.has(tid)) {
      topoOrder.push(tid);
    }
  });

  const distToLeaf = new Map();
  for (let i = topoOrder.length - 1; i >= 0; i -= 1) {
    const u = topoOrder[i];
    const children = (outEdges.get(u) || []).filter((v) => (depthMap.get(v) || 0) > (depthMap.get(u) || 0));
    if (children.length === 0) {
      distToLeaf.set(u, 0);
    } else {
      let maxChild = 0;
      children.forEach((v) => {
        maxChild = Math.max(maxChild, 1 + (distToLeaf.get(v) || 0));
      });
      distToLeaf.set(u, maxChild);
    }
  }

  let globalMaxChain = 0;
  topoOrder.forEach((u) => {
    globalMaxChain = Math.max(globalMaxChain, (depthMap.get(u) || 0) + (distToLeaf.get(u) || 0));
  });

  const criticalEdgeKeys = new Set();
  rawEdges.forEach(({ sourceId, targetId }) => {
    const tTask = byId.get(targetId);
    const sDepth = depthMap.get(sourceId) || 0;
    const tDepth = depthMap.get(targetId) || 0;
    const tTail = distToLeaf.get(targetId) || 0;
    const onLongestChain = sDepth + 1 + tTail >= globalMaxChain && tDepth === sDepth + 1;
    const isBlockedOrActiveFlow =
      mapTaskStage(tTask && tTask.status) === 'blocked' ||
      (mapTaskStage(tTask && tTask.status) === 'active' && String(tTask && tTask.priority).toLowerCase() === 'critical');

    if (onLongestChain || isBlockedOrActiveFlow) {
      criticalEdgeKeys.add(`${sourceId}->${targetId}`);
    }
  });

  const maxDepth = Math.max(0, ...Array.from(depthMap.values()));
  const columns = Array.from({ length: maxDepth + 1 }, () => []);
  connectedTasks.forEach((t) => {
    const d = depthMap.get(String(t.task_id)) || 0;
    columns[d].push(t);
  });

  const nodePositions = new Map();
  let maxRows = 1;

  columns.forEach((col, depthIdx) => {
    if (depthIdx === 0) {
      col.sort((a, b) => (Number(a.seq) || 0) - (Number(b.seq) || 0));
    } else {
      col.sort((a, b) => {
        const avgParentY = (task) => {
          const parents = inEdges.get(String(task.task_id)) || [];
          const ys = parents.map((pid) => nodePositions.get(pid)?.y).filter((y) => typeof y === 'number');
          if (!ys.length) return 99999;
          return ys.reduce((acc, v) => acc + v, 0) / ys.length;
        };
        const diff = avgParentY(a) - avgParentY(b);
        if (Math.abs(diff) > 1) return diff;
        return (Number(a.seq) || 0) - (Number(b.seq) || 0);
      });
    }

    maxRows = Math.max(maxRows, col.length);
    col.forEach((t, rowIdx) => {
      const tid = String(t.task_id);
      const x = WORLD_PAD + depthIdx * (NODE_W + COL_GAP);
      const y = NODES_TOP_Y + rowIdx * (NODE_H + ROW_GAP);
      nodePositions.set(tid, {
        task: t,
        depth: depthIdx,
        stageKey: mapTaskStage(t.status),
        inCount: (inEdges.get(tid) || []).length,
        outCount: (outEdges.get(tid) || []).length,
        x,
        y,
        w: NODE_W,
        h: NODE_H
      });
    });
  });

  const tallestHeight = maxRows * NODE_H + Math.max(0, maxRows - 1) * ROW_GAP;
  columns.forEach((col) => {
    if (col.length < maxRows) {
      const colHeight = col.length * NODE_H + Math.max(0, col.length - 1) * ROW_GAP;
      const yShift = Math.round((tallestHeight - colHeight) / 2);
      col.forEach((t) => {
        const pos = nodePositions.get(String(t.task_id));
        if (pos) pos.y += yShift;
      });
    }
  });

  const colHeaders = columns.map((col, depthIdx) => {
    let label = `Depth ${depthIdx}`;
    if (depthIdx === 0) label = 'Root / Intake';
    else if (depthIdx === maxDepth && maxDepth > 0) label = 'Downstream Leaves';
    else label = `Chain Step ${depthIdx}`;
    return {
      depthIdx,
      label,
      count: col.length,
      x: WORLD_PAD + depthIdx * (NODE_W + COL_GAP),
      y: HEADER_Y,
      width: NODE_W
    };
  });

  const nodes = Array.from(nodePositions.values());
  const routedEdges = rawEdges.map(({ sourceId, targetId }) => {
    const src = nodePositions.get(sourceId);
    const dst = nodePositions.get(targetId);
    if (!src || !dst) return null;

    const x1 = src.x + src.w;
    const y1 = src.y + src.h / 2;
    const x2 = dst.x;
    const y2 = dst.y + dst.h / 2;

    let d = '';
    if (x2 > x1 + 8) {
      const dx = Math.max(32, (x2 - x1) * 0.48);
      d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    } else {
      const arcY = Math.min(src.y, dst.y) - 28;
      const sx = src.x + src.w / 2;
      const ex = dst.x + dst.w / 2;
      d = `M ${sx} ${src.y} C ${sx} ${arcY}, ${ex} ${arcY}, ${ex} ${dst.y}`;
    }

    const key = `${sourceId}->${targetId}`;
    let edgeState = 'ready';
    if (criticalEdgeKeys.has(key)) {
      edgeState = 'critical';
    } else if (src.stageKey === 'done' && dst.stageKey === 'done') {
      edgeState = 'done';
    } else if (dst.stageKey === 'todo') {
      edgeState = 'todo';
    }

    return { sourceId, targetId, d, edgeState };
  }).filter(Boolean);

  const totalWidth = WORLD_PAD * 2 + columns.length * NODE_W + Math.max(0, columns.length - 1) * COL_GAP;
  const totalHeight = NODES_TOP_Y + tallestHeight + WORLD_PAD;

  return {
    layoutMode: 'dag',
    colHeaders,
    nodes,
    edges: routedEdges,
    unlinkedTasks,
    depthMap,
    bounds: {
      width: Math.max(480, totalWidth),
      height: Math.max(260, totalHeight)
    }
  };
}

function buildZeroEdgeConstellationLayout(allWsTasks) {
  const buckets = new Map(STAGES.map((s) => [s.key, []]));
  allWsTasks.forEach((t) => {
    buckets.get(mapTaskStage(t.status)).push(t);
  });

  const colHeaders = [];
  const nodes = [];
  const depthMap = new Map();
  let colIdx = 0;
  let maxRows = 1;

  STAGES.forEach((st) => {
    const list = buckets.get(st.key) || [];
    if (!list.length) return;
    maxRows = Math.max(maxRows, list.length);
    const x = WORLD_PAD + colIdx * (NODE_W + CONSTELLATION_COL_GAP);

    colHeaders.push({
      depthIdx: colIdx,
      label: st.label,
      count: list.length,
      x,
      y: HEADER_Y,
      width: NODE_W
    });

    list.forEach((t, rowIdx) => {
      const tid = String(t.task_id);
      depthMap.set(tid, 0);
      nodes.push({
        task: t,
        depth: 0,
        stageKey: st.key,
        inCount: 0,
        outCount: 0,
        x,
        y: NODES_TOP_Y + rowIdx * (NODE_H + ROW_GAP),
        w: NODE_W,
        h: NODE_H
      });
    });

    colIdx += 1;
  });

  const totalWidth = WORLD_PAD * 2 + Math.max(1, colIdx) * NODE_W + Math.max(0, colIdx - 1) * CONSTELLATION_COL_GAP;
  const totalHeight = NODES_TOP_Y + maxRows * NODE_H + Math.max(0, maxRows - 1) * ROW_GAP + WORLD_PAD;

  return {
    layoutMode: 'constellation',
    colHeaders,
    nodes,
    edges: [],
    unlinkedTasks: [],
    depthMap,
    bounds: {
      width: Math.max(480, totalWidth),
      height: Math.max(260, totalHeight)
    }
  };
}

/* ==========================================================================
   VIEWPORT PAN / ZOOM / FIT
   ========================================================================== */

function applyViewportTransform() {
  const viewportGroup = document.getElementById('pipeline-svg-viewport');
  const zoomReadout = document.getElementById('pipeline-zoom-readout');
  if (viewportGroup) {
    const { tx, ty, scale } = pipelineState.viewport;
    viewportGroup.setAttribute('transform', `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale.toFixed(4)})`);
  }
  if (zoomReadout) {
    zoomReadout.textContent = `${Math.round(pipelineState.viewport.scale * 100)}%`;
  }
}

function getSafeCanvasRect() {
  const canvasEl = document.getElementById('pipeline-flow-canvas');
  const cw = (canvasEl && canvasEl.clientWidth) || (typeof window !== 'undefined' && window.innerWidth) || 1440;
  const ch = (canvasEl && canvasEl.clientHeight) || (typeof window !== 'undefined' && window.innerHeight) || 900;

  const inspector = document.getElementById('pipeline-task-inspector');
  const inspCollapsed = inspector && inspector.getAttribute('data-collapsed') === 'true';
  const inspWidth = inspCollapsed ? 32 : ((inspector && inspector.offsetWidth) || 328) + 32;

  const safeLeft = 292;
  const safeRight = cw - inspWidth;
  const safeTop = 136;
  const safeBottom = ch - (pipelineState.layoutCache.unlinkedTasks.length > 0 ? 132 : 112);

  return {
    cw,
    ch,
    left: safeLeft,
    top: safeTop,
    width: Math.max(320, safeRight - safeLeft),
    height: Math.max(240, safeBottom - safeTop)
  };
}

function fitView() {
  const safe = getSafeCanvasRect();
  const { width, height } = pipelineState.worldBounds;
  const scaleX = (safe.width - 24) / Math.max(1, width);
  const scaleY = (safe.height - 24) / Math.max(1, height);
  const scale = Math.max(0.36, Math.min(1.18, Math.min(scaleX, scaleY)));
  const tx = safe.left + (safe.width - width * scale) / 2;
  const ty = safe.top + Math.max(0, (safe.height - height * scale) / 2);

  pipelineState.viewport = { tx, ty, scale };
  applyViewportTransform();
}

function zoomBy(factor) {
  const safe = getSafeCanvasRect();
  const cx = safe.left + safe.width / 2;
  const cy = safe.top + safe.height / 2;

  const oldScale = pipelineState.viewport.scale;
  const nextScale = Math.max(0.28, Math.min(2.2, oldScale * factor));
  const ratio = nextScale / oldScale;

  pipelineState.viewport = {
    scale: nextScale,
    tx: cx - (cx - pipelineState.viewport.tx) * ratio,
    ty: cy - (cy - pipelineState.viewport.ty) * ratio
  };
  applyViewportTransform();
}

function panBy(dx, dy) {
  pipelineState.viewport = {
    ...pipelineState.viewport,
    tx: pipelineState.viewport.tx + dx,
    ty: pipelineState.viewport.ty + dy
  };
  applyViewportTransform();
}

/* ==========================================================================
   RENDERING: FILTERS, WORKSPACE PICKER, UNLINKED TRAY, SVG GRAPH, INSPECTOR
   ========================================================================== */

function syncModeButtonsDom() {
  document.querySelectorAll('[data-pipeline-mode]').forEach((btn) => {
    const active = btn.getAttribute('data-pipeline-mode') === pipelineState.mode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  document.querySelectorAll('[data-workspace-filter]').forEach((btn) => {
    const active = btn.getAttribute('data-workspace-filter') === pipelineState.workspaceFilter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('[data-pipeline-status]').forEach((btn) => {
    const key = btn.getAttribute('data-pipeline-status');
    const active = pipelineState.statusFilters.has(key);
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('[data-pipeline-priority]').forEach((btn) => {
    const key = btn.getAttribute('data-pipeline-priority');
    const active = pipelineState.priorityFilters.has(key);
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function renderTruthAndStatus() {
  const statusPill = document.getElementById('pipeline-status-indicator');
  if (!statusPill) return;
  const label = statusPill.querySelector('span:last-child');

  if (pipelineState.mode === 'demo') {
    statusPill.className = 'v4-badge is-amber';
    statusPill.setAttribute('data-source', 'demo');
    if (label) label.textContent = 'Design Sample';
  } else {
    statusPill.className = 'v4-badge is-error';
    statusPill.setAttribute('data-source', 'offline');
    if (label) label.textContent = 'Offline Preview';
  }
}

function renderWorkspaceList() {
  const listEl = document.getElementById('pipeline-project-list');
  const countEl = document.getElementById('pipeline-ws-count');
  const subtitleEl = document.getElementById('pipeline-workspace-subtitle');
  const emptyEl = document.getElementById('pipeline-ws-empty');
  const emptyTextEl = document.getElementById('pipeline-ws-empty-text');
  const activeNameEl = document.getElementById('pipeline-active-ws-name');
  const activeCountsEl = document.getElementById('pipeline-active-ws-counts');

  const dataset = activeDataset();
  const { workspaces, tasksByWs } = computeWorkspaceStats(dataset);
  const filtered = getFilteredWorkspaces(workspaces, tasksByWs);

  if (pipelineState.mode !== 'demo') {
    if (activeNameEl) activeNameEl.textContent = 'Offline State Preview';
    if (activeCountsEl) activeCountsEl.textContent = 'Design Sample paused';
  } else if (filtered.length > 0) {
    if (!filtered.some((w) => w.workspace_id === pipelineState.selectedWorkspaceId)) {
      pipelineState.selectedWorkspaceId = pickDefaultWorkspaceId(filtered);
    }
    const activeWs = filtered.find((w) => w.workspace_id === pipelineState.selectedWorkspaceId) || filtered[0];
    if (activeNameEl) activeNameEl.textContent = activeWs.name || activeWs.workspace_id;
    if (activeCountsEl) activeCountsEl.textContent = `${activeWs.taskCount} tasks · ${activeWs.edgeCount} edges`;
  } else {
    if (activeNameEl) activeNameEl.textContent = 'No matching workspace';
    if (activeCountsEl) activeCountsEl.textContent = '0 tasks · 0 edges';
  }

  if (!listEl) return;
  listEl.replaceChildren();

  if (pipelineState.mode !== 'demo') {
    if (countEl) countEl.textContent = '0';
    if (subtitleEl) subtitleEl.textContent = 'Offline preview · Zero network calls';
    if (emptyEl) emptyEl.hidden = true;
    const li = document.createElement('li');
    li.className = 'pipeline-list-state';
    const p = document.createElement('p');
    p.textContent = 'Offline / Snapshot preview active. Switch back to Design Sample to inspect DAG flows.';
    li.appendChild(p);
    listEl.appendChild(li);
    return;
  }

  if (countEl) countEl.textContent = String(filtered.length);
  if (subtitleEl) subtitleEl.textContent = 'Design sample · Topology';

  if (!filtered.length) {
    if (emptyEl) emptyEl.hidden = false;
    if (emptyTextEl) {
      emptyTextEl.textContent = 'No workspaces match this filter.';
    }
    return;
  }
  if (emptyEl) emptyEl.hidden = true;

  filtered.forEach((ws) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'presentation');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pipeline-ws-btn';
    btn.setAttribute('role', 'option');
    btn.setAttribute('data-workspace-id', ws.workspace_id);
    btn.setAttribute('aria-selected', String(ws.workspace_id === pipelineState.selectedWorkspaceId));

    const top = document.createElement('span');
    top.className = 'pipeline-ws-top';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'pipeline-ws-name';
    nameSpan.textContent = ws.name || ws.workspace_id;

    const statusBadge = document.createElement('span');
    statusBadge.className = 'pipeline-ws-status is-demo';
    statusBadge.textContent = ws.isOpen ? 'Sample · Open' : 'Sample · Closed';
    top.append(nameSpan, statusBadge);

    const meta = document.createElement('span');
    meta.className = 'pipeline-ws-meta';
    const tSpan = document.createElement('span');
    tSpan.textContent = `${ws.taskCount} tasks`;
    const eSpan = document.createElement('span');
    eSpan.textContent = `${ws.edgeCount} edges`;
    meta.append(tSpan, eSpan);

    const prog = document.createElement('span');
    prog.className = 'pipeline-ws-progress';
    const bar = document.createElement('span');
    bar.className = 'pipeline-ws-progress-bar';
    bar.style.width = `${ws.progressPct}%`;
    prog.appendChild(bar);

    btn.append(top, meta, prog);
    btn.addEventListener('click', () => {
      selectWorkspace(ws.workspace_id);
      toggleWorkspacePopover(false);
    });
    li.appendChild(btn);
    listEl.appendChild(li);
  });
}

function renderUnlinkedRibbon(unlinkedTasks) {
  const ribbon = document.getElementById('pipeline-unlinked-ribbon');
  const summary = document.getElementById('pipeline-unlinked-summary');
  const drawer = document.getElementById('pipeline-unlinked-list');
  const toggleBtn = document.getElementById('btn-toggle-unlinked');
  if (!ribbon || !summary || !drawer || !toggleBtn) return;

  if (!unlinkedTasks || unlinkedTasks.length === 0) {
    ribbon.hidden = true;
    drawer.replaceChildren();
    return;
  }

  ribbon.hidden = false;
  summary.textContent = `Unlinked tasks (${unlinkedTasks.length})`;
  ribbon.setAttribute('data-expanded', String(pipelineState.unlinkedExpanded));
  toggleBtn.setAttribute('aria-expanded', String(pipelineState.unlinkedExpanded));
  drawer.hidden = !pipelineState.unlinkedExpanded;

  drawer.replaceChildren();
  unlinkedTasks.forEach((task) => {
    const tid = String(task.task_id);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'pipeline-unlinked-chip';
    chip.setAttribute('data-unlinked-task', tid);
    chip.setAttribute('aria-pressed', String(tid === pipelineState.selectedTaskId));

    const dot = document.createElement('span');
    dot.className = `legend-dot ${mapTaskStage(task.status) === 'done' ? 'is-green' : mapTaskStage(task.status) === 'active' ? 'is-amber' : 'is-blue'}`;

    const title = document.createElement('span');
    title.className = 'pipeline-unlinked-chip-title';
    title.textContent = task.title || tid;

    chip.append(dot, title);
    chip.addEventListener('click', () => selectTask(tid));
    drawer.appendChild(chip);
  });
}

function renderStageGlyph(stageKey, x, y) {
  const g = createSvgEl('g', { class: 'pipeline-node-status-glyph' });
  if (stageKey === 'done') {
    g.appendChild(createSvgEl('circle', { cx: x + 6, cy: y + 6, r: 6, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.4' }));
    g.appendChild(createSvgEl('path', { d: `M ${x + 3} ${y + 6} L ${x + 5.2} ${y + 8.2} L ${x + 9.2} ${y + 4}`, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  } else if (stageKey === 'blocked') {
    g.appendChild(createSvgEl('path', { d: `M ${x + 6} ${y + 1} L ${x + 11.5} ${y + 11} L ${x + 0.5} ${y + 11} Z`, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linejoin': 'round' }));
  } else if (stageKey === 'active') {
    g.appendChild(createSvgEl('circle', { cx: x + 6, cy: y + 6, r: 5.5, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.4' }));
    g.appendChild(createSvgEl('circle', { cx: x + 6, cy: y + 6, r: 2.5, fill: 'currentColor' }));
  } else {
    g.appendChild(createSvgEl('circle', { cx: x + 6, cy: y + 6, r: 5, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.4' }));
  }
  return g;
}

function highlightSelectionOnSvg() {
  const selectedId = pipelineState.selectedTaskId;
  const { edges } = pipelineState.layoutCache;
  const connected = new Set();

  if (selectedId) {
    connected.add(selectedId);
    edges.forEach((edge) => {
      if (edge.sourceId === selectedId || edge.targetId === selectedId) {
        connected.add(edge.sourceId);
        connected.add(edge.targetId);
      }
    });
  }

  document.querySelectorAll('#pipeline-svg .pipeline-node').forEach((nodeEl) => {
    const tid = nodeEl.getAttribute('data-task-node');
    const isSelected = tid === selectedId;
    const isConnected = Boolean(selectedId && !isSelected && connected.has(tid));
    nodeEl.classList.toggle('is-selected', isSelected);
    nodeEl.classList.toggle('is-connected', isConnected);
    nodeEl.setAttribute('aria-pressed', String(isSelected));
  });

  document.querySelectorAll('#pipeline-svg .pipeline-edge-group').forEach((edgeEl) => {
    const src = edgeEl.getAttribute('data-edge-source');
    const dst = edgeEl.getAttribute('data-edge-target');
    const isSelected = Boolean(selectedId && (src === selectedId || dst === selectedId));
    const isDimmed = Boolean(selectedId && !isSelected);
    edgeEl.classList.toggle('is-selected', isSelected);
    edgeEl.classList.toggle('is-dimmed', isDimmed);
    const mid = edgeEl.querySelector('.pipeline-edge-mid');
    if (mid) {
      const state = edgeEl.getAttribute('data-edge-state');
      const marker = isSelected || state === 'critical'
        ? 'url(#pipeline-arrow-active)'
        : state === 'done'
          ? 'url(#pipeline-arrow-done)'
          : state === 'todo'
            ? 'url(#pipeline-arrow-todo)'
            : 'url(#pipeline-arrow-rest)';
      mid.setAttribute('marker-end', marker);
    }
  });

  document.querySelectorAll('#pipeline-unlinked-list .pipeline-unlinked-chip').forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.getAttribute('data-unlinked-task') === selectedId));
  });
}

function renderPipelineGraph() {
  const svg = document.getElementById('pipeline-svg');
  const noticeEl = document.getElementById('pipeline-canvas-notice');
  const noticeText = document.getElementById('pipeline-canvas-notice-text');
  const overlayEl = document.getElementById('pipeline-canvas-overlay');
  const overlayTitle = document.getElementById('pipeline-overlay-title');
  const overlayBody = document.getElementById('pipeline-overlay-body');
  const overlayActions = document.getElementById('pipeline-overlay-actions');
  const scopeBtn = document.getElementById('btn-pipeline-scope');
  const utilityBar = document.getElementById('pipeline-utility-bar');

  if (!svg) return;
  svg.replaceChildren();
  if (utilityBar) utilityBar.hidden = true;
  if (scopeBtn) scopeBtn.hidden = true;

  if (pipelineState.mode !== 'demo') {
    if (noticeEl) {
      noticeEl.hidden = false;
      noticeEl.className = 'pipeline-canvas-notice v4-liquid-glass is-error';
      if (noticeText) noticeText.textContent = 'Offline State Preview · Pure Design Surface (zero backend calls)';
    }
    renderUnlinkedRibbon([]);
    if (overlayEl) {
      overlayEl.hidden = false;
      if (overlayTitle) overlayTitle.textContent = 'Offline / Snapshot state preview';
      if (overlayBody) {
        overlayBody.textContent = 'Pure-design build with zero live backend wiring. Switch back to Design Sample to inspect interactive DAG pipelines.';
      }
      if (overlayActions) overlayActions.hidden = false;
    }
    pipelineState.layoutCache = {
      nodes: [],
      edges: [],
      unlinkedTasks: [],
      depthMap: new Map(),
      totalTasksInWorkspace: 0,
      totalEdgesInWorkspace: 0,
      mode: 'empty'
    };
    renderTaskInspector(null, null, []);
    return;
  }

  const dataset = activeDataset();
  const { workspaces, tasksByWs } = computeWorkspaceStats(dataset);
  const ws = workspaces.find((w) => w.workspace_id === pipelineState.selectedWorkspaceId);

  if (!ws) {
    if (noticeEl) noticeEl.hidden = true;
    renderUnlinkedRibbon([]);
    if (overlayEl) {
      overlayEl.hidden = false;
      if (overlayTitle) overlayTitle.textContent = 'No matching workspace';
      if (overlayBody) overlayBody.textContent = 'Adjust workspace filters or reset to inspect Design Sample pipelines.';
      if (overlayActions) overlayActions.hidden = true;
    }
    renderTaskInspector(null, null, []);
    return;
  }

  const allWsTasks = tasksByWs.get(ws.workspace_id) || [];
  if (allWsTasks.length === 0) {
    if (noticeEl) noticeEl.hidden = true;
    renderUnlinkedRibbon([]);
    if (overlayEl) {
      overlayEl.hidden = false;
      if (overlayTitle) overlayTitle.textContent = 'Empty sandbox workspace';
      if (overlayBody) overlayBody.textContent = 'Design Sample empty state — zero tasks recorded in this sandbox workspace.';
      if (overlayActions) overlayActions.hidden = true;
    }
    pipelineState.layoutCache = {
      nodes: [],
      edges: [],
      unlinkedTasks: [],
      depthMap: new Map(),
      totalTasksInWorkspace: 0,
      totalEdgesInWorkspace: 0,
      mode: 'empty'
    };
    renderTaskInspector(ws, null, []);
    return;
  }

  const filteredTasks = getFilteredTasks(allWsTasks);
  if (filteredTasks.length === 0) {
    if (noticeEl) noticeEl.hidden = true;
    renderUnlinkedRibbon([]);
    if (overlayEl) {
      overlayEl.hidden = false;
      if (overlayTitle) overlayTitle.textContent = 'No tasks match active filters';
      if (overlayBody) overlayBody.textContent = 'Toggle Status (OR) or Priority (AND) chips to broaden the topological view.';
      if (overlayActions) overlayActions.hidden = true;
    }
    pipelineState.layoutCache = {
      nodes: [],
      edges: [],
      unlinkedTasks: [],
      depthMap: new Map(),
      totalTasksInWorkspace: allWsTasks.length,
      totalEdgesInWorkspace: ws.edgeCount,
      mode: 'empty'
    };
    renderTaskInspector(ws, null, allWsTasks);
    return;
  }

  if (overlayEl) overlayEl.hidden = true;

  const isFiltered = pipelineState.statusFilters.size > 0 || pipelineState.priorityFilters.size > 0;
  const layout = buildTopologicalFlowLayout(filteredTasks, isFiltered);
  pipelineState.worldBounds = layout.bounds;
  pipelineState.layoutCache = {
    colHeaders: layout.colHeaders,
    nodes: layout.nodes,
    edges: layout.edges,
    unlinkedTasks: layout.unlinkedTasks,
    depthMap: layout.depthMap,
    totalTasksInWorkspace: allWsTasks.length,
    totalEdgesInWorkspace: ws.edgeCount,
    mode: layout.layoutMode
  };

  renderUnlinkedRibbon(layout.unlinkedTasks);

  if (utilityBar) utilityBar.hidden = false;

  if (noticeEl && noticeText) {
    noticeEl.hidden = false;
    noticeEl.className = 'pipeline-canvas-notice v4-liquid-glass is-demo';
    if (ws.edgeCount === 0) {
      noticeText.textContent = 'Design Sample · Zero dependency edges — grouped by stage';
    } else if (filteredTasks.length < allWsTasks.length) {
      noticeText.textContent = `Design Sample · Filtered ${filteredTasks.length} of ${allWsTasks.length} tasks`;
    } else {
      noticeText.textContent = 'Design Sample · Illustrative topological DAG';
    }
  }

  if (!filteredTasks.some((t) => String(t.task_id) === pipelineState.selectedTaskId)) {
    const firstConnected = layout.nodes[0]?.task;
    pipelineState.selectedTaskId = String((firstConnected || filteredTasks[0]).task_id);
  }

  const defs = createSvgEl('defs');
  const makeMarker = (id, cls) => {
    const m = createSvgEl('marker', {
      id,
      viewBox: '0 0 10 10',
      refX: 8.5,
      refY: 5,
      markerWidth: 6,
      markerHeight: 6,
      orient: 'auto-start-reverse'
    });
    m.appendChild(createSvgEl('path', { d: 'M 0 1 L 9 5 L 0 9 z', class: cls }));
    return m;
  };
  defs.append(
    makeMarker('pipeline-arrow-rest', 'pipeline-arrow-rest'),
    makeMarker('pipeline-arrow-active', 'pipeline-arrow-active'),
    makeMarker('pipeline-arrow-done', 'pipeline-arrow-done'),
    makeMarker('pipeline-arrow-todo', 'pipeline-arrow-todo')
  );
  svg.appendChild(defs);

  const viewportGroup = createSvgEl('g', { id: 'pipeline-svg-viewport' });

  const colDividerGap = layout.layoutMode === 'constellation' ? CONSTELLATION_COL_GAP : COL_GAP;
  layout.colHeaders.forEach((col, idx) => {
    if (idx > 0) {
      viewportGroup.appendChild(
        createSvgEl('line', {
          x1: col.x - colDividerGap / 2,
          y1: HEADER_Y,
          x2: col.x - colDividerGap / 2,
          y2: layout.bounds.height - WORLD_PAD,
          class: 'pipeline-depth-divider'
        })
      );
    }

    viewportGroup.appendChild(
      createSvgEl('rect', {
        x: col.x,
        y: col.y,
        width: col.width,
        height: HEADER_H,
        rx: 10,
        class: 'pipeline-depth-header-bg'
      })
    );

    const titleText = createSvgEl('text', {
      x: col.x + 12,
      y: col.y + 21,
      class: 'pipeline-depth-title'
    });
    titleText.textContent = col.label;
    viewportGroup.appendChild(titleText);

    const countText = createSvgEl('text', {
      x: col.x + col.width - 12,
      y: col.y + 21,
      'text-anchor': 'end',
      class: 'pipeline-depth-count'
    });
    countText.textContent = String(col.count);
    viewportGroup.appendChild(countText);
  });

  const edgesLayer = createSvgEl('g', { class: 'pipeline-edges-layer' });
  layout.edges.forEach(({ sourceId, targetId, d, edgeState }) => {
    const group = createSvgEl('g', {
      class: `pipeline-edge-group${edgeState === 'critical' ? ' is-critical' : ''}`,
      'data-edge-source': sourceId,
      'data-edge-target': targetId,
      'data-edge-state': edgeState
    });

    const markerUrl =
      edgeState === 'critical'
        ? 'url(#pipeline-arrow-active)'
        : edgeState === 'done'
          ? 'url(#pipeline-arrow-done)'
          : edgeState === 'todo'
            ? 'url(#pipeline-arrow-todo)'
            : 'url(#pipeline-arrow-rest)';

    group.appendChild(createSvgEl('path', { d, class: 'pipeline-edge-halo' }));
    group.appendChild(createSvgEl('path', { d, class: 'pipeline-edge-mid', 'marker-end': markerUrl }));
    group.appendChild(createSvgEl('path', { d, class: 'pipeline-edge-core' }));
    edgesLayer.appendChild(group);
  });
  viewportGroup.appendChild(edgesLayer);

  const nodesLayer = createSvgEl('g', { class: 'pipeline-nodes-layer' });
  const renderedTitles = new Map(filteredTasks.map((task) => {
    const tid = String(task.task_id);
    return [tid, wrapTitleLines(task.title || tid, 24)];
  }));
  const hasTitleCollision = new Set([...renderedTitles.values()].map((lines) => lines.join(' '))).size < renderedTitles.size;
  const cardNumbers = new Map([...renderedTitles.keys()].sort().map((tid, index) => [tid, index + 1]));

  layout.nodes.forEach(({ task, stageKey, inCount, outCount, x, y, w, h }) => {
    const tid = String(task.task_id);
    const priority = String(task.priority || 'medium').toLowerCase();
    const cardNumber = hasTitleCollision ? cardNumbers.get(tid) : null;

    const g = createSvgEl('g', {
      class: 'pipeline-node',
      transform: `translate(${x}, ${y})`,
      'data-task-node': tid,
      'data-stage': stageKey,
      'data-priority': priority,
      tabindex: '0',
      role: 'button',
      'aria-pressed': String(tid === pipelineState.selectedTaskId),
      'aria-label': `${task.title || tid}${cardNumber ? ` · Card ${cardNumber}` : ''} · ${formatStatusLabel(task.status)}`
    });

    const titleEl = createSvgEl('title');
    titleEl.textContent = `${task.title || tid} (${tid})`;
    g.appendChild(titleEl);

    g.appendChild(createSvgEl('rect', { x: 0, y: 0, width: w, height: h, rx: 14, class: 'pipeline-node-box' }));
    g.appendChild(createSvgEl('line', { x1: 14, y1: 1, x2: w - 14, y2: 1, class: 'pipeline-node-specular' }));

    g.appendChild(renderStageGlyph(stageKey, 12, 11));
    const stageText = createSvgEl('text', { x: 30, y: 21, class: 'pipeline-node-stage-chip' });
    stageText.textContent = stageDisplayLabel(stageKey);
    g.appendChild(stageText);
    g.appendChild(createSvgEl('circle', { cx: w - 16, cy: 17, r: 3.5, class: 'pipeline-node-priority-dot' }));

    const lines = cardNumber
      ? wrapTitleLines(`#${cardNumber} ${renderedTitles.get(tid).join(' ')}`, 24)
      : renderedTitles.get(tid);
    lines.forEach((line, idx) => {
      const tEl = createSvgEl('text', { x: 14, y: 42 + idx * 17, class: 'pipeline-node-title' });
      tEl.textContent = line;
      g.appendChild(tEl);
    });

    const ioLabel = `${inCount} in · ${outCount} out`;
    const pillW = 94;
    const pillH = 20;
    g.appendChild(
      createSvgEl('rect', {
        x: w - pillW - 10,
        y: h - pillH - 6,
        width: pillW,
        height: pillH,
        rx: 10,
        class: 'pipeline-node-dep-pill'
      })
    );
    const ioText = createSvgEl('text', {
      x: w - pillW / 2 - 10,
      y: h - 12,
      'text-anchor': 'middle',
      class: 'pipeline-node-dep-text'
    });
    ioText.textContent = ioLabel;
    g.appendChild(ioText);

    g.addEventListener('click', (e) => {
      e.stopPropagation();
      selectTask(tid);
    });
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        selectTask(tid);
      }
    });

    nodesLayer.appendChild(g);
  });

  viewportGroup.appendChild(nodesLayer);
  svg.appendChild(viewportGroup);

  highlightSelectionOnSvg();
  fitView();

  const selectedTask = filteredTasks.find((t) => String(t.task_id) === pipelineState.selectedTaskId) || null;
  renderTaskInspector(ws, selectedTask, allWsTasks);
}

function renderTaskInspector(ws, task, allWsTasks) {
  const emptyEl = document.getElementById('pipeline-inspector-empty');
  const contentEl = document.getElementById('pipeline-inspector-content');
  const subtitleEl = document.getElementById('pipeline-inspector-subtitle');
  const titleEl = document.getElementById('pipeline-task-title');
  const statusEl = document.getElementById('pipeline-task-status');
  const priorityEl = document.getElementById('pipeline-task-priority');
  const depthEl = document.getElementById('pipeline-task-depth');
  const idEl = document.getElementById('pipeline-task-id');
  const wsEl = document.getElementById('pipeline-task-workspace');
  const stageEl = document.getElementById('pipeline-task-stage');
  const harnessNoteEl = document.getElementById('pipeline-task-harness-note');
  const tsEl = document.getElementById('pipeline-task-timestamps');
  const depsEl = document.getElementById('pipeline-task-deps');
  const dependentsEl = document.getElementById('pipeline-task-dependents');
  const logEl = document.getElementById('pipeline-run-log');

  if (subtitleEl) {
    subtitleEl.textContent = pipelineState.mode === 'demo'
      ? 'Design Sample · Stage breakdown'
      : 'Offline preview · Zero network';
  }

  if (!task || !ws) {
    if (emptyEl) emptyEl.hidden = false;
    if (contentEl) contentEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (contentEl) contentEl.hidden = false;

  const tid = String(task.task_id || '');
  const stageKey = mapTaskStage(task.status);
  const depth = pipelineState.layoutCache.depthMap.get(tid);

  if (titleEl) titleEl.textContent = task.title || tid;
  if (statusEl) {
    statusEl.className = `pipeline-status-badge is-${stageKey}`;
    const glyph = stageKey === 'done' ? '✓' : stageKey === 'blocked' ? '▲' : stageKey === 'active' ? '●' : '○';
    statusEl.textContent = `${glyph} ${formatStatusLabel(task.status)}`;
  }
  if (priorityEl) priorityEl.textContent = `Priority: ${formatPriorityLabel(task.priority)}`;
  if (depthEl) depthEl.textContent = typeof depth === 'number' ? `Depth ${depth}` : 'Unlinked';
  if (idEl) idEl.textContent = tid || '—';
  if (wsEl) wsEl.textContent = `${ws.name} (Design Sample)`;
  if (stageEl) stageEl.textContent = stageDisplayLabel(stageKey);
  if (harnessNoteEl) harnessNoteEl.textContent = task.harness || 'Design Sample — no live backend';
  if (tsEl) {
    tsEl.textContent = `Elapsed ${task.elapsed || '00m 00s'} · Budget ${task.budget || '15m'} · Updated ${formatTimestamp(task.updated_at)}`;
  }
  if (logEl) {
    const lines = Array.isArray(task.stepLog) && task.stepLog.length
      ? task.stepLog
      : ['00:00:00 [sample] No step log lines recorded'];
    logEl.textContent = lines.join('\n');
  }

  const byId = new Map((allWsTasks || []).map((t) => [String(t.task_id), t]));

  if (depsEl) {
    depsEl.replaceChildren();
    const deps = Array.isArray(task.depends_on) ? task.depends_on : [];
    if (deps.length === 0) {
      const noneP = document.createElement('p');
      noneP.className = 'inspector-dd is-prose';
      noneP.textContent = 'None (root task)';
      depsEl.appendChild(noneP);
    } else {
      deps.forEach((depId) => {
        const target = byId.get(String(depId));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'obs-btn obs-btn-ghost pipeline-dep-link';
        const titleSpan = document.createElement('span');
        titleSpan.className = 'pipeline-dep-link-title';
        titleSpan.textContent = target ? target.title : 'External / unindexed task';
        const idSpan = document.createElement('span');
        idSpan.className = 'pipeline-dep-link-id';
        idSpan.textContent = String(depId);
        btn.append(titleSpan, idSpan);
        if (target) btn.addEventListener('click', () => selectTask(String(depId)));
        else btn.disabled = true;
        depsEl.appendChild(btn);
      });
    }
  }

  if (dependentsEl) {
    dependentsEl.replaceChildren();
    const downstream = (allWsTasks || []).filter(
      (candidate) => Array.isArray(candidate.depends_on) && candidate.depends_on.map(String).includes(tid)
    );
    if (downstream.length === 0) {
      const noneP = document.createElement('p');
      noneP.className = 'inspector-dd is-prose';
      noneP.textContent = 'None (leaf task)';
      dependentsEl.appendChild(noneP);
    } else {
      downstream.forEach((child) => {
        const cid = String(child.task_id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'obs-btn obs-btn-ghost pipeline-dep-link';
        const titleSpan = document.createElement('span');
        titleSpan.className = 'pipeline-dep-link-title';
        titleSpan.textContent = child.title || cid;
        const idSpan = document.createElement('span');
        idSpan.className = 'pipeline-dep-link-id';
        idSpan.textContent = cid;
        btn.append(titleSpan, idSpan);
        btn.addEventListener('click', () => selectTask(cid));
        dependentsEl.appendChild(btn);
      });
    }
  }
}

/* ==========================================================================
   STATE ACTIONS & CONTROLLER API
   ========================================================================== */

function toggleWorkspacePopover(forceOpen) {
  const popover = document.getElementById('pipeline-workspace-popover');
  const trigger = document.getElementById('btn-workspace-picker');
  if (!popover || !trigger) return;
  const open = typeof forceOpen === 'boolean' ? forceOpen : popover.hidden;
  popover.hidden = !open;
  trigger.setAttribute('aria-expanded', String(open));
  if (open) {
    const search = document.getElementById('pipeline-workspace-search');
    if (search) search.focus();
  }
}

function selectWorkspace(workspaceId) {
  const targetId = String(workspaceId || '');
  const dataset = activeDataset();
  const { workspaces, tasksByWs } = computeWorkspaceStats(dataset);
  const filtered = getFilteredWorkspaces(workspaces, tasksByWs);
  if (workspaces.some((w) => w.workspace_id === targetId) && !filtered.some((w) => w.workspace_id === targetId)) {
    pipelineState.workspaceFilter = 'all';
    pipelineState.searchQuery = '';
    const searchInput = document.getElementById('pipeline-workspace-search');
    if (searchInput) searchInput.value = '';
    syncModeButtonsDom();
  }
  pipelineState.selectedWorkspaceId = targetId;
  pipelineState.selectedTaskId = null;
  pipelineState.unlinkedExpanded = false;
  renderWorkspaceList();
  renderPipelineGraph();
}

function selectTask(taskId) {
  const dataset = activeDataset();
  const { workspaces, tasksByWs } = computeWorkspaceStats(dataset);
  const ws = workspaces.find((w) => w.workspace_id === pipelineState.selectedWorkspaceId);
  if (!ws) return;
  const allWsTasks = tasksByWs.get(ws.workspace_id) || [];
  const task = allWsTasks.find((t) => String(t.task_id) === String(taskId));
  if (!task) return;

  pipelineState.selectedTaskId = String(taskId);
  highlightSelectionOnSvg();
  renderTaskInspector(ws, task, allWsTasks);
}

function setMode(nextMode) {
  const normalized = nextMode === 'live' ? 'live' : 'demo';
  pipelineState.mode = normalized;
  pipelineState.status = normalized === 'demo' ? 'ready' : 'error';
  pipelineState.error = normalized === 'demo' ? null : 'Offline state preview (pure design surface)';
  pipelineState.unlinkedExpanded = false;
  syncModeButtonsDom();
  renderTruthAndStatus();
  renderWorkspaceList();
  renderPipelineGraph();
  emitSnapshotSync();
}

function setScope(nextScope) {
  pipelineState.unlinkedExpanded = nextScope === 'all';
  renderUnlinkedRibbon(pipelineState.layoutCache.unlinkedTasks);
  const scopeBtn = document.getElementById('btn-pipeline-scope');
  if (scopeBtn && pipelineState.layoutCache.unlinkedTasks.length > 0) {
    scopeBtn.textContent = pipelineState.unlinkedExpanded
      ? 'Hide unlinked'
      : `Unlinked (${pipelineState.layoutCache.unlinkedTasks.length})`;
  }
  fitView();
}

function refresh() {
  pipelineState.status = pipelineState.mode === 'demo' ? 'ready' : 'error';
  syncModeButtonsDom();
  renderTruthAndStatus();
  renderWorkspaceList();
  renderPipelineGraph();
  emitSnapshotSync();
}

function setupCanvasInteractions() {
  const canvasEl = document.getElementById('pipeline-flow-canvas');
  if (!canvasEl) return;

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvasEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.button !== 1) return;
    if (e.target && e.target.closest && e.target.closest('.pipeline-node, button, a[href], input, select, textarea, [contenteditable], [role="button"]')) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvasEl.classList.add('is-dragging');
    if (typeof canvasEl.setPointerCapture === 'function') {
      try {
        canvasEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure
      }
    }
  });

  canvasEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    panBy(dx, dy);
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    canvasEl.classList.remove('is-dragging');
  };

  canvasEl.addEventListener('pointerup', endDrag);
  canvasEl.addEventListener('pointercancel', endDrag);

  canvasEl.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12);
      }
    },
    { passive: false }
  );

  canvasEl.addEventListener('keydown', (e) => {
    const panStep = 48;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      panBy(panStep, 0);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      panBy(-panStep, 0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      panBy(0, panStep);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      panBy(0, -panStep);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoomBy(1.15);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      zoomBy(1 / 1.15);
    } else if (e.key === '0') {
      e.preventDefault();
      fitView();
    }
  });

  document.querySelectorAll('[data-graph-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-graph-action');
      if (action === 'zoom-in') zoomBy(1.18);
      else if (action === 'zoom-out') zoomBy(1 / 1.18);
      else if (action === 'fit') fitView();
    });
  });
}

function setupPipelineControls() {
  document.querySelectorAll('[data-pipeline-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-pipeline-mode');
      if (mode && mode !== pipelineState.mode) setMode(mode);
    });
  });

  document.querySelectorAll('[data-workspace-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-workspace-filter');
      if (filter) {
        pipelineState.workspaceFilter = filter;
        syncModeButtonsDom();
        renderWorkspaceList();
        renderPipelineGraph();
      }
    });
  });

  document.querySelectorAll('[data-pipeline-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-pipeline-status');
      if (!key) return;
      if (pipelineState.statusFilters.has(key)) pipelineState.statusFilters.delete(key);
      else pipelineState.statusFilters.add(key);
      syncModeButtonsDom();
      renderPipelineGraph();
    });
  });

  document.querySelectorAll('[data-pipeline-priority]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-pipeline-priority');
      if (!key) return;
      if (pipelineState.priorityFilters.has(key)) pipelineState.priorityFilters.delete(key);
      else pipelineState.priorityFilters.add(key);
      syncModeButtonsDom();
      renderPipelineGraph();
    });
  });

  const pickerBtn = document.getElementById('btn-workspace-picker');
  if (pickerBtn) {
    pickerBtn.addEventListener('click', () => toggleWorkspacePopover());
  }

  document.addEventListener('click', (e) => {
    const popover = document.getElementById('pipeline-workspace-popover');
    const trigger = document.getElementById('btn-workspace-picker');
    if (!popover || popover.hidden) return;
    if (!popover.contains(e.target) && (!trigger || !trigger.contains(e.target))) {
      toggleWorkspacePopover(false);
    }
  });

  const refreshBtn = document.getElementById('btn-pipeline-refresh');
  if (refreshBtn) refreshBtn.addEventListener('click', () => refresh());

  const overlayRetryBtn = document.getElementById('btn-overlay-retry');
  if (overlayRetryBtn) overlayRetryBtn.addEventListener('click', () => refresh());

  const overlayDemoBtn = document.getElementById('btn-overlay-demo');
  if (overlayDemoBtn) overlayDemoBtn.addEventListener('click', () => setMode('demo'));

  const searchInput = document.getElementById('pipeline-workspace-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      pipelineState.searchQuery = searchInput.value;
      renderWorkspaceList();
      renderPipelineGraph();
    });
  }

  const resetBtn = document.getElementById('btn-pipeline-ws-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      pipelineState.workspaceFilter = 'all';
      pipelineState.statusFilters.clear();
      pipelineState.priorityFilters.clear();
      pipelineState.searchQuery = '';
      if (searchInput) searchInput.value = '';
      syncModeButtonsDom();
      renderWorkspaceList();
      renderPipelineGraph();
    });
  }

  const toggleUnlinkedBtn = document.getElementById('btn-toggle-unlinked');
  if (toggleUnlinkedBtn) {
    toggleUnlinkedBtn.addEventListener('click', () => {
      setScope(pipelineState.unlinkedExpanded ? 'focused' : 'all');
    });
  }

  const scopeBtn = document.getElementById('btn-pipeline-scope');
  if (scopeBtn) {
    scopeBtn.addEventListener('click', () => {
      setScope(pipelineState.unlinkedExpanded ? 'focused' : 'all');
    });
  }

  const inspToggle = document.getElementById('btn-toggle-pipeline-inspector');
  const inspPanel = document.getElementById('pipeline-task-inspector');
  if (inspToggle && inspPanel) {
    inspToggle.addEventListener('click', () => {
      const collapsed = inspPanel.getAttribute('data-collapsed') === 'true';
      const next = !collapsed;
      inspPanel.setAttribute('data-collapsed', String(next));
      inspToggle.setAttribute('aria-expanded', String(!next));
      inspToggle.textContent = next ? 'Show' : 'Hide';
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('veta:inspector-toggle', { detail: { panelId: 'pipeline-task-inspector', collapsed: next } }));
      }
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(fitView);
    });
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener(
      'resize',
      () => {
        if (pipelineState.layoutCache.nodes.length > 0) fitView();
      },
      { passive: true }
    );
  }
}

function getState() {
  const dataset = activeDataset();
  const { workspaces, tasksByWs } = computeWorkspaceStats(dataset);
  const filtered = getFilteredWorkspaces(workspaces, tasksByWs);
  return {
    mode: pipelineState.mode,
    status: pipelineState.status,
    error: pipelineState.error,
    workspaceFilter: pipelineState.workspaceFilter,
    statusFilters: Array.from(pipelineState.statusFilters),
    priorityFilters: Array.from(pipelineState.priorityFilters),
    searchQuery: pipelineState.searchQuery,
    selectedWorkspaceId: pipelineState.selectedWorkspaceId,
    selectedTaskId: pipelineState.selectedTaskId,
    scope: pipelineState.unlinkedExpanded ? 'all' : 'focused',
    viewport: { ...pipelineState.viewport },
    transform: { ...pipelineState.viewport },
    summary: dataset && dataset.summary ? { ...dataset.summary } : null,
    visibleWorkspaceCount: filtered.length,
    visibleTaskCount: pipelineState.layoutCache.nodes.length,
    visibleEdgeCount: pipelineState.layoutCache.edges.length,
    unlinkedTaskCount: pipelineState.layoutCache.unlinkedTasks.length,
    totalTasksInWorkspace: pipelineState.layoutCache.totalTasksInWorkspace,
    totalEdgesInWorkspace: pipelineState.layoutCache.totalEdgesInWorkspace,
    layoutMode: pipelineState.layoutCache.mode,
    colHeaders: Array.isArray(pipelineState.layoutCache.colHeaders)
      ? pipelineState.layoutCache.colHeaders.map((c) => ({ ...c }))
      : []
  };
}

function initPipelines() {
  setupPipelineControls();
  setupCanvasInteractions();

  window.__vetaPipelines = {
    setMode,
    selectWorkspace,
    selectTask,
    fitView,
    zoomBy,
    panBy,
    refresh,
    setScope,
    getState,
    getLayout: () => ({ ...pipelineState.layoutCache })
  };

  refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPipelines);
} else {
  initPipelines();
}
