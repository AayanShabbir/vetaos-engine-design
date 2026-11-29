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

const NODE_W = 184;
const NODE_H = 96;
const COL_GAP = 32;
const CONSTELLATION_COL_GAP = 48;
const ROW_GAP = 20;
const HEADER_Y = 0;
const HEADER_H = 34;
const NODES_TOP_Y = 54;
const WORLD_PAD = 24;

// The Engine roster and pipeline assignments share the same harness registry.
const WORKFLOW_HARNESS_CYCLE = (window.VetaOrbs?.harnesses || []).map(h => h.name);

const DEMO_SNAPSHOT = {
  status: 'ok',
  source: 'design_sample',
  metadata_only: true,
  read_only: true,
  note: 'Illustrative dataset. Antigravity run_workflow topological flow only, zero backend wiring.',
  fetched_at: '2026-11-26T00:00:00Z',
  summary: {
    workspaces_total: 4,
    workspaces_open: 3,
    tasks_total: 12,
    dependency_edges: 12
  },
  workspaces: [
    {
      workspace_id: 'demo-ws-observatory',
      name: 'Harness Orchestration',
      status: 'open',
      description: 'Illustrative Antigravity run_workflow topological pipeline across all 7 harnesses.',
      priority: 'high',
      created_at: '2026-11-20T09:00:00Z',
      updated_at: '2026-11-26T00:00:00Z'
    },
    {
      workspace_id: 'demo-ws-shader',
      name: 'Earth Shader Calibration',
      status: 'open',
      description: 'Illustrative sequential calibration chain.',
      priority: 'medium',
      created_at: '2026-11-21T11:30:00Z',
      updated_at: '2026-11-25T18:15:00Z'
    },
    {
      workspace_id: 'demo-ws-inventory',
      name: 'Inventory cleanup',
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
      title: 'phase: Intake & Lock',
      status: 'done',
      priority: 'high',
      depends_on: [],
      seq: 1,
      harness: 'Antigravity',
      gateState: 'VERIFIED',
      workspaceMode: 'inherit',
      verifier: 'Codex',
      elapsed: '08m 12s',
      budget: '15m',
      stepLog: [
        '09:10:02 [phase] Locked 10-harness control plane contract',
        '09:14:40 [spec] Verified zero Savant backend endpoints',
        '09:18:14 [done] Published baseline DAG manifest'
      ],
      created_at: '2026-11-20T09:10:00Z',
      updated_at: '2026-11-25T10:00:00Z'
    },
    {
      task_id: 'demo-t02',
      workspace_id: 'demo-ws-observatory',
      title: 'parallel: Tokens + Shell UI',
      status: 'done',
      priority: 'medium',
      depends_on: ['demo-t01'],
      seq: 2,
      harness: 'Gemini',
      gateState: 'VERIFIED',
      workspaceMode: 'inherit',
      verifier: 'Claude',
      elapsed: '12m 05s',
      budget: '20m',
      stepLog: [
        '10:02:11 [parallel] Synced 7 --hv-harness-* spectral tokens',
        '10:08:45 [wcag] Verified Dark & Light >= 4.5:1 AA contrast',
        '10:14:16 [done] Exported tokens.json 1:1'
      ],
      created_at: '2026-11-20T09:30:00Z',
      updated_at: '2026-11-25T15:20:00Z'
    },
    {
      task_id: 'demo-t03',
      workspace_id: 'demo-ws-observatory',
      title: 'pipeline: Worker Execution (Core)',
      status: 'in-progress',
      priority: 'critical',
      depends_on: ['demo-t01'],
      seq: 3,
      harness: 'Claude',
      gateState: 'AWAITING APPROVAL',
      workspaceMode: 'branch',
      verifier: 'Codex',
      elapsed: '14m 20s',
      budget: '30m',
      stepLog: [
        '11:02:14 [depth=1] Verified Kahn topological DAG sort',
        '11:02:19 [edge] Routed 10 fiber-optic Bezier conduits',
        '11:02:24 [state] Awaiting Codex epistemic gate approval'
      ],
      created_at: '2026-11-21T16:00:00Z',
      updated_at: '2026-11-26T20:10:00Z'
    },
    {
      task_id: 'demo-t04',
      workspace_id: 'demo-ws-observatory',
      title: 'parallel: UI Polish & Local Lint',
      status: 'ready',
      priority: 'medium',
      depends_on: ['demo-t01'],
      seq: 4,
      harness: 'Cursor',
      gateState: 'UNVERIFIED',
      workspaceMode: 'share',
      verifier: 'Antigravity',
      elapsed: '04m 48s',
      budget: '15m',
      stepLog: [
        '11:10:05 [parallel] Aligned Prism Dock & control bar centerlines',
        '11:14:53 [ready] Pending Antigravity gate check'
      ],
      created_at: '2026-11-21T16:15:00Z',
      updated_at: '2026-11-26T21:00:00Z'
    },
    {
      task_id: 'demo-t05',
      workspace_id: 'demo-ws-observatory',
      title: 'phase: Red-Green SHA Gate',
      status: 'ready',
      priority: 'medium',
      depends_on: ['demo-t02', 'demo-t03'],
      seq: 5,
      harness: 'Hermes',
      gateState: 'AWAITING APPROVAL',
      workspaceMode: 'branch',
      verifier: 'Codex',
      elapsed: '06m 10s',
      budget: '20m',
      stepLog: [
        '11:18:00 [phase] Ran test_design_system.py & test_engine_ui.cjs',
        '11:24:10 [ready] Red-Green SHA captured (2/3 repairs)'
      ],
      created_at: '2026-11-22T09:00:00Z',
      updated_at: '2026-11-26T22:00:00Z'
    },
    {
      task_id: 'demo-t06',
      workspace_id: 'demo-ws-observatory',
      title: 'phase: Independent Verify',
      status: 'blocked',
      priority: 'critical',
      depends_on: ['demo-t03', 'demo-t04'],
      seq: 6,
      harness: 'Codex',
      gateState: 'BLOCKED',
      workspaceMode: 'share',
      verifier: 'Gemini',
      elapsed: '02m 15s',
      budget: '15m',
      stepLog: [
        '11:26:01 [gate] Checked Host/Origin loopback allowlist',
        '11:28:16 [blocked] Waiting on Worker Execution & UI Polish'
      ],
      created_at: '2026-11-22T10:00:00Z',
      updated_at: '2026-11-26T22:30:00Z'
    },
    {
      task_id: 'demo-t07',
      workspace_id: 'demo-ws-observatory',
      title: 'phase: Release Signoff',
      status: 'todo',
      priority: 'high',
      depends_on: ['demo-t04', 'demo-t05', 'demo-t06'],
      seq: 7,
      harness: 'OpenCode',
      gateState: 'UNVERIFIED',
      workspaceMode: 'inherit',
      verifier: 'Codex',
      elapsed: '00m 00s',
      budget: '25m',
      stepLog: [
        '11:30:00 [queued] Waiting on 3 upstream verification gates'
      ],
      created_at: '2026-11-23T08:00:00Z',
      updated_at: '2026-11-26T00:00:00Z'
    },
    {
      task_id: 'demo-s01',
      workspace_id: 'demo-ws-shader',
      title: 'Calibrate Rayleigh atmosphere Fresnel rim',
      status: 'done',
      priority: 'medium',
      depends_on: [],
      seq: 1,
      harness: 'Gemini',
      gateState: 'VERIFIED',
      workspaceMode: 'inherit',
      verifier: 'Claude',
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
      harness: 'Hermes',
      gateState: 'AWAITING APPROVAL',
      workspaceMode: 'branch',
      verifier: 'Codex',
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
      harness: 'Codex',
      gateState: 'UNVERIFIED',
      workspaceMode: 'share',
      verifier: 'Antigravity',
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
      harness: 'Cursor',
      gateState: 'VERIFIED',
      workspaceMode: 'share',
      verifier: 'Antigravity',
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
      harness: 'OpenCode',
      gateState: 'UNVERIFIED',
      workspaceMode: 'inherit',
      verifier: 'Codex',
      elapsed: '00m 00s',
      budget: '10m',
      stepLog: [
        '15:00:00 [queued] Pending local host verification'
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
  customPositions: {},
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

let datasetRevision = 0;
let cachedWorkspaceStats = { dataset: null, revision: -1, result: null };
let lastRenderedWsListKey = '';
const wrappedTitleCache = new Map();
const classBaseFontPxCache = new Map();
let activeGraphEntranceAnim = null;
let hasRenderedPipelineGraph = false;
let pendingRenderRaf = 0;
let pendingRenderFlags = { truth: false, list: false, graph: false, emit: false };

if (typeof document !== 'undefined' && document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
  document.fonts.ready.then(() => {
    wrappedTitleCache.clear();
    classBaseFontPxCache.clear();
  }).catch(() => {});
}

function activeDataset() {
  return pipelineState.mode === 'demo' ? DEMO_SNAPSHOT : null;
}

function computeWorkspaceStats(dataset) {
  if (!dataset || !Array.isArray(dataset.workspaces)) {
    return { workspaces: [], tasksByWs: new Map(), edgesByWs: new Map() };
  }
  if (cachedWorkspaceStats.dataset === dataset && cachedWorkspaceStats.revision === datasetRevision && cachedWorkspaceStats.result) {
    return cachedWorkspaceStats.result;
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

  const result = { workspaces, tasksByWs, edgesByWs };
  cachedWorkspaceStats = { dataset, revision: datasetRevision, result };
  return result;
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

function computeEdgePath(src, dst) {
  const x1 = src.x + src.w;
  const y1 = src.y + src.h / 2;
  const x2 = dst.x;
  const y2 = dst.y + dst.h / 2;

  if (x2 > x1 + 8) {
    const mid = (x1 + x2) / 2;
    const radius = Math.min(8, Math.abs(y2 - y1) / 2, (x2 - x1) / 4);
    const sign = Math.sign(y2 - y1);
    if (!sign) return `M ${x1} ${y1} H ${x2}`;
    return `M ${x1} ${y1} H ${mid - radius} Q ${mid} ${y1} ${mid} ${y1 + sign * radius} V ${y2 - sign * radius} Q ${mid} ${y2} ${mid + radius} ${y2} H ${x2}`;
  }
  const arcY = Math.min(src.y, dst.y) - 32;
  const sx = src.x + src.w / 2;
  const ex = dst.x + dst.w / 2;
  return `M ${sx} ${src.y} V ${arcY + 8} Q ${sx} ${arcY} ${sx + 8} ${arcY} H ${ex - 8} Q ${ex} ${arcY} ${ex} ${arcY + 8} V ${dst.y}`;
}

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

  const wsCustomPos = (pipelineState.customPositions && pipelineState.customPositions[pipelineState.selectedWorkspaceId]) || {};
  nodePositions.forEach((pos, tid) => {
    const saved = wsCustomPos[tid];
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      pos.x = saved.x;
      pos.y = saved.y;
    }
  });

  const colHeaders = columns.map((col, depthIdx) => {
    const labels = ['Intake', 'Build', 'Verify', 'Release'];
    const label = labels[Math.min(depthIdx, labels.length - 1)];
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

    const d = computeEdgePath(src, dst);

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

  const maxNodeRight = nodes.reduce((acc, n) => Math.max(acc, n.x + n.w), 0);
  const maxNodeBottom = nodes.reduce((acc, n) => Math.max(acc, n.y + n.h), 0);
  const totalWidth = Math.max(WORLD_PAD * 2 + columns.length * NODE_W + Math.max(0, columns.length - 1) * COL_GAP, maxNodeRight + WORLD_PAD);
  const totalHeight = Math.max(NODES_TOP_Y + tallestHeight + WORLD_PAD, maxNodeBottom + WORLD_PAD);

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

// Keep DAG text at or above the 11px type floor on screen when fit-to-view scales the world down.
function baseFontPxForNode(node) {
  const cls = node.getAttribute('class') || '';
  if (classBaseFontPxCache.has(cls)) return classBaseFontPxCache.get(cls);
  let fallback = 11;
  if (cls.includes('pipeline-node-title')) fallback = 13;
  else if (cls.includes('pipeline-node-harness-chip')) fallback = 12;
  if (typeof getComputedStyle === 'function') {
    const parsed = parseFloat(getComputedStyle(node).fontSize);
    if (Number.isFinite(parsed) && parsed > 0) fallback = parsed;
  }
  classBaseFontPxCache.set(cls, fallback);
  return fallback;
}

function applyTextFloor(group, scale) {
  if (!group || !(scale > 0)) return;
  if (group._lastTextFloorScale === scale) return;
  group._lastTextFloorScale = scale;
  group.querySelectorAll('text').forEach((node) => {
    const base = baseFontPxForNode(node);
    const nextSize = base * scale < 11 ? `${(11 / scale).toFixed(2)}px` : '';
    if (node.style.fontSize !== nextSize) {
      node.style.fontSize = nextSize;
    }
  });
}

function applyViewportTransform() {
  const viewportGroup = document.getElementById('pipeline-svg-viewport');
  const zoomReadout = document.getElementById('pipeline-zoom-readout');
  if (viewportGroup) {
    const { tx, ty, scale } = pipelineState.viewport;
    viewportGroup.setAttribute('transform', `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale.toFixed(4)})`);
    applyTextFloor(viewportGroup, scale);
  }
  if (zoomReadout) {
    zoomReadout.textContent = `${Math.round(pipelineState.viewport.scale * 100)}%`;
  }
}

function getCanvasFrameMetrics() {
  const canvasEl = document.getElementById('pipeline-flow-canvas');
  const rect = canvasEl && typeof canvasEl.getBoundingClientRect === 'function' ? canvasEl.getBoundingClientRect() : null;
  const cw = (canvasEl && canvasEl.clientWidth) || (rect && rect.width) || Math.max(360, ((typeof window !== 'undefined' && window.innerWidth) || 1440) - 420);
  const ch = (canvasEl && canvasEl.clientHeight) || (rect && rect.height) || Math.max(260, ((typeof window !== 'undefined' && window.innerHeight) || 900) - 180);
  return { cw, ch };
}

function getSafeCanvasRect() {
  const { cw, ch } = getCanvasFrameMetrics();
  const noticeEl = document.getElementById('pipeline-canvas-notice');
  const noticeVisible = Boolean(noticeEl && !noticeEl.hidden);
  const hasUnlinked = pipelineState.layoutCache.unlinkedTasks.length > 0;

  const safeLeft = 16;
  const safeTop = noticeVisible ? 52 : 16;
  const safeRight = Math.max(safeLeft + 240, cw - 16);
  const safeBottom = Math.max(safeTop + 180, ch - (hasUnlinked ? 96 : 56));

  return {
    cw,
    ch,
    left: safeLeft,
    top: safeTop,
    width: Math.max(240, safeRight - safeLeft),
    height: Math.max(180, safeBottom - safeTop)
  };
}

let lastFittedFrame = { w: 0, h: 0 };
let pendingFitRaf = 0;

function scheduleFitOnFrameChange() {
  const maybeFit = () => {
    if (pipelineState.layoutCache.nodes.length <= 0) return;
    const { cw, ch } = getCanvasFrameMetrics();
    if (Math.abs(cw - lastFittedFrame.w) >= 1 || Math.abs(ch - lastFittedFrame.h) >= 1) {
      fitView();
    }
  };
  if (typeof requestAnimationFrame !== 'function') {
    maybeFit();
    return;
  }
  if (pendingFitRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(pendingFitRaf);
  }
  pendingFitRaf = requestAnimationFrame(() => {
    pendingFitRaf = 0;
    maybeFit();
  });
}

function fitView() {
  const safe = getSafeCanvasRect();
  lastFittedFrame = { w: safe.cw, h: safe.ch };
  const { width, height } = pipelineState.worldBounds;
  const padX = Math.min(48, Math.max(16, Math.round(safe.width * 0.05)));
  const padY = Math.min(40, Math.max(16, Math.round(safe.height * 0.06)));
  const scaleX = (safe.width - padX) / Math.max(1, width);
  const scaleY = (safe.height - padY) / Math.max(1, height);
  const scale = Math.max(0.32, Math.min(1.4, Math.min(scaleX, scaleY)));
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
  if (pipelineState.mode === 'demo') {
    statusPill.className = 'sr-only';
    statusPill.setAttribute('data-source', 'demo');
    statusPill.textContent = 'Active Flow';
  } else {
    statusPill.className = 'sr-only';
    statusPill.setAttribute('data-source', 'offline');
    statusPill.textContent = 'Offline Preview';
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
    if (activeCountsEl) activeCountsEl.textContent = 'Snapshot paused';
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

  if (pipelineState.mode !== 'demo') {
    lastRenderedWsListKey = '';
    listEl.replaceChildren();
    if (countEl) countEl.textContent = '0';
    if (subtitleEl) subtitleEl.textContent = 'Offline preview · Zero network calls';
    if (emptyEl) emptyEl.hidden = true;
    const li = document.createElement('li');
    li.className = 'pipeline-list-state';
    const p = document.createElement('p');
    p.textContent = 'Offline / Snapshot preview active. Switch back to Active to inspect DAG flows.';
    li.appendChild(p);
    listEl.appendChild(li);
    return;
  }

  if (countEl) countEl.textContent = String(filtered.length);
  if (subtitleEl) subtitleEl.textContent = '10-harness workflow';

  if (!filtered.length) {
    lastRenderedWsListKey = '';
    listEl.replaceChildren();
    if (emptyEl) emptyEl.hidden = false;
    if (emptyTextEl) {
      emptyTextEl.textContent = 'No workspaces match this filter.';
    }
    return;
  }
  if (emptyEl) emptyEl.hidden = true;

  const listKey = `${pipelineState.mode}|${pipelineState.workspaceFilter}|${pipelineState.searchQuery.trim()}|${datasetRevision}|${filtered.map((w) => `${w.workspace_id}:${w.taskCount}:${w.edgeCount}`).join(',')}`;
  if (listKey === lastRenderedWsListKey) {
    listEl.querySelectorAll('.pipeline-ws-btn').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.getAttribute('data-workspace-id') === pipelineState.selectedWorkspaceId));
    });
    return;
  }
  lastRenderedWsListKey = listKey;
  listEl.replaceChildren();

  filtered.forEach((ws) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'presentation');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pipeline-ws-btn';
    btn.setAttribute('role', 'option');
    btn.setAttribute('data-workspace-id', ws.workspace_id);
    btn.setAttribute('data-testid', 'pipeline-ws-' + ws.workspace_id);
    btn.setAttribute('aria-selected', String(ws.workspace_id === pipelineState.selectedWorkspaceId));

    const top = document.createElement('span');
    top.className = 'pipeline-ws-top';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'pipeline-ws-name';
    nameSpan.textContent = ws.name || ws.workspace_id;

    const statusBadge = document.createElement('span');
    statusBadge.className = 'pipeline-ws-status';
    statusBadge.textContent = ws.isOpen ? 'Open' : 'Closed';
    top.append(nameSpan, statusBadge);

    const meta = document.createElement('span');
    meta.className = 'pipeline-ws-meta';
    const tSpan = document.createElement('span');
    tSpan.textContent = `${ws.taskCount} tasks ·`;
    const eSpan = document.createElement('span');
    const days = Math.max(0, Math.floor((Date.now() - Date.parse(ws.updated_at)) / 86400000));
    eSpan.textContent = ws.updated_at && Number.isFinite(days) ? `updated ${days}d ago` : 'Last run unavailable';
    meta.append(tSpan, eSpan);

    btn.append(top, meta);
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

function gateBadgeInfo(gateState) {
  const g = String(gateState || 'UNVERIFIED').toUpperCase();
  if (g === 'VERIFIED') return { cls: 'is-green', glyph: '✓', label: 'VERIFIED', shortLabel: 'VERIFIED' };
  if (g === 'AWAITING APPROVAL') return { cls: 'is-amber', glyph: '◆', label: 'AWAITING APPROVAL', shortLabel: 'AWAITING' };
  if (g === 'BLOCKED') return { cls: 'is-red', glyph: '▲', label: 'BLOCKED', shortLabel: 'BLOCKED' };
  return { cls: 'is-neutral', glyph: '○', label: 'UNVERIFIED', shortLabel: 'UNVERIFIED' };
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

function isPipelineReducedMotion() {
  if (typeof document !== 'undefined' && document.documentElement?.getAttribute('data-motion') === 'reduced') {
    return true;
  }
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function triggerNodeSelectionPulse(tid) {
  if (isPipelineReducedMotion()) return;
  const nodeEl = document.querySelector(`#pipeline-svg .pipeline-node[data-task-node="${tid}"]`);
  const pulse = nodeEl && nodeEl.querySelector('.pipeline-node-pulse');
  if (pulse && typeof pulse.animate === 'function') {
    if (typeof pulse.getAnimations === 'function') {
      pulse.getAnimations().forEach((animation) => animation.cancel());
    }
    pulse.animate(
      [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.08)' }],
      { duration: 300, easing: 'ease-out' }
    );
  }
}

function activateTaskNode(tid) {
  selectTask(tid);
  triggerNodeSelectionPulse(tid);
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
  const legendEl = document.getElementById('pipeline-stage-legend');

  if (!svg) return;
  if (activeGraphEntranceAnim) {
    try { activeGraphEntranceAnim.cancel(); } catch {}
    activeGraphEntranceAnim = null;
  }
  svg.replaceChildren();
  if (utilityBar) utilityBar.hidden = true;
  if (legendEl) legendEl.hidden = true;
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
        overlayBody.textContent = 'Pure-design build with zero live backend wiring. Switch back to the sample flow to inspect interactive DAG pipelines.';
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
      if (overlayBody) overlayBody.textContent = 'Adjust workspace filters or reset to inspect the sample pipelines.';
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
      if (overlayBody) overlayBody.textContent = 'Empty state. Zero tasks recorded in this sandbox workspace.';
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
  if (legendEl) legendEl.hidden = false;

  if (noticeEl && noticeText) {
    if (ws.edgeCount === 0) {
      noticeEl.hidden = false;
      noticeEl.className = 'pipeline-canvas-notice v4-liquid-glass is-demo';
      noticeText.textContent = 'Unlinked tasks — grouped by stage';
    } else if (filteredTasks.length < allWsTasks.length) {
      noticeEl.hidden = false;
      noticeEl.className = 'pipeline-canvas-notice v4-liquid-glass is-demo';
      noticeText.textContent = `Filtered ${filteredTasks.length} of ${allWsTasks.length} tasks`;
    } else {
      noticeEl.hidden = true;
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
    return [tid, wrapTitleLines(task.title || tid, 20)];
  }));
  const hasTitleCollision = new Set([...renderedTitles.values()].map((lines) => lines.join(' '))).size < renderedTitles.size;
  const cardNumbers = new Map([...renderedTitles.keys()].sort().map((tid, index) => [tid, index + 1]));

  const harnessSpecFor = (raw) => window.VetaOrbs?.harnesses.find(h => h.name === window.VetaOrbs.canonicalHarnessName(raw));

  const nodeLayoutById = new Map(layout.nodes.map((n) => [String(n.task.task_id), n]));
  const refreshConnectedEdgesForNode = (movedId) => {
    document.querySelectorAll('#pipeline-svg .pipeline-edge-group').forEach((edgeEl) => {
      const srcId = edgeEl.getAttribute('data-edge-source');
      const dstId = edgeEl.getAttribute('data-edge-target');
      if (srcId !== movedId && dstId !== movedId) return;
      const src = nodeLayoutById.get(srcId);
      const dst = nodeLayoutById.get(dstId);
      if (!src || !dst) return;
      const d = computeEdgePath(src, dst);
      edgeEl.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
    });
  };

  layout.nodes.forEach((nodeLayout) => {
    const { task, stageKey, inCount, outCount, x, y, w, h } = nodeLayout;
    const tid = String(task.task_id);
    const priority = String(task.priority || 'medium').toLowerCase();
    const cardNumber = hasTitleCollision ? cardNumbers.get(tid) : null;
    const hSpec = harnessSpecFor(task.harness);
    const hSlug = hSpec?.id || 'antigravity';
    const hLabel = window.VetaOrbs.canonicalHarnessName(hSpec?.name || String(task.harness || 'Antigravity'));

    const g = createSvgEl('g', {
      class: 'pipeline-node',
      transform: `translate(${x}, ${y})`,
      'data-task-node': tid,
      'data-stage': stageKey,
      'data-priority': priority,
      'data-harness': hSlug,
      tabindex: '0',
      role: 'button',
      'aria-pressed': String(tid === pipelineState.selectedTaskId),
      'aria-label': `${task.title || tid}${cardNumber ? ` · Card ${cardNumber}` : ''} · ${formatStatusLabel(task.status)}`
    });

    const titleEl = createSvgEl('title');
    titleEl.textContent = task.title || 'Untitled task';
    g.appendChild(titleEl);

    const ch = 10;
    g.appendChild(createSvgEl('polygon', {
      points: `${ch},0 ${w},0 ${w},${h - ch} ${w - ch},${h} 0,${h} 0,${ch}`,
      class: 'pipeline-node-box'
    }));
    g.appendChild(createSvgEl('polygon', {
      points: `${ch},0 ${w},0 ${w},${h - ch} ${w - ch},${h} 0,${h} 0,${ch}`,
      class: 'pipeline-node-pulse', 'aria-hidden': 'true'
    }));
    g.appendChild(createSvgEl('line', { x1: ch + 4, y1: 1, x2: w - 6, y2: 1, class: 'pipeline-node-specular' }));
    g.appendChild(createSvgEl('rect', {
      x: 0,
      y: ch + 2,
      width: 3,
      height: h - ch - 10,
      class: `pipeline-node-accent is-harness-${hSlug}`
    }));

    g.appendChild(createSvgEl('circle', { cx: 18, cy: 18, r: 8, class: `pipeline-harness-orb is-harness-${hSlug}` }));
    if (hSpec?.disc) g.appendChild(createSvgEl('circle', { cx: 18, cy: 18, r: 7, class: 'pipeline-orb-disc' }));
    if (hSpec) g.appendChild(createSvgEl('image', { x: 10, y: 10, width: 16, height: 16, href: hSpec.src }));
    const harnessText = createSvgEl('text', { x: 32, y: 22, class: 'pipeline-node-harness-chip' });
    harnessText.textContent = hLabel;
    g.appendChild(harnessText);

    g.appendChild(createSvgEl('circle', { cx: w - 13, cy: 16, r: 3.5, class: 'pipeline-node-priority-dot' }));

    const titleText = cardNumber ? `#${cardNumber} ${task.title || tid}` : (task.title || tid);
    const titleLine = createSvgEl('text', { x: 10, y: 43, class: 'pipeline-node-title', 'data-full-title': titleText });
    titleLine.textContent = titleText;
    g.appendChild(titleLine);

    const gate = gateBadgeInfo(task.gateState);
    const gatePillW = 78;
    const gatePillH = 20;
    g.appendChild(
      createSvgEl('rect', {
        x: 12,
        y: h - gatePillH - 7,
        width: gatePillW,
        height: gatePillH,
        rx: 3,
        class: `pipeline-node-gate-pill ${gate.cls}`
      })
    );
    const gateText = createSvgEl('text', {
      x: 12 + gatePillW / 2,
      y: h - 13,
      'text-anchor': 'middle',
      class: `pipeline-node-gate-text ${gate.cls}`
    });
    gateText.textContent = gate.shortLabel;
    g.appendChild(gateText);

    const ioLabel = task.elapsed || '—';
    const pillW = 48;
    const pillH = 20;
    g.appendChild(
      createSvgEl('rect', {
        x: w - pillW - 10,
        y: h - pillH - 7,
        width: pillW,
        height: pillH,
        rx: 3,
        class: 'pipeline-node-dep-pill'
      })
    );
    const ioText = createSvgEl('text', {
      x: w - pillW / 2 - 10,
      y: h - 13,
      'text-anchor': 'middle',
      class: 'pipeline-node-dep-text'
    });
    ioText.textContent = ioLabel;
    g.appendChild(ioText);

    let suppressNextClick = false;
    g.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
      e.stopPropagation();
      const startClientX = e.clientX;
      const startClientY = e.clientY;
      const origX = nodeLayout.x;
      const origY = nodeLayout.y;
      const scale = pipelineState.viewport.scale || 1;
      let didDrag = false;

      const onMove = (moveEvt) => {
        const dxScreen = moveEvt.clientX - startClientX;
        const dyScreen = moveEvt.clientY - startClientY;
        if (!didDrag && Math.hypot(dxScreen, dyScreen) < 4) return;
        didDrag = true;
        suppressNextClick = true;
        g.classList.add('is-dragging');
        const nextX = Math.round(origX + dxScreen / scale);
        const nextY = Math.round(origY + dyScreen / scale);
        nodeLayout.x = nextX;
        nodeLayout.y = nextY;
        const wsId = pipelineState.selectedWorkspaceId;
        if (!pipelineState.customPositions[wsId]) pipelineState.customPositions[wsId] = {};
        pipelineState.customPositions[wsId][tid] = { x: nextX, y: nextY };
        g.setAttribute('transform', `translate(${nextX}, ${nextY})`);
        refreshConnectedEdgesForNode(tid);
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        g.classList.remove('is-dragging');
        if (didDrag) {
          selectTask(tid);
          emitSnapshotSync();
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });

    g.addEventListener('click', (e) => {
      e.stopPropagation();
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      activateTaskNode(tid);
    });
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        activateTaskNode(tid);
      }
    });

    nodesLayer.appendChild(g);
  });

  viewportGroup.appendChild(nodesLayer);
  svg.appendChild(viewportGroup);

  // Measure in the live SVG so proportional fonts and long words cannot escape cards (cached per title).
  nodesLayer.querySelectorAll('.pipeline-node-title').forEach((first) => {
    const full = first.getAttribute('data-full-title') || '';
    let lines = wrappedTitleCache.get(full);
    if (!lines) {
      if (typeof first.getComputedTextLength !== 'function') return;
      const words = full.split(/\s+/);
      lines = ['', ''];
      let row = 0;
      for (const word of words) {
        const candidate = lines[row] ? `${lines[row]} ${word}` : word;
        first.textContent = candidate;
        if (first.getComputedTextLength() <= NODE_W - 20) { lines[row] = candidate; continue; }
        if (row === 0 && lines[0]) { row = 1; lines[1] = word; }
        else { lines[row] = candidate; break; }
      }
      const consumed = lines.join(' ').trim();
      if (consumed !== full || (first.textContent = lines[row], first.getComputedTextLength() > NODE_W - 20)) {
        let last = lines[row];
        do { first.textContent = `${last}…`; if (first.getComputedTextLength() <= NODE_W - 20) break; last = last.slice(0, -1); } while (last);
        lines[row] = `${last}…`;
      }
      wrappedTitleCache.set(full, lines);
    }
    first.textContent = lines[0];
    if (lines[1]) {
      const second = createSvgEl('text', { x: 10, y: 59, class: 'pipeline-node-title' });
      second.textContent = lines[1];
      first.parentNode.appendChild(second);
    }
  });

  highlightSelectionOnSvg();
  fitView();

  const shouldAnimateEntrance = hasRenderedPipelineGraph && layout.nodes.length > 0 && !isPipelineReducedMotion() && typeof svg.animate === 'function';
  hasRenderedPipelineGraph = true;
  if (shouldAnimateEntrance) {
    const anim = svg.animate(
      [
        { opacity: 0.01, transform: 'translate3d(0, 4px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' }
      ],
      { duration: 120, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'none' }
    );
    activeGraphEntranceAnim = anim;
    anim.onfinish = () => {
      if (activeGraphEntranceAnim === anim) activeGraphEntranceAnim = null;
    };
    anim.oncancel = () => {
      if (activeGraphEntranceAnim === anim) activeGraphEntranceAnim = null;
    };
  }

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
  const gateEl = document.getElementById('pipeline-task-gate');
  const idEl = document.getElementById('pipeline-task-id');
  const wsEl = document.getElementById('pipeline-task-workspace');
  const stageEl = document.getElementById('pipeline-task-stage');
  const harnessNoteEl = document.getElementById('pipeline-task-harness-note');
  const isolationEl = document.getElementById('pipeline-task-isolation');
  const tsEl = document.getElementById('pipeline-task-timestamps');
  const depsEl = document.getElementById('pipeline-task-deps');
  const dependentsEl = document.getElementById('pipeline-task-dependents');
  const logEl = document.getElementById('pipeline-run-log');

  if (subtitleEl) {
    subtitleEl.textContent = pipelineState.mode === 'demo'
      ? 'Stage breakdown · Interactive'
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
  const gate = gateBadgeInfo(task.gateState);
  const cleanHarness = window.VetaOrbs.canonicalHarnessName(String(task.harness || 'Antigravity').replace(/\s*\(Design Sample\)/i, '').trim());

  if (titleEl) titleEl.textContent = task.title || tid;
  if (statusEl) {
    statusEl.className = `pipeline-status-badge is-${stageKey}`;
    const glyph = stageKey === 'done' ? '✓' : stageKey === 'blocked' ? '▲' : stageKey === 'active' ? '●' : '○';
    statusEl.textContent = `${glyph} ${formatStatusLabel(task.status)}`;
  }
  if (priorityEl) priorityEl.textContent = `Priority: ${formatPriorityLabel(task.priority)}`;
  if (depthEl) depthEl.textContent = typeof depth === 'number' ? `Depth ${depth}` : 'Unlinked';
  if (gateEl) {
    gateEl.className = `status-pill ${gate.cls}`;
    gateEl.textContent = `${gate.glyph} ${gate.label}`;
  }
  if (idEl) idEl.textContent = task.title || tid || '—';
  if (wsEl) wsEl.textContent = ws.name || ws.workspace_id;
  if (stageEl) stageEl.textContent = stageDisplayLabel(stageKey);
  if (harnessNoteEl) harnessNoteEl.textContent = cleanHarness;
  if (isolationEl) isolationEl.textContent = `${task.workspaceMode || 'inherit'} · Verifier: ${window.VetaOrbs.canonicalHarnessName(task.verifier || 'Codex')}`;
  if (tsEl) {
    tsEl.textContent = `Elapsed ${task.elapsed || '00m 00s'} · Budget ${task.budget || '15m'} · Updated ${formatTimestamp(task.updated_at)}`;
  }
  if (logEl) {
    const lines = (allWsTasks || []).flatMap(item => Array.isArray(item.stepLog) ? item.stepLog : []).slice(-6);
    logEl.textContent = lines.length ? lines.join('\n') : 'No sample log entries available.';
  }

  const timeline = document.getElementById('pipeline-timeline');
  const axis = document.getElementById('pipeline-time-axis');
  if (timeline && axis) {
    timeline.replaceChildren();
    const stages = (allWsTasks || []).filter(t => t.elapsed).map(t => {
      const minutes = Number((String(t.elapsed).match(/(\d+)m/) || [])[1] || 0);
      const seconds = Number((String(t.elapsed).match(/(\d+)s/) || [])[1] || 0);
      return { task: t, duration: minutes * 60 + seconds };
    });
    const tickStep = Math.max(300, Math.ceil(stages.reduce((sum, item) => sum + item.duration, 0) / 1200) * 300);
    const total = tickStep * 4;
    let offset = 0;
    stages.forEach(({task: item, duration}) => {
      const row = document.createElement('div');
      row.className = 'pipeline-timeline-row';
      const label = document.createElement('span');
      label.className = 'pipeline-timeline-label';
      label.textContent = item.harness ? window.VetaOrbs.canonicalHarnessName(item.harness) : item.title;
      const track = document.createElement('span');
      track.className = 'pipeline-timeline-track';
      track.title = `${item.title}: ${duration}s`;
      const svgBar = createSvgEl('svg', {
        class: 'pipeline-timeline-svg',
        viewBox: '0 0 100 8',
        preserveAspectRatio: 'none',
        role: 'img',
        'aria-label': `${item.title}: ${duration}s`
      });
      svgBar.appendChild(
        createSvgEl('rect', {
          x: ((offset / total) * 100).toFixed(2),
          y: '0',
          width: Math.max(0.5, (duration / total) * 100).toFixed(2),
          height: '8',
          class: `pipeline-timeline-bar is-${mapTaskStage(item.status)}`
        })
      );
      track.appendChild(svgBar);
      row.append(label, track);
      timeline.appendChild(row);
      offset += duration;
    });
    axis.replaceChildren();
    for (let seconds = 0; seconds <= total; seconds += tickStep) {
      const tick = document.createElement('span');
      tick.textContent = seconds === 0 ? '0s' : `${seconds / 60}m`;
      axis.appendChild(tick);
    }
  }

  const byId = new Map((allWsTasks || []).map((t) => [String(t.task_id), t]));
  const buildLinkBtn = (linkedTask, fallbackId) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'obs-btn obs-btn-ghost pipeline-dep-link';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'pipeline-dep-link-title';
    titleSpan.textContent = linkedTask ? linkedTask.title : 'External dependency';
    const metaSpan = document.createElement('span');
    metaSpan.className = 'pipeline-dep-link-id';
    if (linkedTask) {
      const owner = window.VetaOrbs.canonicalHarnessName(String(linkedTask.harness || 'Engine').replace(/\s*\(Design Sample\)/i, '').trim());
      const lg = gateBadgeInfo(linkedTask.gateState);
      metaSpan.textContent = `${owner} · ${lg.shortLabel}`;
      btn.addEventListener('click', () => selectTask(String(linkedTask.task_id)));
    } else {
      metaSpan.textContent = 'Details unavailable';
      btn.disabled = true;
    }
    btn.append(titleSpan, metaSpan);
    return btn;
  };

  if (depsEl) {
    depsEl.replaceChildren();
    const deps = Array.isArray(task.depends_on) ? task.depends_on : [];
    if (deps.length === 0) {
      const noneP = document.createElement('p');
      noneP.className = 'inspector-dd is-prose';
      noneP.textContent = 'Ready immediately (no prerequisites)';
      depsEl.appendChild(noneP);
    } else {
      deps.forEach((depId) => {
        depsEl.appendChild(buildLinkBtn(byId.get(String(depId)), depId));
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
      noneP.textContent = 'Final milestone in this chain';
      dependentsEl.appendChild(noneP);
    } else {
      downstream.forEach((child) => {
        dependentsEl.appendChild(buildLinkBtn(child, child.task_id));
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

function flushPipelineRender(flags = pendingRenderFlags) {
  const { truth, list, graph, emit } = flags;
  pendingRenderFlags = { truth: false, list: false, graph: false, emit: false };
  if (truth) renderTruthAndStatus();
  if (list) renderWorkspaceList();
  if (graph) renderPipelineGraph();
  if (emit) emitSnapshotSync();
}

function schedulePipelineRender({ truth = false, list = false, graph = true, emit = false } = {}) {
  pendingRenderFlags.truth = pendingRenderFlags.truth || truth;
  pendingRenderFlags.list = pendingRenderFlags.list || list;
  pendingRenderFlags.graph = pendingRenderFlags.graph || graph;
  pendingRenderFlags.emit = pendingRenderFlags.emit || emit;
  if (typeof requestAnimationFrame !== 'function') {
    flushPipelineRender();
    return;
  }
  if (pendingRenderRaf && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(pendingRenderRaf);
  }
  pendingRenderRaf = requestAnimationFrame(() => {
    pendingRenderRaf = 0;
    flushPipelineRender();
  });
}

function selectWorkspace(workspaceId) {
  const targetId = String(workspaceId || '');
  const prevId = pipelineState.selectedWorkspaceId;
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
  if (targetId !== prevId) {
    pipelineState.selectedTaskId = null;
    pipelineState.unlinkedExpanded = false;
  }
  renderWorkspaceList();
  schedulePipelineRender({ graph: true });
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
  const inspPanel = document.getElementById('pipeline-task-inspector');
  if (inspPanel && inspPanel.getAttribute('data-collapsed') === 'true') {
    setInspectorCollapsed(false);
    if (typeof ResizeObserver !== 'function') {
      scheduleFitOnFrameChange();
    }
  }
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
  schedulePipelineRender({ graph: true, emit: true });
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
  if (!hasRenderedPipelineGraph) {
    flushPipelineRender({ truth: true, list: true, graph: true, emit: true });
    return;
  }
  renderTruthAndStatus();
  renderWorkspaceList();
  schedulePipelineRender({ graph: true, emit: true });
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

  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        if (w > 0 && h > 0 && (Math.abs(w - lastFittedFrame.w) >= 1 || Math.abs(h - lastFittedFrame.h) >= 1)) {
          scheduleFitOnFrameChange();
        }
      }
    });
    ro.observe(canvasEl);
  }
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
        schedulePipelineRender({ graph: true });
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
      schedulePipelineRender({ graph: true });
    });
  });

  document.querySelectorAll('[data-pipeline-priority]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-pipeline-priority');
      if (!key) return;
      if (pipelineState.priorityFilters.has(key)) pipelineState.priorityFilters.delete(key);
      else pipelineState.priorityFilters.add(key);
      syncModeButtonsDom();
      schedulePipelineRender({ graph: true });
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
      schedulePipelineRender({ graph: true });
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
      schedulePipelineRender({ graph: true });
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
      setInspectorCollapsed(next);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('veta:inspector-toggle', { detail: { panelId: 'pipeline-task-inspector', collapsed: next } }));
      }
      scheduleFitOnFrameChange();
    });
  }

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      if (window.innerWidth >= 1600) return;
      if (!inspPanel || inspPanel.getAttribute('data-collapsed') === 'true') return;

      const cmdPalette = document.getElementById('command-palette');
      if (cmdPalette && cmdPalette.open) return;
      const spotlight = document.getElementById('veta-spotlight');
      if (spotlight && !spotlight.hidden) return;
      const aiDrawer = document.getElementById('veta-ai-drawer');
      if (aiDrawer && aiDrawer.getAttribute('data-open') === 'true') return;
      if (typeof document.querySelector === 'function' && document.querySelector('.school-ql-scrim')) return;

      const shell = document.getElementById('v4-viewport-shell');
      const panel = document.getElementById('panel-pipelines');
      if (
        shell &&
        panel &&
        !panel.classList.contains('is-active') &&
        (shell.getAttribute('data-domain') === 'engine' ||
          (window.__vetaBatch && typeof window.__vetaBatch.getSelectedCount === 'function' && window.__vetaBatch.getSelectedCount() > 0))
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      if (typeof event.stopImmediatePropagation === 'function') {
        event.stopImmediatePropagation();
      }
      setInspectorCollapsed(true);
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('veta:inspector-toggle', { detail: { panelId: 'pipeline-task-inspector', collapsed: true } }));
      }
      scheduleFitOnFrameChange();
      if (inspToggle && typeof inspToggle.focus === 'function') {
        inspToggle.focus();
      }
    },
    { capture: true }
  );

  const approveBtn = document.getElementById('btn-pipeline-approve');
  if (approveBtn) {
    approveBtn.addEventListener('click', () => approveSelectedTask());
  }

  const reassignBtn = document.getElementById('btn-pipeline-reassign');
  if (reassignBtn) {
    reassignBtn.addEventListener('click', () => reassignSelectedTask());
  }

  let compactInspector = window.innerWidth < 1600;
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener(
      'resize',
      () => {
        const compact = window.innerWidth < 1600;
        if (compact !== compactInspector) {
          compactInspector = compact;
          setInspectorCollapsed(compact);
        }
        scheduleFitOnFrameChange();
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

function approveSelectedTask() {
  if (pipelineState.mode !== 'demo') return null;
  const tid = pipelineState.selectedTaskId;
  const task = DEMO_SNAPSHOT.tasks.find((t) => String(t.task_id) === String(tid));
  if (!task) return null;

  task.status = 'done';
  task.gateState = 'VERIFIED';
  task.updated_at = new Date().toISOString();
  const stamp = task.updated_at.slice(11, 19);
  if (!Array.isArray(task.stepLog)) task.stepLog = [];
  task.stepLog.push(`${stamp} [sim:approve] Verified & marked done by ${task.verifier || 'Codex'}`);
  if (task.stepLog.length > 8) task.stepLog = task.stepLog.slice(-8);

  datasetRevision += 1;
  renderWorkspaceList();
  schedulePipelineRender({ graph: true, emit: true });
  return { ...task };
}

function reassignSelectedTask() {
  if (pipelineState.mode !== 'demo') return null;
  const tid = pipelineState.selectedTaskId;
  const task = DEMO_SNAPSHOT.tasks.find((t) => String(t.task_id) === String(tid));
  if (!task) return null;

  const curName = String(task.harness || '').replace(/\s*\(Design Sample\)/i, '').trim();
  const idx = WORKFLOW_HARNESS_CYCLE.indexOf(curName);
  const nextHarness = WORKFLOW_HARNESS_CYCLE[(idx + 1) % WORKFLOW_HARNESS_CYCLE.length];
  task.harness = nextHarness;
  task.updated_at = new Date().toISOString();
  const stamp = task.updated_at.slice(11, 19);
  if (!Array.isArray(task.stepLog)) task.stepLog = [];
  task.stepLog.push(`${stamp} [sim:reassign] Routed to ${nextHarness} (${task.workspaceMode || 'inherit'})`);
  if (task.stepLog.length > 8) task.stepLog = task.stepLog.slice(-8);

  datasetRevision += 1;
  schedulePipelineRender({ graph: true, emit: true });
  return { ...task };
}

function setNodePosition(taskId, x, y) {
  const tid = String(taskId || '');
  if (!tid || !Number.isFinite(Number(x)) || !Number.isFinite(Number(y))) return null;
  const wsId = pipelineState.selectedWorkspaceId;
  if (!pipelineState.customPositions[wsId]) pipelineState.customPositions[wsId] = {};
  pipelineState.customPositions[wsId][tid] = { x: Math.round(Number(x)), y: Math.round(Number(y)) };
  renderPipelineGraph();
  emitSnapshotSync();
  return { ...pipelineState.customPositions[wsId][tid] };
}

function setInspectorCollapsed(collapsed) {
  const stage = document.getElementById('v4-pipelines-stage');
  const panel = document.getElementById('pipeline-task-inspector');
  const body = document.getElementById('pipeline-inspector-body');
  const toggle = document.getElementById('btn-toggle-pipeline-inspector');
  if (!panel || !toggle) return;
  const isCollapsed = Boolean(collapsed);
  if (stage) stage.setAttribute('data-inspector-collapsed', String(isCollapsed));
  panel.setAttribute('data-collapsed', String(isCollapsed));
  toggle.setAttribute('aria-expanded', String(!isCollapsed));
  toggle.setAttribute('aria-controls', 'pipeline-inspector-body');
  toggle.setAttribute('aria-label', isCollapsed ? 'Open task inspector' : 'Collapse task inspector');
  toggle.textContent = isCollapsed ? 'Show' : 'Hide';
  if (body) {
    body.hidden = isCollapsed;
    body.setAttribute('aria-hidden', String(isCollapsed));
    if (isCollapsed) body.setAttribute('inert', '');
    else body.removeAttribute('inert');
  }
}

function initPipelines() {
  setInspectorCollapsed(window.innerWidth < 1600);
  setupPipelineControls();
  setupCanvasInteractions();

  window.__vetaPipelines = {
    setMode,
    selectWorkspace,
    selectTask,
    approveSelectedTask,
    reassignSelectedTask,
    setNodePosition,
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
