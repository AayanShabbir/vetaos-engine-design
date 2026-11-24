/**
 * VetaOS Engine V3 · Phase 4 Project Pipelines Surface
 * Archify-inspired interactive SVG dependency pipeline deck backed by the
 * same-origin read-only Savant snapshot bridge (/api/savant/snapshot),
 * plus an explicitly badged Simulated Demo mode and resilient offline/empty states.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

const STAGES = [
  { key: 'done', label: 'Done / Completed', desc: 'Finished task records' },
  { key: 'blocked', label: 'Blocked', desc: 'Unmet dependencies or holds' },
  { key: 'active', label: 'Ready / In Progress', desc: 'Queued or active metadata' },
  { key: 'todo', label: 'Todo', desc: 'Planned tasks' }
];

const NODE_W = 224;
const NODE_H = 90;
const SUBCOL_GAP = 24;
const STAGE_GAP = 36;
const ROW_GAP = 14;
const STAGE_PAD_X = 14;
const STAGE_HEADER_Y = 16;
const STAGE_HEADER_H = 38;
const NODES_TOP_Y = 86;
const WORLD_PAD = 20;
const LARGE_WORKSPACE_THRESHOLD = 24;

const DEMO_SNAPSHOT = {
  status: 'ok',
  source: 'simulated_demo',
  metadata_only: true,
  read_only: true,
  note: 'Simulated demo dataset — illustrative pipeline topology only, not live Savant state.',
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
      name: 'Observatory Telemetry Sync (Demo)',
      status: 'open',
      description: 'Illustrative multi-stage Archify dependency pipeline across 4 status columns.',
      priority: 'high',
      session_count: 3,
      created_at: '2026-11-20T09:00:00Z',
      updated_at: '2026-11-24T00:00:00Z'
    },
    {
      workspace_id: 'demo-ws-shader',
      name: 'Orbital Shader Calibration (Demo)',
      status: 'open',
      description: 'Illustrative sequential calibration chain.',
      priority: 'medium',
      session_count: 1,
      created_at: '2026-11-21T11:30:00Z',
      updated_at: '2026-11-23T18:15:00Z'
    },
    {
      workspace_id: 'demo-ws-inventory',
      name: 'Unlinked Inventory Sample (Demo)',
      status: 'closed',
      description: 'Illustrative workspace with zero dependency edges.',
      priority: 'low',
      session_count: 0,
      created_at: '2026-11-18T14:00:00Z',
      updated_at: '2026-11-19T16:40:00Z'
    },
    {
      workspace_id: 'demo-ws-empty',
      name: 'Empty Sandbox Workspace (Demo)',
      status: 'open',
      description: 'Illustrative empty workspace state.',
      priority: 'low',
      session_count: 0,
      created_at: '2026-11-22T08:00:00Z',
      updated_at: '2026-11-22T08:00:00Z'
    }
  ],
  tasks: [
    {
      task_id: 'demo-t01',
      workspace_id: 'demo-ws-observatory',
      title: 'Lock token contract & typography legibility floor',
      status: 'done',
      priority: 'high',
      depends_on: [],
      order: 1,
      seq: 1,
      created_at: '2026-11-20T09:10:00Z',
      updated_at: '2026-11-21T10:00:00Z'
    },
    {
      task_id: 'demo-t02',
      workspace_id: 'demo-ws-observatory',
      title: 'Verify loopback snapshot schema sanitization',
      status: 'completed',
      priority: 'critical',
      depends_on: ['demo-t01'],
      order: 2,
      seq: 2,
      created_at: '2026-11-20T09:30:00Z',
      updated_at: '2026-11-21T15:20:00Z'
    },
    {
      task_id: 'demo-t03',
      workspace_id: 'demo-ws-observatory',
      title: 'Compute topological DAG lanes for stage columns',
      status: 'in-progress',
      priority: 'high',
      depends_on: ['demo-t02'],
      order: 3,
      seq: 3,
      created_at: '2026-11-21T16:00:00Z',
      updated_at: '2026-11-23T20:10:00Z'
    },
    {
      task_id: 'demo-t04',
      workspace_id: 'demo-ws-observatory',
      title: 'Await signed GPU Chromium visual sign-off',
      status: 'blocked',
      priority: 'critical',
      depends_on: ['demo-t02'],
      order: 4,
      seq: 4,
      created_at: '2026-11-21T16:15:00Z',
      updated_at: '2026-11-23T21:00:00Z'
    },
    {
      task_id: 'demo-t05',
      workspace_id: 'demo-ws-observatory',
      title: 'Bind keyboard pan/zoom/fit handlers to canvas',
      status: 'ready',
      priority: 'medium',
      depends_on: ['demo-t03'],
      order: 5,
      seq: 5,
      created_at: '2026-11-22T09:00:00Z',
      updated_at: '2026-11-23T22:00:00Z'
    },
    {
      task_id: 'demo-t06',
      workspace_id: 'demo-ws-observatory',
      title: 'Wire read-only inspector upstream jump links',
      status: 'todo',
      priority: 'high',
      depends_on: ['demo-t03', 'demo-t04'],
      order: 6,
      seq: 6,
      created_at: '2026-11-22T10:00:00Z',
      updated_at: '2026-11-23T22:30:00Z'
    },
    {
      task_id: 'demo-t07',
      workspace_id: 'demo-ws-observatory',
      title: 'Run Impeccable static & contrast compliance gate',
      status: 'todo',
      priority: 'high',
      depends_on: ['demo-t05', 'demo-t06'],
      order: 7,
      seq: 7,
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
      order: 1,
      seq: 1,
      created_at: '2026-11-21T12:00:00Z',
      updated_at: '2026-11-22T12:00:00Z'
    },
    {
      task_id: 'demo-s02',
      workspace_id: 'demo-ws-shader',
      title: 'Boost night-side city lights terminator falloff',
      status: 'in-progress',
      priority: 'high',
      depends_on: ['demo-s01'],
      order: 2,
      seq: 2,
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
      order: 3,
      seq: 3,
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
      order: 1,
      seq: 1,
      created_at: '2026-11-18T14:10:00Z',
      updated_at: '2026-11-19T12:00:00Z'
    },
    {
      task_id: 'demo-i02',
      workspace_id: 'demo-ws-inventory',
      title: 'Archive retired V2 telemetry schema notes',
      status: 'todo',
      priority: 'low',
      depends_on: [],
      order: 2,
      seq: 2,
      created_at: '2026-11-18T15:00:00Z',
      updated_at: '2026-11-19T16:40:00Z'
    }
  ]
};

const pipelineState = {
  mode: 'live', // 'live' | 'demo'
  status: 'loading', // 'loading' | 'ready' | 'error'
  error: null,
  liveSnapshot: null,
  workspaceFilter: 'open', // 'open' | 'edges' | 'all'
  searchQuery: '',
  selectedWorkspaceId: null,
  selectedTaskId: null,
  scope: 'focused', // 'focused' | 'all' for >24-task workspaces
  viewport: {
    tx: 0,
    ty: 0,
    scale: 1
  },
  worldBounds: {
    width: 1120,
    height: 480
  },
  layoutCache: {
    nodes: [],
    edges: [],
    totalTasksInWorkspace: 0,
    totalEdgesInWorkspace: 0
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
  const found = STAGES.find((st) => st.key === stageKey);
  return found ? found.label : 'Todo';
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
  if (pipelineState.mode === 'demo') {
    return DEMO_SNAPSHOT;
  }
  return pipelineState.liveSnapshot;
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
    return {
      ...ws,
      workspace_id: wid,
      taskCount: wsTasks.length,
      edgeCount: wsEdges,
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

function pickDefaultWorkspaceId(workspaces) {
  if (!workspaces.length) return null;
  if (pipelineState.mode === 'live') {
    const preferredNames = ['Veta OS', 'AGY Bridge Refactor Completion'];
    for (const name of preferredNames) {
      const match = workspaces.find((w) => w.name === name && w.isOpen && w.edgeCount > 0);
      if (match) return match.workspace_id;
    }
    const openWithEdges = workspaces.find((w) => w.isOpen && w.edgeCount > 0);
    if (openWithEdges) return openWithEdges.workspace_id;
  }
  const anyWithEdges = workspaces.find((w) => w.edgeCount > 0);
  if (anyWithEdges) return anyWithEdges.workspace_id;
  const firstOpen = workspaces.find((w) => w.isOpen);
  return firstOpen ? firstOpen.workspace_id : workspaces[0].workspace_id;
}

function getFilteredWorkspaces(workspaces) {
  const q = pipelineState.searchQuery.trim().toLowerCase();
  return workspaces.filter((ws) => {
    if (pipelineState.workspaceFilter === 'open' && !ws.isOpen) return false;
    if (pipelineState.workspaceFilter === 'edges' && ws.edgeCount === 0) return false;
    if (!q) return true;
    return (
      String(ws.name || '').toLowerCase().includes(q) ||
      String(ws.workspace_id || '').toLowerCase().includes(q) ||
      String(ws.description || '').toLowerCase().includes(q)
    );
  });
}

function selectVisibleWorkspaceTasks(allTasks) {
  if (allTasks.length <= LARGE_WORKSPACE_THRESHOLD || pipelineState.scope === 'all') {
    return allTasks;
  }

  const byId = new Map(allTasks.map((t) => [String(t.task_id), t]));
  const connectedIds = new Set();

  allTasks.forEach((t) => {
    const deps = Array.isArray(t.depends_on) ? t.depends_on : [];
    if (deps.length > 0) {
      connectedIds.add(String(t.task_id));
      deps.forEach((d) => {
        if (byId.has(String(d))) connectedIds.add(String(d));
      });
    }
  });

  const selected = [];
  const seen = new Set();

  // Always keep connected DAG nodes first
  allTasks.forEach((t) => {
    const id = String(t.task_id);
    if (connectedIds.has(id) && !seen.has(id)) {
      selected.push(t);
      seen.add(id);
    }
  });

  // Add non-done tasks (blocked, active, todo) up to threshold for readability
  allTasks.forEach((t) => {
    const id = String(t.task_id);
    if (seen.has(id)) return;
    if (mapTaskStage(t.status) !== 'done' && selected.length < LARGE_WORKSPACE_THRESHOLD) {
      selected.push(t);
      seen.add(id);
    }
  });

  // Fill remaining room if needed
  allTasks.forEach((t) => {
    const id = String(t.task_id);
    if (seen.has(id)) return;
    if (selected.length < LARGE_WORKSPACE_THRESHOLD) {
      selected.push(t);
      seen.add(id);
    }
  });

  return selected;
}

function buildDagLayout(tasks) {
  const byId = new Map(tasks.map((t) => [String(t.task_id), t]));
  const connectedIds = new Set();
  const edges = [];

  tasks.forEach((t) => {
    const targetId = String(t.task_id);
    const deps = Array.isArray(t.depends_on) ? t.depends_on : [];
    deps.forEach((rawDep) => {
      const sourceId = String(rawDep);
      if (byId.has(sourceId) && sourceId !== targetId) {
        connectedIds.add(sourceId);
        connectedIds.add(targetId);
        edges.push({ sourceId, targetId });
      }
    });
  });

  // Group tasks into canonical stage buckets
  const stageBuckets = new Map(STAGES.map((s) => [s.key, []]));
  tasks.forEach((t) => {
    const stageKey = mapTaskStage(t.status);
    stageBuckets.get(stageKey).push(t);
  });

  // Compute intra-stage topological depth so chained tasks in the same stage flow left-to-right
  const intraDepth = new Map();
  tasks.forEach((t) => intraDepth.set(String(t.task_id), 0));

  for (let pass = 0; pass < tasks.length; pass += 1) {
    let changed = false;
    edges.forEach(({ sourceId, targetId }) => {
      const sTask = byId.get(sourceId);
      const tTask = byId.get(targetId);
      if (!sTask || !tTask) return;
      if (mapTaskStage(sTask.status) === mapTaskStage(tTask.status)) {
        const nextD = Math.min(3, (intraDepth.get(sourceId) || 0) + 1);
        if (nextD > (intraDepth.get(targetId) || 0)) {
          intraDepth.set(targetId, nextD);
          changed = true;
        }
      }
    });
    if (!changed) break;
  }

  let cursorX = WORLD_PAD;
  let maxWorldBottom = NODES_TOP_Y + 260;
  const stageLayouts = [];
  const omittedStages = [];
  const nodePositions = new Map();

  STAGES.forEach((stage) => {
    const bucket = stageBuckets.get(stage.key) || [];
    if (bucket.length === 0) {
      omittedStages.push(stage);
      return;
    }

    const stageIdx = stageLayouts.length;
    bucket.sort((a, b) => {
      const aConn = connectedIds.has(String(a.task_id)) ? 0 : 1;
      const bConn = connectedIds.has(String(b.task_id)) ? 0 : 1;
      if (aConn !== bConn) return aConn - bConn;
      const dDiff = (intraDepth.get(String(a.task_id)) || 0) - (intraDepth.get(String(b.task_id)) || 0);
      if (dDiff !== 0) return dDiff;
      return (Number(a.seq) || 0) - (Number(b.seq) || 0);
    });

    // Stack vertically: 1 column for <= 6 tasks in stage, 2 compact sub-columns only if > 6
    const subColCount = bucket.length > 6 ? 2 : 1;
    const rowsPerCol = Math.ceil(bucket.length / subColCount);
    const stageContentW = subColCount * NODE_W + (subColCount - 1) * SUBCOL_GAP;
    const stageW = stageContentW + STAGE_PAD_X * 2;

    bucket.forEach((t, idx) => {
      const tid = String(t.task_id);
      const sub = subColCount === 1 ? 0 : Math.floor(idx / rowsPerCol);
      const row = subColCount === 1 ? idx : idx % rowsPerCol;
      const x = cursorX + STAGE_PAD_X + sub * (NODE_W + SUBCOL_GAP);
      const y = NODES_TOP_Y + row * (NODE_H + ROW_GAP);
      nodePositions.set(tid, {
        task: t,
        stageKey: stage.key,
        stageIdx,
        subCol: sub,
        stageSubCols: subColCount,
        x,
        y,
        w: NODE_W,
        h: NODE_H
      });
    });

    const stageBottom = NODES_TOP_Y + rowsPerCol * NODE_H + Math.max(0, rowsPerCol - 1) * ROW_GAP;
    maxWorldBottom = Math.max(maxWorldBottom, stageBottom + WORLD_PAD);

    stageLayouts.push({
      ...stage,
      stageIdx,
      x: cursorX,
      y: STAGE_HEADER_Y,
      width: stageW,
      count: bucket.length
    });

    cursorX += stageW + STAGE_GAP;
  });

  const totalWidth = Math.max(640, cursorX - STAGE_GAP + WORLD_PAD);
  const nodes = Array.from(nodePositions.values());
  const routedEdges = edges.map(({ sourceId, targetId }, idx) => {
    const src = nodePositions.get(sourceId);
    const dst = nodePositions.get(targetId);
    if (!src || !dst) return { sourceId, targetId, d: '', maxY: 0 };
    const routed = computeEdgePath(src, dst, nodes, idx);
    if (routed.maxY > maxWorldBottom - WORLD_PAD) {
      maxWorldBottom = Math.max(maxWorldBottom, routed.maxY + WORLD_PAD);
    }
    return { sourceId, targetId, d: routed.d };
  });

  return {
    stages: stageLayouts,
    omittedStages,
    nodes,
    edges: routedEdges,
    nodePositions,
    bounds: {
      width: totalWidth,
      height: maxWorldBottom
    }
  };
}

function wrapTitleLines(title, maxChars = 25) {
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

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([key, val]) => {
    el.setAttribute(key, String(val));
  });
  return el;
}

function buildChannelBypassPath(x1, y1, x2, y2, channelY, laneIdx) {
  const gx1 = x1 + 11 + (laneIdx % 3) * 2;
  const gx2 = x2 - 11 - (laneIdx % 3) * 2;
  const sy = channelY >= y1 ? 1 : -1;
  const ey = y2 >= channelY ? 1 : -1;
  const r1 = Math.min(9, Math.abs(channelY - y1) / 2);
  const r2 = Math.min(9, Math.abs(y2 - channelY) / 2);

  return [
    `M ${x1} ${y1}`,
    `L ${gx1 - r1} ${y1}`,
    `Q ${gx1} ${y1} ${gx1} ${y1 + sy * r1}`,
    `L ${gx1} ${channelY - sy * r1}`,
    `Q ${gx1} ${channelY} ${gx1 + r1} ${channelY}`,
    `L ${gx2 - r2} ${channelY}`,
    `Q ${gx2} ${channelY} ${gx2} ${channelY + ey * r2}`,
    `L ${gx2} ${y2 - ey * r2}`,
    `Q ${gx2} ${y2} ${gx2 + r2} ${y2}`,
    `L ${x2} ${y2}`
  ].join(' ');
}

function computeEdgePath(src, dst, allNodes = [], laneIdx = 0) {
  // 1. Same stage column
  if (src.stageIdx === dst.stageIdx) {
    if (src.subCol === dst.subCol) {
      const hasCardBetween = allNodes.some(
        (n) =>
          n !== src &&
          n !== dst &&
          n.stageIdx === src.stageIdx &&
          n.subCol === src.subCol &&
          n.y >= Math.min(src.y, dst.y) &&
          n.y <= Math.max(src.y, dst.y)
      );
      if (dst.y > src.y && !hasCardBetween) {
        const sx = src.x + src.w / 2;
        const sy = src.y + src.h;
        const ex = dst.x + dst.w / 2;
        const ey = dst.y;
        return { d: `M ${sx} ${sy} C ${sx} ${sy + 7}, ${ex} ${ey - 7}, ${ex} ${ey}`, maxY: ey };
      }
      const x1 = src.x + src.w;
      const y1 = src.y + src.h / 2;
      const x2 = dst.x + dst.w;
      const y2 = dst.y + dst.h / 2;
      const gx = x1 + 12 + (laneIdx % 3) * 3;
      return { d: `M ${x1} ${y1} C ${gx} ${y1}, ${gx} ${y2}, ${x2} ${y2}`, maxY: Math.max(y1, y2) };
    }

    // Across sub-columns inside the same 2-subcol stage
    if (src.x < dst.x) {
      const x1 = src.x + src.w;
      const y1 = src.y + src.h / 2;
      const x2 = dst.x;
      const y2 = dst.y + dst.h / 2;
      const dx = Math.max(12, (x2 - x1) * 0.5);
      return { d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`, maxY: Math.max(y1, y2) };
    }
    const x1 = src.x;
    const y1 = src.y + src.h / 2;
    const x2 = dst.x + dst.w;
    const y2 = dst.y + dst.h / 2;
    const dx = Math.max(12, (x1 - x2) * 0.5);
    return { d: `M ${x1} ${y1} C ${x1 - dx} ${y1}, ${x2 + dx} ${y2}, ${x2} ${y2}`, maxY: Math.max(y1, y2) };
  }

  // 2. Left-to-right cross-stage edge
  if (dst.stageIdx > src.stageIdx) {
    const x1 = src.x + src.w;
    const y1 = src.y + src.h / 2;
    const x2 = dst.x;
    const y2 = dst.y + dst.h / 2;

    const spanNodes = allNodes.filter(
      (n) => n !== src && n !== dst && n.x + n.w > x1 + 2 && n.x < x2 - 2
    );
    const bandTop = Math.min(y1, y2) - 16;
    const bandBot = Math.max(y1, y2) + 16;
    const blockingNodes = spanNodes.filter((n) => n.y + n.h > bandTop && n.y < bandBot);
    const skipsStage = dst.stageIdx - src.stageIdx > 1;

    if (!skipsStage && blockingNodes.length === 0) {
      const dx = Math.max(28, (x2 - x1) * 0.45);
      return { d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`, maxY: Math.max(y1, y2) };
    }

    if (blockingNodes.length === 0) {
      const dx = Math.max(36, (x2 - x1) * 0.42);
      return { d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`, maxY: Math.max(y1, y2) };
    }

    // Route around intermediate cards cleanly via overhead or under-channel
    const minTop = Math.min(...spanNodes.map((n) => n.y));
    const maxBottom = Math.max(...spanNodes.map((n) => n.y + n.h));
    const overY = Math.max(STAGE_HEADER_Y + STAGE_HEADER_H + 5, minTop - 12 - (laneIdx % 4) * 5);
    const underY = maxBottom + 16 + (laneIdx % 4) * 5;
    const overCost = Math.abs(overY - y1) + Math.abs(overY - y2);
    const underCost = Math.abs(underY - y1) + Math.abs(underY - y2);
    const useUnder = underCost + 18 < overCost;
    const channelY = useUnder ? underY : overY;

    return {
      d: buildChannelBypassPath(x1, y1, x2, y2, channelY, laneIdx),
      maxY: Math.max(y1, y2, channelY)
    };
  }

  // 3. Fallback right-to-left cross-stage return edge routed cleanly in overhead lane
  const sx = src.x + src.w / 2;
  const sy = src.y;
  const ex = dst.x + dst.w / 2;
  const ey = dst.y;
  const topY = Math.max(STAGE_HEADER_Y + STAGE_HEADER_H + 6, Math.min(src.y, dst.y) - 24 - (laneIdx % 3) * 5);
  return {
    d: `M ${sx} ${sy} C ${sx} ${topY}, ${ex} ${topY}, ${ex} ${ey}`,
    maxY: Math.max(sy, ey)
  };
}

function ensureSentencePunctuation(msg) {
  const trimmed = String(msg || '').trim();
  if (!trimmed) return '';
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function updateTopbarProvenance() {
  const pill = document.getElementById('data-provenance-pill');
  if (!pill) return;
  const textEl = pill.querySelector('span:last-child');
  if (pipelineState.mode === 'demo') {
    pill.setAttribute('data-source', 'demo');
    if (textEl) textEl.textContent = 'Simulated demo · Illustrative';
  } else if (pipelineState.status === 'error') {
    pill.setAttribute('data-source', 'offline');
    if (textEl) textEl.textContent = 'Snapshot unavailable · Read-only';
  } else {
    pill.setAttribute('data-source', 'live');
    if (textEl) textEl.textContent = 'Savant snapshot · Read-only';
  }
}

function syncModeButtonsDom() {
  const modeBtns = Array.from(document.querySelectorAll('[data-pipeline-mode]'));
  modeBtns.forEach((btn) => {
    const active = btn.getAttribute('data-pipeline-mode') === pipelineState.mode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  const filterBtns = Array.from(document.querySelectorAll('[data-workspace-filter]'));
  filterBtns.forEach((btn) => {
    const active = btn.getAttribute('data-workspace-filter') === pipelineState.workspaceFilter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function renderTruthAndStatus() {
  const statusPill = document.getElementById('pipeline-status-indicator');
  const banner = document.getElementById('pipeline-truth-banner');
  const headline = document.getElementById('pipeline-truth-headline');
  const note = document.getElementById('pipeline-truth-note');
  const actions = document.getElementById('pipeline-truth-actions');

  updateTopbarProvenance();

  if (statusPill) {
    const label = statusPill.querySelector('span:last-child');
    if (pipelineState.mode === 'demo') {
      statusPill.setAttribute('data-source', 'demo');
      if (label) label.textContent = 'SIMULATED DEMO · ILLUSTRATIVE ONLY';
    } else if (pipelineState.status === 'error') {
      statusPill.setAttribute('data-source', 'offline');
      if (label) label.textContent = 'SAVANT SNAPSHOT UNAVAILABLE';
    } else {
      statusPill.setAttribute('data-source', 'live');
      if (label) label.textContent = 'SAVANT SNAPSHOT · METADATA ONLY';
    }
  }

  if (!banner || !headline || !note || !actions) return;

  if (pipelineState.mode === 'demo') {
    banner.setAttribute('data-state', 'demo');
    headline.textContent = 'SIMULATED DEMO · ILLUSTRATIVE ONLY — Synthetic pipelines (not live Savant data)';
    note.textContent = DEMO_SNAPSHOT.note;
    actions.hidden = true;
    return;
  }

  if (pipelineState.status === 'loading') {
    banner.setAttribute('data-state', 'loading');
    headline.textContent = 'Loading Savant snapshot from /api/savant/snapshot…';
    note.textContent = 'Open status is workspace metadata, not active execution; live harness assignments are unavailable.';
    actions.hidden = true;
    return;
  }

  if (pipelineState.status === 'error') {
    banner.setAttribute('data-state', 'error');
    headline.textContent = `SAVANT SNAPSHOT UNAVAILABLE — ${pipelineState.error || 'Offline or snapshot endpoint unreachable'}`;
    note.textContent = 'Live Savant data could not be loaded. Retry the snapshot bridge or inspect the clearly labeled Simulated demo.';
    actions.hidden = false;
    return;
  }

  const snap = pipelineState.liveSnapshot;
  const summary = (snap && snap.summary) || {};
  const ts = formatTimestamp(snap && snap.fetched_at);
  banner.setAttribute('data-state', 'live');
  headline.textContent = `SAVANT SNAPSHOT · METADATA ONLY · ${summary.workspaces_total ?? 0} workspaces (${summary.workspaces_open ?? 0} open) · ${summary.tasks_total ?? 0} tasks · ${summary.dependency_edges ?? 0} dependency edges · Fetched ${ts}`;
  note.textContent = (snap && snap.note) || 'Open status is workspace metadata, not active execution; live harness assignments are unavailable.';
  actions.hidden = true;
}

function focusWorkspaceButton(btn) {
  if (!btn) return;
  btn.focus();
  if (typeof btn.scrollIntoView === 'function') {
    btn.scrollIntoView({ block: 'nearest' });
  }
  selectWorkspace(btn.getAttribute('data-workspace-id'));
}

function handleWorkspaceKeydown(event, currentId) {
  const buttons = Array.from(document.querySelectorAll('#pipeline-project-list .pipeline-ws-btn'));
  const idx = buttons.findIndex((b) => b.getAttribute('data-workspace-id') === currentId);
  if (idx === -1) return;

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    focusWorkspaceButton(buttons[(idx + 1) % buttons.length]);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    focusWorkspaceButton(buttons[(idx - 1 + buttons.length) % buttons.length]);
  } else if (event.key === 'Home') {
    event.preventDefault();
    focusWorkspaceButton(buttons[0]);
  } else if (event.key === 'End') {
    event.preventDefault();
    focusWorkspaceButton(buttons[buttons.length - 1]);
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    selectWorkspace(currentId);
  }
}

function renderWorkspaceList() {
  const listEl = document.getElementById('pipeline-project-list');
  const countEl = document.getElementById('pipeline-ws-count');
  const subtitleEl = document.getElementById('pipeline-workspace-subtitle');
  const emptyEl = document.getElementById('pipeline-ws-empty');
  const emptyTextEl = document.getElementById('pipeline-ws-empty-text');
  if (!listEl) return;

  listEl.innerHTML = '';

  if (pipelineState.mode === 'live' && pipelineState.status === 'loading') {
    if (countEl) countEl.textContent = '…';
    if (emptyEl) emptyEl.hidden = true;
    const loadingItem = document.createElement('li');
    loadingItem.className = 'pipeline-list-state';
    const p = document.createElement('p');
    p.textContent = 'Loading Savant workspaces…';
    loadingItem.appendChild(p);
    listEl.appendChild(loadingItem);
    return;
  }

  if (pipelineState.mode === 'live' && pipelineState.status === 'error') {
    if (countEl) countEl.textContent = '0';
    if (subtitleEl) subtitleEl.textContent = 'Snapshot offline · no synthetic data';
    if (emptyEl) emptyEl.hidden = true;
    const errItem = document.createElement('li');
    errItem.className = 'pipeline-list-state';
    const p = document.createElement('p');
    p.textContent = 'Workspace list unavailable while /api/savant/snapshot is offline.';
    errItem.appendChild(p);
    listEl.appendChild(errItem);
    return;
  }

  const dataset = activeDataset();
  const { workspaces } = computeWorkspaceStats(dataset);
  const filtered = getFilteredWorkspaces(workspaces);

  if (countEl) countEl.textContent = String(filtered.length);
  if (subtitleEl) {
    subtitleEl.textContent =
      pipelineState.mode === 'demo'
        ? 'Illustrative demo workspaces only'
        : 'Open status indicates metadata only';
  }

  if (!filtered.length) {
    if (emptyEl) emptyEl.hidden = false;
    if (emptyTextEl) {
      emptyTextEl.textContent =
        workspaces.length === 0
          ? 'No workspaces returned in snapshot.'
          : 'No workspaces match the active filter or search.';
    }
    return;
  }
  if (emptyEl) emptyEl.hidden = true;

  if (!filtered.some((w) => w.workspace_id === pipelineState.selectedWorkspaceId)) {
    pipelineState.selectedWorkspaceId = pickDefaultWorkspaceId(filtered);
  }

  filtered.forEach((ws) => {
    const li = document.createElement('li');
    li.className = 'pipeline-ws-item';
    li.setAttribute('role', 'presentation');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pipeline-ws-btn';
    btn.setAttribute('role', 'option');
    btn.setAttribute('data-workspace-id', ws.workspace_id);
    const isSelected = ws.workspace_id === pipelineState.selectedWorkspaceId;
    btn.setAttribute('aria-selected', String(isSelected));

    const top = document.createElement('span');
    top.className = 'pipeline-ws-top';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'pipeline-ws-name';
    nameSpan.textContent = ws.name || ws.workspace_id;

    const statusBadge = document.createElement('span');
    if (pipelineState.mode === 'demo') {
      statusBadge.className = 'pipeline-ws-status is-demo';
      statusBadge.textContent = ws.isOpen ? 'Demo · Open' : 'Demo · Closed';
    } else {
      statusBadge.className = ws.isOpen ? 'pipeline-ws-status is-open' : 'pipeline-ws-status';
      statusBadge.textContent = ws.isOpen ? 'Open metadata' : 'Closed';
    }

    top.append(nameSpan, statusBadge);

    const meta = document.createElement('span');
    meta.className = 'pipeline-ws-meta';
    const taskCountSpan = document.createElement('span');
    taskCountSpan.textContent = `${ws.taskCount} ${ws.taskCount === 1 ? 'task' : 'tasks'}`;
    const edgeCountSpan = document.createElement('span');
    edgeCountSpan.textContent = `${ws.edgeCount} ${ws.edgeCount === 1 ? 'edge' : 'edges'}`;
    meta.append(taskCountSpan, edgeCountSpan);

    btn.append(top, meta);
    btn.addEventListener('click', () => selectWorkspace(ws.workspace_id));
    btn.addEventListener('keydown', (e) => handleWorkspaceKeydown(e, ws.workspace_id));

    li.appendChild(btn);
    listEl.appendChild(li);
  });
}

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

function fitView() {
  const canvasEl = document.getElementById('pipeline-flow-canvas');
  const cw = (canvasEl && canvasEl.clientWidth) || 880;
  const ch = (canvasEl && canvasEl.clientHeight) || 520;
  const { width, height } = pipelineState.worldBounds;
  const pad = 20;
  const scaleX = (cw - pad * 2) / Math.max(1, width);
  const scaleY = (ch - pad * 2) / Math.max(1, height);
  const scale = Math.max(0.32, Math.min(1.15, Math.min(scaleX, scaleY)));
  const tx = (cw - width * scale) / 2;
  const ty = Math.max(10, (ch - height * scale) / 2);

  pipelineState.viewport = { tx, ty, scale };
  applyViewportTransform();
}

function zoomBy(factor) {
  const canvasEl = document.getElementById('pipeline-flow-canvas');
  const cw = (canvasEl && canvasEl.clientWidth) || 880;
  const ch = (canvasEl && canvasEl.clientHeight) || 520;
  const cx = cw / 2;
  const cy = ch / 2;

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

  document.querySelectorAll('#pipeline-svg .pipeline-edge').forEach((edgeEl) => {
    const src = edgeEl.getAttribute('data-edge-source');
    const dst = edgeEl.getAttribute('data-edge-target');
    const isActive = Boolean(selectedId && (src === selectedId || dst === selectedId));
    const isDimmed = Boolean(selectedId && !isActive);
    edgeEl.classList.toggle('is-active', isActive);
    edgeEl.classList.toggle('is-dimmed', isDimmed);
    edgeEl.setAttribute(
      'marker-end',
      isActive ? 'url(#pipeline-arrow-active)' : 'url(#pipeline-arrow-rest)'
    );
  });
}

function renderStageGlyph(stageKey, x, y) {
  if (stageKey === 'done') {
    return createSvgEl('path', {
      d: `M ${x} ${y + 4} L ${x + 3.5} ${y + 7.5} L ${x + 9} ${y + 1}`,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: 'pipeline-node-status-text'
    });
  }
  if (stageKey === 'blocked') {
    return createSvgEl('path', {
      d: `M ${x + 4.5} ${y} L ${x + 9} ${y + 8} L ${x} ${y + 8} Z`,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.4',
      'stroke-linejoin': 'round',
      class: 'pipeline-node-status-text'
    });
  }
  if (stageKey === 'active') {
    return createSvgEl('polygon', {
      points: `${x + 4.5},${y} ${x + 9},${y + 4.5} ${x + 4.5},${y + 9} ${x},${y + 4.5}`,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.4',
      class: 'pipeline-node-status-text'
    });
  }
  return createSvgEl('circle', {
    cx: x + 4.5,
    cy: y + 4.5,
    r: 3.5,
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.4',
    class: 'pipeline-node-status-text'
  });
}

function renderPipelineGraph() {
  const svg = document.getElementById('pipeline-svg');
  const statusMeta = document.getElementById('pipeline-canvas-status');
  const scopeBtn = document.getElementById('btn-pipeline-scope');
  const noticeEl = document.getElementById('pipeline-canvas-notice');
  const noticeText = document.getElementById('pipeline-canvas-notice-text');
  const legendEl = document.getElementById('pipeline-stage-legend');
  const overlayEl = document.getElementById('pipeline-canvas-overlay');
  const overlayTitle = document.getElementById('pipeline-overlay-title');
  const overlayBody = document.getElementById('pipeline-overlay-body');
  const overlayActions = document.getElementById('pipeline-overlay-actions');

  if (!svg) return;
  svg.innerHTML = '';

  const defaultLegend = `Stages: ${STAGES.map((s) => s.label).join(' · ')}`;

  if (pipelineState.mode === 'live' && pipelineState.status === 'loading') {
    if (statusMeta) statusMeta.textContent = 'Loading Savant snapshot…';
    if (scopeBtn) scopeBtn.hidden = true;
    if (noticeEl) noticeEl.hidden = true;
    if (legendEl) legendEl.textContent = defaultLegend;
    if (overlayEl) {
      overlayEl.hidden = false;
      if (overlayTitle) overlayTitle.textContent = 'Loading Savant snapshot…';
      if (overlayBody) overlayBody.textContent = 'Fetching read-only workspace and task metadata from /api/savant/snapshot.';
      if (overlayActions) overlayActions.hidden = true;
    }
    return;
  }

  if (pipelineState.mode === 'live' && pipelineState.status === 'error') {
    if (statusMeta) statusMeta.textContent = 'Snapshot unavailable · Offline state';
    if (scopeBtn) scopeBtn.hidden = true;
    if (legendEl) legendEl.textContent = defaultLegend;
    if (noticeEl) {
      noticeEl.hidden = false;
      noticeEl.className = 'pipeline-canvas-notice is-error';
      if (noticeText) noticeText.textContent = `Offline / Snapshot unavailable: ${pipelineState.error || 'Endpoint unreachable'}`;
    }
    if (overlayEl) {
      overlayEl.hidden = false;
      if (overlayTitle) overlayTitle.textContent = 'Savant snapshot unavailable';
      if (overlayBody) {
        const errSentence = ensureSentencePunctuation(
          pipelineState.error || 'Unable to reach /api/savant/snapshot.'
        );
        overlayBody.textContent = `${errSentence} Retry the loopback bridge or switch to the clearly labeled Simulated demo.`;
      }
      if (overlayActions) overlayActions.hidden = false;
    }
    pipelineState.layoutCache = { nodes: [], edges: [], totalTasksInWorkspace: 0, totalEdgesInWorkspace: 0 };
    renderTaskInspector(null, null, []);
    return;
  }

  const dataset = activeDataset();
  const { workspaces, tasksByWs } = computeWorkspaceStats(dataset);
  const ws = workspaces.find((w) => w.workspace_id === pipelineState.selectedWorkspaceId);

  if (!ws) {
    if (statusMeta) statusMeta.textContent = 'No workspace selected';
    if (scopeBtn) scopeBtn.hidden = true;
    if (noticeEl) noticeEl.hidden = true;
    if (legendEl) legendEl.textContent = defaultLegend;
    if (overlayEl) {
      overlayEl.hidden = false;
      if (overlayTitle) overlayTitle.textContent = 'No matching workspace';
      if (overlayBody) overlayBody.textContent = 'Adjust the workspace filter or search query to inspect a project pipeline.';
      if (overlayActions) overlayActions.hidden = true;
    }
    pipelineState.layoutCache = { nodes: [], edges: [], totalTasksInWorkspace: 0, totalEdgesInWorkspace: 0 };
    renderTaskInspector(null, null, []);
    return;
  }

  const allWsTasks = tasksByWs.get(ws.workspace_id) || [];
  if (allWsTasks.length === 0) {
    if (statusMeta) statusMeta.textContent = `${ws.name} · 0 tasks · 0 edges`;
    if (scopeBtn) scopeBtn.hidden = true;
    if (noticeEl) noticeEl.hidden = true;
    if (legendEl) legendEl.textContent = defaultLegend;
    if (overlayEl) {
      overlayEl.hidden = false;
      if (overlayTitle) overlayTitle.textContent = 'No tasks recorded in Savant for this workspace';
      if (overlayBody) overlayBody.textContent = 'This workspace exists in Savant metadata, but currently contains zero task records.';
      if (overlayActions) overlayActions.hidden = true;
    }
    pipelineState.layoutCache = { nodes: [], edges: [], totalTasksInWorkspace: 0, totalEdgesInWorkspace: 0 };
    renderTaskInspector(ws, null, []);
    return;
  }

  if (overlayEl) overlayEl.hidden = true;

  const visibleTasks = selectVisibleWorkspaceTasks(allWsTasks);
  const layout = buildDagLayout(visibleTasks);
  pipelineState.worldBounds = layout.bounds;
  pipelineState.layoutCache = {
    nodes: layout.nodes,
    edges: layout.edges,
    totalTasksInWorkspace: allWsTasks.length,
    totalEdgesInWorkspace: ws.edgeCount
  };

  if (scopeBtn) {
    if (allWsTasks.length > LARGE_WORKSPACE_THRESHOLD) {
      scopeBtn.hidden = false;
      scopeBtn.textContent =
        pipelineState.scope === 'focused'
          ? `Show all tasks (${allWsTasks.length})`
          : `Focused chain (${visibleTasks.length} of ${allWsTasks.length})`;
    } else {
      scopeBtn.hidden = true;
    }
  }

  if (statusMeta) {
    const scopeLabel =
      visibleTasks.length < allWsTasks.length
        ? `Showing ${visibleTasks.length} of ${allWsTasks.length} tasks`
        : `${allWsTasks.length} tasks`;
    statusMeta.textContent = `${ws.name} · ${scopeLabel} · ${layout.edges.length} visible edges`;
  }

  if (noticeEl && noticeText) {
    if (ws.edgeCount === 0) {
      noticeEl.hidden = false;
      noticeEl.className = 'pipeline-canvas-notice';
      noticeText.textContent = 'No dependency edges recorded in Savant — showing grouped task inventory.';
    } else if (pipelineState.mode === 'demo') {
      noticeEl.hidden = false;
      noticeEl.className = 'pipeline-canvas-notice is-demo';
      noticeText.textContent = 'SIMULATED DEMO · Illustrative dependency graph (not real Savant tasks).';
    } else {
      noticeEl.hidden = true;
    }
  }

  if (legendEl) {
    const activeLabels = layout.stages.map((s) => s.label).join(' · ');
    if (layout.omittedStages.length > 0) {
      const omittedLabels = layout.omittedStages.map((s) => `${s.label} (0)`).join(' · ');
      legendEl.textContent = `Stages: ${activeLabels} · Empty stages omitted: ${omittedLabels}`;
    } else {
      legendEl.textContent = `Stages: ${activeLabels}`;
    }
  }

  // Ensure a valid task is selected
  if (!visibleTasks.some((t) => String(t.task_id) === pipelineState.selectedTaskId)) {
    const firstWithDep = visibleTasks.find(
      (t) => (Array.isArray(t.depends_on) && t.depends_on.length > 0) || layout.edges.some((e) => e.sourceId === String(t.task_id))
    );
    pipelineState.selectedTaskId = String((firstWithDep || visibleTasks[0]).task_id);
  }

  // Build SVG <defs> (blueprint dot grid + arrowheads)
  const defs = createSvgEl('defs');
  const pattern = createSvgEl('pattern', {
    id: 'pipeline-dot-grid',
    width: 24,
    height: 24,
    patternUnits: 'userSpaceOnUse'
  });
  pattern.appendChild(createSvgEl('circle', { cx: 12, cy: 12, r: 1, class: 'pipeline-svg-grid-dot' }));
  defs.appendChild(pattern);

  const restMarker = createSvgEl('marker', {
    id: 'pipeline-arrow-rest',
    viewBox: '0 0 10 10',
    refX: 8.5,
    refY: 5,
    markerWidth: 6,
    markerHeight: 6,
    orient: 'auto-start-reverse'
  });
  restMarker.appendChild(createSvgEl('path', { d: 'M 0 1 L 9 5 L 0 9 z', class: 'pipeline-arrow-rest' }));
  defs.appendChild(restMarker);

  const activeMarker = createSvgEl('marker', {
    id: 'pipeline-arrow-active',
    viewBox: '0 0 10 10',
    refX: 8.5,
    refY: 5,
    markerWidth: 6,
    markerHeight: 6,
    orient: 'auto-start-reverse'
  });
  activeMarker.appendChild(createSvgEl('path', { d: 'M 0 1 L 9 5 L 0 9 z', class: 'pipeline-arrow-active' }));
  defs.appendChild(activeMarker);

  svg.appendChild(defs);

  // Blueprint background pattern rect covering full SVG
  svg.appendChild(
    createSvgEl('rect', {
      x: 0,
      y: 0,
      width: '100%',
      height: '100%',
      fill: 'url(#pipeline-dot-grid)'
    })
  );

  const viewportGroup = createSvgEl('g', { id: 'pipeline-svg-viewport' });

  // Stage columns & headers
  layout.stages.forEach((stage, idx) => {
    if (idx > 0) {
      viewportGroup.appendChild(
        createSvgEl('line', {
          x1: stage.x - STAGE_GAP / 2,
          y1: STAGE_HEADER_Y,
          x2: stage.x - STAGE_GAP / 2,
          y2: layout.bounds.height - WORLD_PAD,
          class: 'pipeline-stage-divider'
        })
      );
    }

    viewportGroup.appendChild(
      createSvgEl('rect', {
        x: stage.x,
        y: stage.y,
        width: stage.width,
        height: STAGE_HEADER_H,
        rx: 8,
        class: 'pipeline-stage-header-bg'
      })
    );

    const titleText = createSvgEl('text', {
      x: stage.x + 12,
      y: stage.y + 23,
      class: 'pipeline-stage-title'
    });
    titleText.textContent = stage.label;
    viewportGroup.appendChild(titleText);

    const countText = createSvgEl('text', {
      x: stage.x + stage.width - 12,
      y: stage.y + 23,
      'text-anchor': 'end',
      class: 'pipeline-stage-count'
    });
    countText.textContent = `${stage.count}`;
    viewportGroup.appendChild(countText);
  });

  // Edges layer
  const edgesLayer = createSvgEl('g', { class: 'pipeline-edges-layer' });
  layout.edges.forEach(({ sourceId, targetId, d }) => {
    if (!d) return;
    const pathEl = createSvgEl('path', {
      d,
      class: 'pipeline-edge',
      'data-edge-source': sourceId,
      'data-edge-target': targetId,
      'marker-end': 'url(#pipeline-arrow-rest)'
    });
    edgesLayer.appendChild(pathEl);
  });
  viewportGroup.appendChild(edgesLayer);

  // Nodes layer
  const nodesLayer = createSvgEl('g', { class: 'pipeline-nodes-layer' });
  const incomingCounts = new Map();
  layout.edges.forEach((e) => {
    incomingCounts.set(e.targetId, (incomingCounts.get(e.targetId) || 0) + 1);
  });

  layout.nodes.forEach(({ task, stageKey, x, y, w, h }) => {
    const tid = String(task.task_id);
    const priority = String(task.priority || 'medium').toLowerCase();
    const depCount = Array.isArray(task.depends_on) ? task.depends_on.length : 0;

    const g = createSvgEl('g', {
      class: 'pipeline-node',
      transform: `translate(${x}, ${y})`,
      'data-task-node': tid,
      'data-stage': stageKey,
      'data-priority': priority,
      tabindex: '0',
      role: 'button',
      'aria-pressed': String(tid === pipelineState.selectedTaskId),
      'aria-label': `${task.title || tid} · ${formatStatusLabel(task.status)} · Priority ${formatPriorityLabel(priority)}`
    });

    const tooltip = createSvgEl('title');
    tooltip.textContent = `${task.title || tid} (${tid}) — ${formatStatusLabel(task.status)}`;
    g.appendChild(tooltip);

    g.appendChild(
      createSvgEl('rect', {
        x: 0,
        y: 0,
        width: w,
        height: h,
        rx: 12,
        class: 'pipeline-node-box'
      })
    );

    g.appendChild(
      createSvgEl('rect', {
        x: 1,
        y: 10,
        width: 3,
        height: h - 20,
        rx: 1.5,
        class: 'pipeline-node-rail'
      })
    );

    g.appendChild(renderStageGlyph(stageKey, 14, 11));

    const statusText = createSvgEl('text', {
      x: 28,
      y: 20,
      class: 'pipeline-node-status-text'
    });
    statusText.textContent = formatStatusLabel(task.status);
    g.appendChild(statusText);

    const priorityText = createSvgEl('text', {
      x: w - 12,
      y: 20,
      'text-anchor': 'end',
      class: 'pipeline-node-priority-text'
    });
    priorityText.textContent = formatPriorityLabel(priority);
    g.appendChild(priorityText);

    const lines = wrapTitleLines(task.title || tid);
    lines.forEach((line, i) => {
      const tEl = createSvgEl('text', {
        x: 14,
        y: 38 + i * 16,
        class: 'pipeline-node-title'
      });
      tEl.textContent = line;
      g.appendChild(tEl);
    });

    const idText = createSvgEl('text', {
      x: 14,
      y: h - 11,
      class: 'pipeline-node-id'
    });
    idText.textContent = tid;
    g.appendChild(idText);

    if (depCount > 0) {
      const pillW = 60;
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
      const depText = createSvgEl('text', {
        x: w - pillW / 2 - 10,
        y: h - 12,
        'text-anchor': 'middle',
        class: 'pipeline-node-dep-text'
      });
      depText.textContent = `${depCount} ${depCount === 1 ? 'dep' : 'deps'}`;
      g.appendChild(depText);
    }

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

  const selectedTask = allWsTasks.find((t) => String(t.task_id) === pipelineState.selectedTaskId) || null;
  renderTaskInspector(ws, selectedTask, allWsTasks);
}

function renderTaskInspector(ws, task, allWsTasks) {
  const emptyEl = document.getElementById('pipeline-inspector-empty');
  const contentEl = document.getElementById('pipeline-inspector-content');
  const subtitleEl = document.getElementById('pipeline-inspector-subtitle');
  const titleEl = document.getElementById('pipeline-task-title');
  const statusEl = document.getElementById('pipeline-task-status');
  const priorityEl = document.getElementById('pipeline-task-priority');
  const idEl = document.getElementById('pipeline-task-id');
  const wsEl = document.getElementById('pipeline-task-workspace');
  const stageEl = document.getElementById('pipeline-task-stage');
  const harnessNoteEl = document.getElementById('pipeline-task-harness-note');
  const tsEl = document.getElementById('pipeline-task-timestamps');
  const depsEl = document.getElementById('pipeline-task-deps');
  const dependentsEl = document.getElementById('pipeline-task-dependents');

  if (subtitleEl) {
    subtitleEl.textContent =
      pipelineState.mode === 'demo'
        ? 'Simulated demo task (illustrative)'
        : 'Read-only Savant task record';
  }

  if (!task || !ws) {
    if (emptyEl) emptyEl.hidden = false;
    if (contentEl) contentEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (contentEl) contentEl.hidden = false;

  const stageKey = mapTaskStage(task.status);
  if (titleEl) titleEl.textContent = task.title || task.task_id;
  if (statusEl) {
    statusEl.className = `pipeline-status-badge is-${stageKey}`;
    statusEl.textContent = formatStatusLabel(task.status);
  }
  if (priorityEl) {
    priorityEl.textContent = `Priority: ${formatPriorityLabel(task.priority)}`;
  }
  if (idEl) idEl.textContent = String(task.task_id || '—');
  if (wsEl) wsEl.textContent = `${ws.name} (${ws.isOpen ? 'open metadata' : 'closed'})`;
  if (stageEl) stageEl.textContent = stageDisplayLabel(stageKey);
  if (harnessNoteEl) {
    harnessNoteEl.textContent =
      pipelineState.mode === 'demo'
        ? 'Simulated demo — no live harness execution'
        : 'Unavailable in Savant /api/tasks';
  }
  if (tsEl) {
    tsEl.textContent = `Created ${formatTimestamp(task.created_at)} · Updated ${formatTimestamp(task.updated_at)}`;
  }

  const byId = new Map((allWsTasks || []).map((t) => [String(t.task_id), t]));

  if (depsEl) {
    depsEl.innerHTML = '';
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
        titleSpan.textContent = target ? target.title : `External / unindexed task`;
        const idSpan = document.createElement('span');
        idSpan.className = 'pipeline-dep-link-id';
        idSpan.textContent = String(depId);
        btn.append(titleSpan, idSpan);
        if (target) {
          btn.addEventListener('click', () => selectTask(String(depId)));
        } else {
          btn.disabled = true;
        }
        depsEl.appendChild(btn);
      });
    }
  }

  if (dependentsEl) {
    dependentsEl.innerHTML = '';
    const downstream = (allWsTasks || []).filter(
      (candidate) => Array.isArray(candidate.depends_on) && candidate.depends_on.map(String).includes(String(task.task_id))
    );
    if (downstream.length === 0) {
      const noneP = document.createElement('p');
      noneP.className = 'inspector-dd is-prose';
      noneP.textContent = 'None (no downstream dependents)';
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

function selectWorkspace(workspaceId) {
  pipelineState.selectedWorkspaceId = String(workspaceId || '');
  pipelineState.selectedTaskId = null;
  pipelineState.scope = 'focused';

  document.querySelectorAll('#pipeline-project-list .pipeline-ws-btn').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.getAttribute('data-workspace-id') === pipelineState.selectedWorkspaceId));
  });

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

  // If task was hidden by focused scope, expand to all tasks so it becomes visible
  if (
    pipelineState.scope === 'focused' &&
    !pipelineState.layoutCache.nodes.some((n) => String(n.task.task_id) === String(taskId))
  ) {
    pipelineState.scope = 'all';
    pipelineState.selectedTaskId = String(taskId);
    renderPipelineGraph();
    return;
  }

  pipelineState.selectedTaskId = String(taskId);
  highlightSelectionOnSvg();
  renderTaskInspector(ws, task, allWsTasks);
}

function setMode(nextMode) {
  const normalized = nextMode === 'demo' ? 'demo' : 'live';
  pipelineState.mode = normalized;
  pipelineState.selectedWorkspaceId = null;
  pipelineState.selectedTaskId = null;
  pipelineState.scope = 'focused';
  syncModeButtonsDom();

  if (normalized === 'live' && !pipelineState.liveSnapshot && pipelineState.status !== 'loading') {
    refresh();
    return;
  }

  renderTruthAndStatus();
  renderWorkspaceList();
  renderPipelineGraph();
}

function setScope(nextScope) {
  pipelineState.scope = nextScope === 'all' ? 'all' : 'focused';
  renderPipelineGraph();
}

async function refresh() {
  pipelineState.status = 'loading';
  pipelineState.error = null;
  if (pipelineState.mode === 'live') {
    renderTruthAndStatus();
    renderWorkspaceList();
    renderPipelineGraph();
  }

  try {
    const response = await fetch('/api/savant/snapshot', {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || !payload || payload.status !== 'ok') {
      const errMsg =
        (payload && payload.error) ||
        (response.status === 404
          ? 'Snapshot bridge returned HTTP 404 (static server without /api/savant/snapshot)'
          : `Snapshot endpoint returned HTTP ${response.status}`);
      pipelineState.status = 'error';
      pipelineState.error = errMsg;
      pipelineState.liveSnapshot = null;
    } else {
      pipelineState.status = 'ready';
      pipelineState.error = null;
      pipelineState.liveSnapshot = payload;
    }
  } catch (err) {
    pipelineState.status = 'error';
    pipelineState.error = (err && err.message) || 'Network error reaching /api/savant/snapshot';
    pipelineState.liveSnapshot = null;
  }

  if (pipelineState.mode === 'live') {
    renderTruthAndStatus();
    renderWorkspaceList();
    renderPipelineGraph();
  }
}

function setupCanvasInteractions() {
  const canvasEl = document.getElementById('pipeline-flow-canvas');
  if (!canvasEl) return;

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  canvasEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.button !== 1) return;
    if (e.target && e.target.closest && e.target.closest('.pipeline-node')) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvasEl.classList.add('is-dragging');
    if (typeof canvasEl.setPointerCapture === 'function') {
      try {
        canvasEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure in synthetic tests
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
      else if (action === 'pan-left') panBy(64, 0);
      else if (action === 'pan-right') panBy(-64, 0);
      else if (action === 'pan-up') panBy(0, 64);
      else if (action === 'pan-down') panBy(0, -64);
    });
  });
}

function setupPipelineControls() {
  window.addEventListener('veta:pipeline-mode-change', (e) => {
    const mode = e && e.detail && e.detail.mode;
    if (mode && mode !== pipelineState.mode) {
      setMode(mode);
    }
  });

  window.addEventListener('veta:workspace-filter-change', (e) => {
    const filter = e && e.detail && e.detail.filter;
    if (filter) {
      pipelineState.workspaceFilter = filter;
      syncModeButtonsDom();
      renderWorkspaceList();
      renderPipelineGraph();
    }
  });

  const refreshBtn = document.getElementById('btn-pipeline-refresh');
  if (refreshBtn) refreshBtn.addEventListener('click', () => refresh());

  const retryBtn = document.getElementById('btn-pipeline-retry');
  if (retryBtn) retryBtn.addEventListener('click', () => refresh());

  const overlayRetryBtn = document.getElementById('btn-overlay-retry');
  if (overlayRetryBtn) overlayRetryBtn.addEventListener('click', () => refresh());

  const switchDemoBtn = document.getElementById('btn-pipeline-switch-demo');
  if (switchDemoBtn) switchDemoBtn.addEventListener('click', () => setMode('demo'));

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
      pipelineState.searchQuery = '';
      if (searchInput) searchInput.value = '';
      syncModeButtonsDom();
      renderWorkspaceList();
      renderPipelineGraph();
    });
  }

  const scopeBtn = document.getElementById('btn-pipeline-scope');
  if (scopeBtn) {
    scopeBtn.addEventListener('click', () => {
      setScope(pipelineState.scope === 'focused' ? 'all' : 'focused');
    });
  }

  window.addEventListener(
    'resize',
    () => {
      if (pipelineState.layoutCache.nodes.length > 0) {
        fitView();
      }
    },
    { passive: true }
  );
}

function getState() {
  const dataset = activeDataset();
  const { workspaces } = computeWorkspaceStats(dataset);
  const filtered = getFilteredWorkspaces(workspaces);
  return {
    mode: pipelineState.mode,
    status: pipelineState.status,
    error: pipelineState.error,
    workspaceFilter: pipelineState.workspaceFilter,
    searchQuery: pipelineState.searchQuery,
    selectedWorkspaceId: pipelineState.selectedWorkspaceId,
    selectedTaskId: pipelineState.selectedTaskId,
    scope: pipelineState.scope,
    viewport: { ...pipelineState.viewport },
    summary: dataset && dataset.summary ? { ...dataset.summary } : null,
    visibleWorkspaceCount: filtered.length,
    visibleTaskCount: pipelineState.layoutCache.nodes.length,
    visibleEdgeCount: pipelineState.layoutCache.edges.length,
    totalTasksInWorkspace: pipelineState.layoutCache.totalTasksInWorkspace,
    totalEdgesInWorkspace: pipelineState.layoutCache.totalEdgesInWorkspace
  };
}

function initPipelines() {
  setupPipelineControls();
  setupCanvasInteractions();
  syncModeButtonsDom();

  window.__vetaPipelines = {
    setMode,
    selectWorkspace,
    selectTask,
    fitView,
    zoomBy,
    panBy,
    refresh,
    setScope,
    getState
  };

  refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPipelines);
} else {
  initPipelines();
}
