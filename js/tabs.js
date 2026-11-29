/**
 * VetaOS Engine · Unified 6-Tab Shell & Pure-Design Interactivity Controller
 * Coordinates Orbital, Pipelines, Fleet, Overview, Knowledge (Savant Knowledge Sector
 * Design Sample), and System tabs, bottom macOS Dock, Earth-to-wing SVG tethers,
 * 12-notch context meters, topbar inspector toggle, ⌘K Command Palette, and safe
 * textContent / createElementNS rendering.
 */

const VETA_DOMAIN_ORDER = ['life', 'school', 'fitness', 'money', 'knowledge', 'engine', 'settings'];
const ENGINE_TAB_ORDER = ['orbital', 'pipelines', 'fleet', 'overview', 'system'];
const TAB_ORDER = [...ENGINE_TAB_ORDER];
const PILLAR_DOMAINS = ['life', 'school', 'fitness', 'money'];
const SVG_NS_TABS = 'http://www.w3.org/2000/svg';

const TAB_META = {
  life: { label: 'Life', shortcut: 'L', provenance: 'Life Command', source: 'audit' },
  school: { label: 'School', shortcut: 'S', provenance: 'Biochem 30', source: 'audit' },
  fitness: { label: 'Fitness', shortcut: 'F', provenance: 'Training', source: 'audit' },
  money: { label: 'Money', shortcut: 'M', provenance: 'Papertrade :8768', source: 'audit' },
  settings: { label: 'Settings', shortcut: ',', provenance: 'Preferences', source: 'local' },
  vault: { label: 'Knowledge', shortcut: 'K', provenance: 'Savant Knowledge', source: 'preview' },
  engine: { label: 'Engine', shortcut: 'E', provenance: 'Control Plane', source: 'audit' },
  orbital: { label: 'Map', shortcut: '1', provenance: 'Engine Map', source: 'audit' },
  pipelines: { label: 'Pipelines', shortcut: '2', provenance: 'Active Flow', source: 'demo' },
  fleet: { label: 'Fleet', shortcut: '3', provenance: 'Control Plane', source: 'audit' },
  overview: { label: 'Overview', shortcut: '4', provenance: 'Control Plane', source: 'audit' },
  knowledge: { label: 'Knowledge · Savant', shortcut: 'K', provenance: 'Savant :8094', source: 'preview' },
  system: { label: 'System', shortcut: '5', provenance: 'Optics & Runtime', source: 'audit' }
};

const KNOWLEDGE_DOCS = [
  {
    id: 'vetaos-design-system',
    title: 'VetaOS Design System Manual',
    shortTitle: 'Design System',
    type: 'design-systems',
    typeLabel: 'Design systems',
    tags: ['#liquid-glass', '#wcag-aa', '#optics'],
    links: ['liquid-glass-formula', 'machado-shape-color', 'geist-type-ramp', 'zero-row-blur', 'prism-dock-nav'],
    authority: 'DESIGN-SYSTEM.md',
    scope: 'Hybrid Engine HUD and Apple dark station design',
    sections: [
      {
        heading: 'Current design direction',
        paragraphs: [
          'VetaOS uses a hybrid design. Engine is a holographic HUD cockpit with Geist typography, chamfered geometry and cyan interaction accents. The other stations use a native macOS dark appearance, liquid glass windows and a blurred nebula backdrop.'
        ],
        bullets: [
          'Engine uses a dense cockpit layout with a left rail, right context rail and bottom status bar.',
          'Ten harnesses have official logos inside stateful holographic orb rings.'
        ]
      }
    ]
  },
  {
    id: 'liquid-glass-formula',
    title: 'Apple Liquid Glass and Engine HUD Rim',
    shortTitle: 'Liquid Glass',
    type: 'research',
    typeLabel: 'Research',
    tags: ['#liquid-glass', '#optics'],
    links: ['vetaos-design-system', 'zero-row-blur', 'apple-hig-contrast', 'orbital-earth-disclosure'],
    authority: 'Vetaos.pen Holographic Optics Notes',
    scope: 'Apple station vibrancy and Engine HUD glass rim',
    sections: [
      {
        heading: 'Materials by Station',
        paragraphs: [
          'Apple stations use liquid glass and vibrancy. Engine uses a distinct holographic HUD with a glass rim.'
        ],
        bullets: [
          'Apple station surfaces use translucent materials and vibrancy.',
          'Automatic solid fallback under prefers-reduced-transparency: reduce.',
          'Engine panels use a restrained glass rim.'
        ]
      }
    ]
  },
  {
    id: 'machado-shape-color',
    title: 'Machado-2009 Shape + Color Rule',
    shortTitle: 'Shape + Color',
    type: 'decisions',
    typeLabel: 'Decisions',
    tags: ['#wcag-aa', '#optics'],
    links: ['vetaos-design-system', 'apple-hig-contrast', 'kahn-dag-ordering'],
    authority: 'VetaOS Design Decisions Log',
    scope: 'Colorblind-safe 4-cue Holographic HUD status vocabulary',
    sections: [
      {
        heading: 'Shape + Glyph + Label Invariant',
        paragraphs: [
          'Machado-2009 deuteranopia/protanopia simulation confirms that hue alone cannot safely distinguish working, idle, attention, and offline states.'
        ],
        bullets: [
          '● Working (#5CF2A8) = active / running.',
          '○ Idle (#8AD8F0) = standby / queued.',
          '▲ Attention (#FFC857) = blocked / stale / warning.',
          '⊘ Offline (#FF8A8A) = unavailable / halted.'
        ]
      }
    ]
  },
  {
    id: 'kahn-dag-ordering',
    title: 'Kahn Topological DAG Ordering',
    shortTitle: 'Kahn DAG',
    type: 'specs',
    typeLabel: 'Specs',
    tags: ['#dag-topology', '#provenance'],
    links: ['machado-shape-color', 'zero-row-blur', 'prism-dock-nav'],
    authority: 'Spatial Pipelines Architecture Spec',
    scope: 'Depth-layered topological layout, >= 48px gutters & critical paths',
    sections: [
      {
        heading: 'Deterministic Dependency Layering',
        paragraphs: [
          'Connected tasks are layered by Kahn topological depth with >= 48px column gutters so upstream roots sit left and downstream leaves sit right, connected by 3-layer fiber-optic cubic-Bezier conduits.'
        ],
        bullets: [
          'OR-within-status and AND-across-priority faceted filtering.',
          'Zero-edge workspaces automatically fall back to a >= 48px-gutter stage constellation.',
          'Pointer-capture guard keeps node buttons and controls clickable during canvas pan.'
        ]
      }
    ]
  },
  {
    id: 'loopback-bridge-contract',
    title: 'Loopback Bridge Security Contract',
    shortTitle: 'Loopback Guard',
    type: 'specs',
    typeLabel: 'Specs',
    tags: ['#security', '#provenance'],
    links: ['orbital-earth-disclosure', 'vetaos-design-system'],
    authority: 'server.py Security Invariants',
    scope: '127.0.0.1 / localhost / ::1 binding & GET/HEAD static allowlist',
    sections: [
      {
        heading: 'Strict Loopback & Pure-Design Isolation',
        paragraphs: [
          'The local development server enforces strict loopback Host and Origin validation and rejects mutating HTTP verbs. During pure-design phases, client scripts make zero backend API calls.'
        ],
        bullets: [
          'Rejects malformed or external Host headers with 400/403.',
          'All dynamic DOM rendering uses textContent and createElementNS.',
          'Zero external CDN font or asset requests.'
        ]
      }
    ]
  },
  {
    id: 'prism-dock-nav',
    title: 'macOS Dock Navigation',
    shortTitle: 'macOS Dock',
    type: 'decisions',
    typeLabel: 'Decisions',
    tags: ['#liquid-glass', '#optics'],
    links: ['vetaos-design-system', 'kahn-dag-ordering', 'geist-type-ramp'],
    authority: 'Shell Layout Decision #16',
    scope: 'Bottom-center macOS-style Dock with magnification',
    sections: [
      {
        heading: 'Dock Navigation',
        paragraphs: [
          'The bottom-center macOS-style Dock switches stations and magnifies icons near the pointer.'
        ],
        bullets: [
          'Keyboard shortcuts 1–6 switch tabs immediately.',
          'W3C APG horizontal tablist arrow-key navigation with roving tabindex.',
          'Zero duplicate OS docks or fake macOS menu bars.'
        ]
      }
    ]
  },
  {
    id: 'apple-hig-contrast',
    title: 'Material & Surface Contrast Study',
    shortTitle: 'WCAG Contrast',
    type: 'research',
    typeLabel: 'Research',
    tags: ['#wcag-aa', '#liquid-glass'],
    links: ['liquid-glass-formula', 'machado-shape-color', 'geist-type-ramp'],
    authority: 'WCAG 2.x Contrast Verification',
    scope: 'Composited glass luminance over Hubble backdrop & light daylight surfaces',
    sections: [
      {
        heading: 'Worst-Case Atmospheric Scrim Floors',
        paragraphs: [
          'All text tokens are verified against worst-case composited backdrops (sunlit Earth #4a6584, hv-surface #0A141C, and light midtone #9cb0c9) to maintain >= 4.5:1 AA contrast.'
        ],
        bullets: [
          'Dark Crystal primary text: >= 4.5:1 WCAG AA pass.',
          'Light theme primary text: 11.63:1 contrast ratio.',
          'Non-text borders and #5FD8F2 focus rings exceed 3.0:1 across both themes.'
        ]
      }
    ]
  },
  {
    id: 'orbital-earth-disclosure',
    title: 'Engine Earth Map Disclosure',
    shortTitle: 'Engine Earth Map',
    type: 'notes',
    typeLabel: 'Notes',
    tags: ['#orbital-earth', '#provenance'],
    links: ['liquid-glass-formula', 'loopback-bridge-contract'],
    authority: 'PROVENANCE.md & HARNESS_PROVENANCE',
    scope: 'Illustrative city anchors, live SVG tethers & unmapped local operators',
    sections: [
      {
        heading: 'Honest Geographic Grounding',
        paragraphs: [
          'Cloud harnesses pin to illustrative corporate headquarters or public facility cities with living SVG energy tethers, while OpenCode and GrokBot remain intentionally unmapped local/private runtimes.'
        ],
        bullets: [
          'Arcs carry explicit disclosure: Illustrative orbital arc (anchor only — no live traffic).',
          'The Earth map is one view within Engine, not a backdrop for every station.'
        ]
      }
    ]
  },
  {
    id: 'geist-type-ramp',
    title: 'Geist Dense Cockpit Type Ramp',
    shortTitle: 'Geist Ramp',
    type: 'design-systems',
    typeLabel: 'Design systems',
    tags: ['#wcag-aa', '#optics'],
    links: ['vetaos-design-system', 'prism-dock-nav', 'apple-hig-contrast'],
    authority: 'Typography & Density Grammar',
    scope: '24 / 16 / 13 / 11 cockpit scale, sentence case & tabular-nums',
    sections: [
      {
        heading: 'Compact Readability Without Whitespace Waste',
        paragraphs: [
          'Dense tables and telemetry strips lock to sentence-case labels, 28px compact rows, and tabular-nums alignment so numerical columns never jitter on updates.'
        ],
        bullets: [
          'Cockpit scale: 24px metrics, 16px panel headers, 13px body, 11px micro.',
          'Reader scale: 32px hero, 20px heading, 15px prose, 12px caption.',
          'Self-hosted WOFF2 fonts with zero external requests.'
        ]
      }
    ]
  },
  {
    id: 'zero-row-blur',
    title: 'Glass Material Performance',
    shortTitle: 'Glass Performance',
    type: 'notes',
    typeLabel: 'Notes',
    tags: ['#liquid-glass', '#dag-topology'],
    links: ['vetaos-design-system', 'liquid-glass-formula', 'kahn-dag-ordering'],
    authority: 'Compositor Performance Note',
    scope: 'Two-tier material separation for WebGL & scroll performance',
    sections: [
      {
        heading: 'Materials and Rendering',
        paragraphs: [
          'Apple stations use liquid glass with vibrancy; Engine uses a HUD glass rim. Dense content stays readable on solid surfaces.'
        ],
        bullets: [
          'Zero backdrop-filter on .dense-row, .harness-row, .fleet-row, .overview-row, or .knowledge-row.',
          'Animations restricted to transform and opacity with 140ms/180ms/250ms damped timing.'
        ]
      }
    ]
  },
  {
    id: 'savant-knowledge-dep-surface',
    title: 'Savant Knowledge Graph Dependency Surface',
    shortTitle: 'Savant Graph :8094',
    type: 'specs',
    typeLabel: 'Specs',
    tags: ['#savant-kg', '#dag-topology'],
    links: ['savant-abilities-completion', 'savant-researcher-audit', 'savant-checker-audit'],
    authority: 'Savant/KNOWLEDGE-DEP-SURFACE.md',
    scope: 'savant-knowledge-mcp (:8094) -> savant-server (:8090) -> PostgreSQL 17 & pgvector',
    sections: [
      {
        heading: 'Live Ecosystem Graph Topology',
        paragraphs: [
          'Documents how the Savant Knowledge Graph MCP bridge (:8094) composes Savant Server (:8090), Node.js Gateway (:3100), PostgreSQL 17 + pgvector, Quorum Consensus, and Tiered Hybrid Memory.'
        ],
        bullets: [
          'savant-knowledge-mcp :8094 depends_on savant-server :8090.',
          'Savant Ecosystem uses Quorum Consensus and Tiered Hybrid Memory.',
          'Explicit consumption edges track Savant Olympus, Quorum, and Hermes profiles.'
        ]
      }
    ]
  },
  {
    id: 'savant-abilities-completion',
    title: 'Savant Abilities On-Demand Linking',
    shortTitle: 'Savant Abilities',
    type: 'decisions',
    typeLabel: 'Decisions',
    tags: ['#savant-kg', '#wcag-aa'],
    links: ['savant-knowledge-dep-surface', 'savant-checker-audit'],
    authority: 'Savant/savant-abilities-completion.md',
    scope: 'DRY policy assets & strict on-demand repo binding (~54% prompt token reduction)',
    sections: [
      {
        heading: 'Shared Operational Policies & Lazy Repo Binding',
        paragraphs: [
          'Refactored 10 fleet personas onto shared single-source policy assets (reporting, evidence, communications, knowledge, operations) and moved repo constraints to strict on-demand repo_id binding.'
        ],
        bullets: [
          'Mean plain persona prompt reduced from 5,149 tokens to 2,389 tokens (~54% smaller).',
          'Explicit repo_id still resolves full repo rules (designer+repo.vetaos) only when scoped.'
        ]
      }
    ]
  },
  {
    id: 'savant-researcher-audit',
    title: 'Savant Context & MCP Timeout Audit',
    shortTitle: 'Context MCP Audit',
    type: 'research',
    typeLabel: 'Research',
    tags: ['#savant-kg', '#provenance'],
    links: ['savant-knowledge-dep-surface', 'savant-checker-audit'],
    authority: 'Savant/AUDIT-researcher.md',
    scope: 'Multi-stage semantic + AST + CodeGraph search fan-out diagnosis',
    sections: [
      {
        heading: 'Cartesian Graph Fan-Out Root Cause',
        paragraphs: [
          'Audits /api/context/research across pgvector semantic search, SQLite AST search, memory banks, and /run/savant/codegraph.sock Unix socket worker timeouts.'
        ],
        bullets: [
          'Explicit canonical repo scoping avoids Cartesian ThreadPool fan-out across indexed repos.',
          'MCP bridges occupy 127.0.0.1:8091–8095 (workspace, abilities, context, knowledge, reminders).'
        ]
      }
    ]
  },
  {
    id: 'savant-checker-audit',
    title: 'Savant Fleet Verification Audit',
    shortTitle: 'Checker Audit',
    type: 'notes',
    typeLabel: 'Notes',
    tags: ['#savant-kg', '#provenance'],
    links: ['savant-knowledge-dep-surface', 'savant-abilities-completion', 'savant-researcher-audit'],
    authority: 'Savant/AUDIT-checker.md',
    scope: 'Verified bridges 8091–8095, X-App-Name gate, and ctx_ Postgres counts',
    sections: [
      {
        heading: 'Adversarial Runtime Verification Ledger',
        paragraphs: [
          'Independent cross-check of SSE MCP bridges (:8091–:8095), X-App-Name header gating on :8090, and Postgres ctx_repos / ctx_files / ctx_chunks posture.'
        ],
        bullets: [
          'PostgreSQL baseline: 16 ctx_repos, 4,016 ctx_files, 4,341 ctx_chunks, 34 workspaces.',
          'Zero container shadow conflicts on ports 8091–8095.'
        ]
      }
    ]
  }
];

const SIM_STATE_LABELS = {
  idle: 'Idle (Simulated)',
  listening: 'Listening (Simulated)',
  thinking: 'Thinking (Simulated)',
  'tool-use': 'Tool-Use (Simulated)',
  focused: 'Focused (Simulated)'
};

const OVERVIEW_SAMPLE_RUNS = [
  { time: '11:04', harness: 'Antigravity', action: 'phase: Intake & Lock', duration: '11ms', statusKey: 'working', glyph: '●' },
  { time: '10:58', harness: 'Claude', action: 'pipeline: Worker Execution', duration: '14ms', statusKey: 'working', glyph: '●' },
  { time: '10:42', harness: 'Codex', action: 'phase: Independent Verify', duration: '22ms', statusKey: 'working', glyph: '●' },
  { time: '10:28', harness: 'Hermes', action: 'phase: Red-Green SHA Gate', duration: '88ms', statusKey: 'attention', glyph: '▲' },
  { time: '10:15', harness: 'Cursor', action: 'parallel: UI Polish & Lint', duration: '29ms', statusKey: 'idle', glyph: '○' },
  { time: '09:50', harness: 'Gemini', action: 'parallel: Tokens + Shell UI', duration: '18ms', statusKey: 'working', glyph: '●' },
  { time: '09:34', harness: 'OpenCode', action: 'phase: Release Signoff', duration: 'Local', statusKey: 'offline', glyph: '⊘' }
];

const OVERVIEW_SAMPLE_SCHEDULE = [
  { pillClass: 'is-green', pillText: '✓ Done', title: 'phase: Intake & Lock · Antigravity', phase: 'VERIFIED' },
  { pillClass: 'is-green', pillText: '✓ Done', title: 'parallel: Tokens + Shell UI · Gemini', phase: 'VERIFIED' },
  { pillClass: 'is-blue', pillText: '● Active', title: 'pipeline: Worker Execution · Claude', phase: '1/3' },
  { pillClass: 'is-amber', pillText: '▲ Gate', title: 'phase: Red-Green SHA Gate · Hermes', phase: '2/3' },
  { pillClass: 'is-red', pillText: '▲ Blocked', title: 'phase: Independent Verify · Codex', phase: 'BLOCKED' },
  { pillClass: 'is-neutral', pillText: '○ Queued', title: 'phase: Release Signoff · OpenCode', phase: '0/3' }
];

const FLEET_ROSTER_ROLES = {
  antigravity: 'Kernel',
  claude: 'Synthesis',
  codex: 'Verify',
  hermes: 'Worker',
  cursor: 'IDE',
  gemini: 'Design',
  ollama: 'Local'
};

const FALLBACK_WORKSPACES = [
  { workspace_id: 'demo-ws-observatory', name: 'Harness Orchestration', isOpen: true, taskCount: 7, edgeCount: 10 },
  { workspace_id: 'demo-ws-shader', name: 'Earth Shader Calibration', isOpen: true, taskCount: 3, edgeCount: 2 },
  { workspace_id: 'demo-ws-inventory', name: 'Inventory cleanup', isOpen: false, taskCount: 2, edgeCount: 0 },
  { workspace_id: 'demo-ws-empty', name: 'Empty Sandbox Workspace', isOpen: true, taskCount: 0, edgeCount: 0 }
];

const tabsState = {
  activeDomain: 'life',
  activeEngineTab: 'orbital',
  activeTab: 'life',
  fleetFilter: 'all',
  fleetView: 'table',
  fleetSimState: 'idle',
  selectedFleetHarnessId: 'antigravity',
  knowledgeDocId: 'vetaos-design-system',
  knowledgeType: 'all',
  knowledgeTag: null,
  knowledgeQuery: '',
  overviewSortKey: 'edges',
  overviewSortDir: 'desc',
  pipelineSnapshot: {
    mode: 'demo',
    status: 'ready',
    summary: { workspaces_total: 4, workspaces_open: 3, tasks_total: 12, dependency_edges: 12 },
    workspaces: FALLBACK_WORKSPACES,
    tasks: [],
    error: null
  },
  cmdHighlightedIdx: 0,
  cmdItems: []
};

function getHarnessesSafe() {
  if (window.VetaV3Shell && typeof window.VetaV3Shell.getHarnesses === 'function') {
    return window.VetaV3Shell.getHarnesses();
  }
  return [];
}

function getInspectorRefForTab(tabId) {
  if (tabId === 'orbital') {
    return {
      panel: document.getElementById('harness-inspector'),
      btn: document.getElementById('btn-toggle-inspector'),
      panelId: 'harness-inspector'
    };
  }
  if (tabId === 'pipelines') {
    return {
      panel: document.getElementById('pipeline-task-inspector'),
      btn: document.getElementById('btn-toggle-pipeline-inspector'),
      panelId: 'pipeline-task-inspector'
    };
  }
  if (tabId === 'fleet') {
    return {
      panel: document.getElementById('fleet-inspector'),
      btn: document.getElementById('btn-toggle-fleet-inspector'),
      panelId: 'fleet-inspector'
    };
  }
  if (tabId === 'knowledge') {
    return {
      panel: document.getElementById('knowledge-reader'),
      btn: null,
      panelId: 'knowledge-reader'
    };
  }
  return { panel: null, btn: null, panelId: null };
}

function syncTopbarInspectorButton() {
  const topBtn = document.getElementById('btn-topbar-inspector');
  if (!topBtn) return;
  const { panel } = getInspectorRefForTab(tabsState.activeTab);
  if (!panel) {
    topBtn.setAttribute('aria-pressed', 'false');
    topBtn.classList.remove('is-active');
    return;
  }
  const expanded = panel.getAttribute('data-collapsed') !== 'true' && !panel.hidden;
  topBtn.setAttribute('aria-pressed', String(expanded));
  topBtn.classList.toggle('is-active', expanded);
}

function toggleActiveInspector() {
  const { panel, btn, panelId } = getInspectorRefForTab(tabsState.activeTab);
  if (!panel) return;
  if (panelId === 'knowledge-reader') {
    const nextHidden = !panel.hidden;
    panel.hidden = nextHidden;
    panel.setAttribute('data-collapsed', String(nextHidden));
    syncTopbarInspectorButton();
    return;
  }
  const collapsed = panel.getAttribute('data-collapsed') === 'true';
  const nextCollapsed = !collapsed;
  panel.setAttribute('data-collapsed', String(nextCollapsed));
  if (btn) {
    btn.setAttribute('aria-expanded', String(!nextCollapsed));
    btn.textContent = nextCollapsed ? 'Show' : 'Hide';
    btn.setAttribute('title', nextCollapsed ? 'Expand inspector' : 'Collapse inspector');
  }
  syncTopbarInspectorButton();
  if (panelId === 'pipeline-task-inspector' && window.__vetaPipelines && typeof window.__vetaPipelines.fitView === 'function') {
    requestAnimationFrame(() => window.__vetaPipelines.fitView());
  }
}

function updateTopbarTruthPill() {
  const pill = document.getElementById('data-provenance-pill');
  const tabNameEl = document.getElementById('v4-active-tab-name');
  const labelEl = document.getElementById('v4-provenance-label');
  const tab = tabsState.activeTab;
  const meta = TAB_META[tab] || TAB_META.orbital;

  if (tabNameEl) tabNameEl.textContent = meta.label;

  let text = meta.provenance;
  let source = meta.source;

  if (tab === 'pipelines' && tabsState.pipelineSnapshot.mode !== 'demo') {
    text = 'Offline Preview';
    source = 'offline';
  } else if (tab === 'fleet' && tabsState.fleetSimState !== 'idle') {
    text = `Control Plane · ${SIM_STATE_LABELS[tabsState.fleetSimState] || 'Ready'}`;
    source = 'audit';
  }

  if (pill) {
    pill.setAttribute('data-source', source);
    pill.setAttribute('title', text);
  }
  if (labelEl) labelEl.textContent = text;
}

function makeNotchMeter(pctInput, holoStatus = 'idle', roleClass = 'root', harnessId = null) {
  if (window.VetaV3Shell && typeof window.VetaV3Shell.buildNotchMeter === 'function') {
    return window.VetaV3Shell.buildNotchMeter(pctInput, holoStatus, roleClass, harnessId);
  }
  const pct = Math.max(0, Math.min(100, parseInt(String(pctInput || '0'), 10) || 0));
  let litCount = Math.round((pct / 100) * 12);
  if (pct > 0 && litCount === 0) litCount = 1;

  const meter = document.createElement('span');
  meter.className = 'hv-notch-meter';
  meter.setAttribute('role', 'img');
  meter.setAttribute('data-role', roleClass || 'root');
  if (harnessId) meter.setAttribute('data-harness', harnessId);
  meter.setAttribute('data-holo-status', holoStatus || 'idle');
  meter.setAttribute('aria-label', `${litCount} of 12 context notches (${pct}%)`);

  for (let i = 1; i <= 12; i += 1) {
    const notch = document.createElement('span');
    let cls = 'hv-notch';
    if (i <= litCount) {
      cls += ' is-lit';
      cls += holoStatus === 'attention' ? ' is-warn' : ' is-role';
    }
    notch.className = cls;
    meter.appendChild(notch);
  }
  return meter;
}

function getSafeBox(el, fallback) {
  if (!el || typeof el.getBoundingClientRect !== 'function') return fallback;
  const r = el.getBoundingClientRect();
  if (!r || (!r.width && !r.height)) return fallback;
  return r;
}

function createTetherSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS_TABS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function renderTethers() {
  const svg = document.getElementById('tether-svg');
  if (!svg) return [];

  const earthBackdropOn = document.documentElement.getAttribute('data-earth-backdrop') !== 'off';
  if (tabsState.activeTab !== 'orbital' || !earthBackdropOn) {
    svg.replaceChildren();
    return [];
  }

  const vw = (typeof window !== 'undefined' && window.innerWidth) || 1440;
  const vh = (typeof window !== 'undefined' && window.innerHeight) || 900;
  svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);

  const shellState = window.VetaV3Shell && typeof window.VetaV3Shell.getState === 'function'
    ? window.VetaV3Shell.getState()
    : null;
  const reducedMotion = Boolean(
    (shellState && shellState.reducedMotion) ||
    document.documentElement.getAttribute('data-motion') === 'reduced'
  );
  const selectedId = (shellState && shellState.selectedHarnessId) || 'antigravity';
  const harness = getHarnessesSafe().find((h) => h.id === selectedId || h.earthAnchorId === selectedId) || getHarnessesSafe()[0];
  const roleClass = (harness && harness.roleClass) || 'root';
  const markerLookupId = (harness && harness.earthAnchorId) || selectedId;

  const markersLayer = document.getElementById('earth-markers-layer');
  const markerPin = markersLayer
    ? (markersLayer.querySelector(`[data-marker-id="${markerLookupId}"]`) || markersLayer.querySelector(`[data-marker-id="${selectedId}"]`) || markersLayer.querySelector('.earth-marker-btn.is-selected'))
    : null;

  let bx = vw * 0.5;
  let by = vh * 0.5;
  if (markerPin && markerPin.style && markerPin.style.display !== 'none' && typeof markerPin.getBoundingClientRect === 'function') {
    const pr = markerPin.getBoundingClientRect();
    if (pr && (pr.width > 0 || pr.height > 0 || pr.left !== 0 || pr.top !== 0)) {
      bx = pr.left + pr.width * 0.5;
      by = pr.top + pr.height * 0.5;
    }
  } else {
    const earthStage = document.getElementById('earth-stage');
    if (earthStage && typeof earthStage.getBoundingClientRect === 'function') {
      const sr = earthStage.getBoundingClientRect();
      if (sr && sr.width > 0 && sr.height > 0) {
        bx = sr.left + sr.width * 0.5;
        by = sr.top + sr.height * 0.5;
      }
    }
  }

  const children = [];
  const rightWing = document.getElementById('harness-inspector');
  if (rightWing && rightWing.getAttribute('data-collapsed') !== 'true') {
    const rr = getSafeBox(rightWing, { left: vw - 326, top: 64, width: 310, height: vh - 152, right: vw - 16, bottom: vh - 88 });
    const txRight = rr.left;
    const tyRight = rr.top + rr.height * 0.36;
    const mx1 = (bx + txRight) * 0.5;
    const dRight = `M ${bx.toFixed(1)} ${by.toFixed(1)} C ${mx1.toFixed(1)} ${by.toFixed(1)}, ${mx1.toFixed(1)} ${tyRight.toFixed(1)}, ${txRight.toFixed(1)} ${tyRight.toFixed(1)}`;

    children.push(createTetherSvgEl('path', {
      d: dRight,
      class: `hv-tether-path is-right is-role-${roleClass} is-harness-${selectedId}`,
      'data-tether-side': 'right',
      'data-harness-id': selectedId
    }));
    children.push(createTetherSvgEl('path', {
      d: dRight,
      class: 'hv-tether-fringe is-right',
      'data-tether-side': 'right'
    }));
    if (!reducedMotion) {
      const pulse = createTetherSvgEl('circle', {
        r: '3.2',
        class: `hv-tether-pulse is-role-${roleClass} is-harness-${selectedId}`
      });
      pulse.appendChild(createTetherSvgEl('animateMotion', {
        dur: '1.7s',
        repeatCount: 'indefinite',
        path: dRight
      }));
      children.push(pulse);
    }
  }

  const leftWing = document.getElementById('harness-dock');
  if (leftWing && leftWing.getAttribute('data-collapsed') !== 'true') {
    const lr = getSafeBox(leftWing, { left: 16, top: 64, right: 260, bottom: vh - 88, width: 244, height: vh - 152 });
    const activeRow = document.querySelector('#harness-dock-list .harness-row-btn[aria-selected="true"]');
    const ar = activeRow && typeof activeRow.getBoundingClientRect === 'function' ? activeRow.getBoundingClientRect() : null;
    const txLeft = lr.right;
    const tyLeft = ar && ar.height > 0
      ? Math.max(lr.top + 30, Math.min(lr.bottom - 20, ar.top + ar.height * 0.5))
      : lr.top + lr.height * 0.36;
    const mx2 = (txLeft + bx) * 0.5;
    const dLeft = `M ${txLeft.toFixed(1)} ${tyLeft.toFixed(1)} C ${mx2.toFixed(1)} ${tyLeft.toFixed(1)}, ${mx2.toFixed(1)} ${by.toFixed(1)}, ${bx.toFixed(1)} ${by.toFixed(1)}`;

    children.push(createTetherSvgEl('path', {
      d: dLeft,
      class: `hv-tether-path is-left is-role-${roleClass} is-harness-${selectedId}`,
      'data-tether-side': 'left',
      'data-harness-id': selectedId
    }));
    children.push(createTetherSvgEl('path', {
      d: dLeft,
      class: 'hv-tether-fringe is-left',
      'data-tether-side': 'left'
    }));
    if (!reducedMotion) {
      const pulse = createTetherSvgEl('circle', {
        r: '2.8',
        class: `hv-tether-pulse is-role-${roleClass} is-harness-${selectedId}`
      });
      pulse.appendChild(createTetherSvgEl('animateMotion', {
        dur: '1.9s',
        repeatCount: 'indefinite',
        path: dLeft
      }));
      children.push(pulse);
    }
  }

  const commBar = document.getElementById('harness-comm-bar');
  if (commBar) {
    const cr = getSafeBox(commBar, { left: vw * 0.5 - 260, top: vh - 210, right: vw * 0.5 + 260, bottom: vh - 170, width: 520, height: 40 });
    const txComm = cr.left + cr.width * 0.5;
    const tyComm = cr.top;
    const cy1 = by + (tyComm - by) * 0.45;
    const dComm = `M ${bx.toFixed(1)} ${by.toFixed(1)} C ${bx.toFixed(1)} ${cy1.toFixed(1)}, ${txComm.toFixed(1)} ${cy1.toFixed(1)}, ${txComm.toFixed(1)} ${tyComm.toFixed(1)}`;

    children.push(createTetherSvgEl('path', {
      d: dComm,
      class: `hv-tether-path is-comm is-role-${roleClass} is-harness-${selectedId}`,
      'data-tether-side': 'comm',
      'data-harness-id': selectedId
    }));
    children.push(createTetherSvgEl('path', {
      d: dComm,
      class: 'hv-tether-fringe is-comm',
      'data-tether-side': 'comm'
    }));
    if (!reducedMotion) {
      const pulse = createTetherSvgEl('circle', {
        r: '2.6',
        class: `hv-tether-pulse is-role-${roleClass} is-harness-${selectedId}`
      });
      pulse.appendChild(createTetherSvgEl('animateMotion', {
        dur: '2.1s',
        repeatCount: 'indefinite',
        path: dComm
      }));
      children.push(pulse);
    }
  }

  svg.replaceChildren(...children);
  return children;
}

function setupTetherListeners() {
  window.addEventListener('veta:harness-select', renderTethers);
  window.addEventListener('veta:comm-send', renderTethers);
  window.addEventListener('veta:optics-change', renderTethers);
  window.addEventListener('veta:motion-change', renderTethers);
  window.addEventListener('veta:viewpoint-change', renderTethers);
  window.addEventListener('resize', renderTethers, { passive: true });

  const markersLayer = document.getElementById('earth-markers-layer');
  if (markersLayer && typeof MutationObserver === 'function') {
    let scheduled = false;
    const obs = new MutationObserver(() => {
      if (tabsState.activeTab !== 'orbital' || scheduled) return;
      const orbPanel = document.getElementById('panel-orbital');
      if (orbPanel && orbPanel.classList.contains('is-entering')) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        renderTethers();
      });
    });
    obs.observe(markersLayer, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    });
  }
}

function cancelPanelAnims(panel) {
  if (!panel) return;
  if (panel._vetaExitAnim) {
    var ex = panel._vetaExitAnim;
    panel._vetaExitAnim = null;
    try { ex.cancel(); } catch {}
  }
  if (panel._vetaEnterAnim) {
    var en = panel._vetaEnterAnim;
    panel._vetaEnterAnim = null;
    try { en.cancel(); } catch {}
  }
}

function prefersReducedMotion() {
  if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-motion') === 'reduced') return true;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

function transitionPanels(oldPanel, newPanel) {
  var panels = document.querySelectorAll('#v4-stage-viewport [data-v4-panel]');
  var reduced = prefersReducedMotion();
  var canAnimate = !reduced && oldPanel && newPanel && oldPanel !== newPanel && typeof newPanel.animate === 'function' && typeof oldPanel.animate === 'function';

  panels.forEach(function (panel) {
    if (panel === newPanel) return;
    if (canAnimate && panel === oldPanel) return;
    cancelPanelAnims(panel);
    panel.classList.remove('is-active', 'is-exiting', 'is-entering');
    panel.setAttribute('aria-hidden', 'true');
    panel.setAttribute('inert', '');
  });

  if (!canAnimate) {
    if (newPanel) {
      cancelPanelAnims(newPanel);
      newPanel.classList.remove('is-exiting', 'is-entering');
      newPanel.classList.add('is-active');
      newPanel.setAttribute('aria-hidden', 'false');
      newPanel.removeAttribute('inert');
    }
    return;
  }

  cancelPanelAnims(oldPanel);
  oldPanel.classList.remove('is-active', 'is-entering');
  oldPanel.classList.add('is-exiting');
  oldPanel.setAttribute('aria-hidden', 'true');
  oldPanel.setAttribute('inert', '');
  var exitAnim = oldPanel.animate(
    [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.97)' }],
    { duration: 160, easing: 'cubic-bezier(0.32, 0, 0.67, 0)', fill: 'forwards' }
  );
  oldPanel._vetaExitAnim = exitAnim;
  exitAnim.onfinish = function () {
    if (oldPanel._vetaExitAnim === exitAnim) {
      oldPanel._vetaExitAnim = null;
      oldPanel.classList.remove('is-exiting');
      try { exitAnim.cancel(); } catch {}
    }
  };
  exitAnim.oncancel = function () {
    if (oldPanel._vetaExitAnim === exitAnim) {
      oldPanel._vetaExitAnim = null;
      oldPanel.classList.remove('is-exiting');
    }
  };

  cancelPanelAnims(newPanel);
  newPanel.classList.remove('is-exiting');
  newPanel.classList.add('is-active', 'is-entering');
  newPanel.setAttribute('aria-hidden', 'false');
  newPanel.removeAttribute('inert');
  var enterAnim = newPanel.animate(
    [{ opacity: 0, transform: 'scale(1.03)' }, { opacity: 1, transform: 'scale(1)' }],
    { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'none' }
  );
  newPanel._vetaEnterAnim = enterAnim;
  enterAnim.onfinish = function () {
    if (newPanel._vetaEnterAnim === enterAnim) {
      newPanel._vetaEnterAnim = null;
      newPanel.classList.remove('is-entering');
    }
  };
  enterAnim.oncancel = function () {
    if (newPanel._vetaEnterAnim === enterAnim) {
      newPanel._vetaEnterAnim = null;
      newPanel.classList.remove('is-entering');
    }
  };
}

let leavingEngineTimer = null;

function applyDomainShellChrome(domainId, panelId, updateHash = false) {
  const root = document.documentElement;
  const shell = document.getElementById('v4-viewport-shell');
  const dockWrap = document.getElementById('prism-dock-wrap');
  const inspectorBtn = document.getElementById('btn-topbar-inspector');
  const oldPanel = document.querySelector('#v4-stage-viewport > .v4-tab-panel.is-active');
  const newPanel = document.querySelector(`#v4-stage-viewport [data-v4-panel="${panelId}"]`);
  const prevDomain = tabsState.activeDomain;

  if (leavingEngineTimer) {
    clearTimeout(leavingEngineTimer);
    leavingEngineTimer = null;
  }
  if (prevDomain === 'engine' && domainId !== 'engine' && !prefersReducedMotion()) {
    root.classList.add('is-leaving-engine');
    leavingEngineTimer = setTimeout(() => {
      leavingEngineTimer = null;
      root.classList.remove('is-leaving-engine');
    }, 270);
  } else {
    root.classList.remove('is-leaving-engine');
  }

  tabsState.activeDomain = domainId;
  tabsState.activeTab = panelId;

  document.querySelectorAll('#veta-dock [data-veta-domain], #veta-domain-nav [data-veta-domain]').forEach((btn) => {
    const active = btn.getAttribute('data-veta-domain') === domainId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
    btn.setAttribute('aria-selected', String(active));
    btn.setAttribute('tabindex', active ? '0' : '-1');
    if (active) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });

  root.setAttribute('data-domain', domainId);
  root.setAttribute('data-space', domainId === 'engine' ? 'engine' : 'apple');
  if (shell) {
    shell.setAttribute('data-domain', domainId);
    shell.setAttribute('data-active-tab', panelId);
    shell.setAttribute('data-backdrop', domainId === 'engine' ? 'engine' : 'calm');
  }

  if (dockWrap) {
    dockWrap.hidden = domainId !== 'engine';
  }
  if (inspectorBtn) {
    inspectorBtn.hidden = domainId !== 'engine' && domainId !== 'vault';
  }

  transitionPanels(oldPanel, newPanel);

  if (updateHash) {
    try {
      const targetHash = domainId === 'engine' ? `#${panelId}` : `#${domainId}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    } catch {
      // Ignore hash restrictions
    }
  }
}

let earthPausedByShell = false;
let pauseEarthTimer = null;

function cancelScheduledEarthPause() {
  if (pauseEarthTimer) {
    clearTimeout(pauseEarthTimer);
    pauseEarthTimer = null;
  }
}

function pauseEarthIfHidden() {
  cancelScheduledEarthPause();
  if (tabsState.activeDomain === 'engine') return;
  const eng = window.__vetaEngine;
  if (!eng || typeof eng.getState !== 'function' || typeof eng.simulateWebGLFallback !== 'function') return;
  const st = eng.getState();
  if (st && st.mode === 'webgl') {
    earthPausedByShell = true;
    document.documentElement.classList.add('is-earth-paused-hidden');
    eng.simulateWebGLFallback(true);
  }
}

function scheduleEarthPause() {
  cancelScheduledEarthPause();
  if (tabsState.activeDomain === 'engine') return;
  const delay = prefersReducedMotion() ? 0 : 200;
  pauseEarthTimer = setTimeout(pauseEarthIfHidden, delay);
}

function resumeEarthForEngine() {
  cancelScheduledEarthPause();
  if (!earthPausedByShell) return;
  const eng = window.__vetaEngine;
  if (!eng || typeof eng.simulateWebGLFallback !== 'function') return;
  earthPausedByShell = false;
  document.documentElement.classList.remove('is-earth-paused-hidden');
  eng.simulateWebGLFallback(false);
}

let prewarmCleanup = null;

function finishStationPrewarm() {
  if (prewarmCleanup) {
    prewarmCleanup();
    prewarmCleanup = null;
  }
  document.documentElement.classList.remove(
    'is-prewarming-engine',
    'is-prewarming-school',
    'is-prewarming-fitness'
  );
}

function scheduleStationPrewarm() {
  if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function') return;
  const run = () => {
    if (document.fonts && typeof document.fonts.load === 'function') {
      ['400 13px "Geist"', '500 13px "Geist"', '600 16px "Geist"', '400 13px "Geist Mono"', '500 13px "Geist Mono"'].forEach((spec) => {
        document.fonts.load(spec).catch(() => {});
      });
    }
    const orbPanel = document.getElementById('panel-orbital');
    if (orbPanel) {
      orbPanel.querySelectorAll('img').forEach((img) => {
        if (typeof img.decode === 'function') img.decode().catch(() => {});
      });
    }
    const fitPanel = document.getElementById('panel-fitness');
    if (fitPanel) {
      fitPanel.querySelectorAll('img').forEach((img) => {
        if (typeof img.decode === 'function') img.decode().catch(() => {});
      });
    }

    const root = document.documentElement;
    let appleCancelled = false;
    let engineCancelled = false;
    let engineRaf = 0;

    const getSpareWp = () => {
      const wpLayers = document.querySelectorAll('#apple-wallpaper .wallpaper-layer');
      return Array.from(wpLayers).find((l) => !l.classList.contains('is-visible')) || null;
    };
    const resetSpareWp = (spareWp) => {
      if (!spareWp) return;
      spareWp.style.zIndex = '1';
      spareWp.style.opacity = '0';
    };

    prewarmCleanup = () => {
      appleCancelled = true;
      engineCancelled = true;
      if (engineRaf) {
        cancelAnimationFrame(engineRaf);
        engineRaf = 0;
      }
      resetSpareWp(getSpareWp());
    };

    // Phase A: Prewarm School + Fitness immediately (1 painted frame each behind opaque #apple-wallpaper).
    const applePhases = [];
    if (tabsState.activeDomain !== 'school' && document.getElementById('panel-school')) {
      applePhases.push({ cls: 'is-prewarming-school', wp: 'school' });
    }
    if (tabsState.activeDomain !== 'fitness' && document.getElementById('panel-fitness')) {
      applePhases.push({ cls: 'is-prewarming-fitness', wp: 'fitness' });
    }
    if (applePhases.length) {
      let idx = 0;
      const applyApplePhase = (p) => {
        root.classList.remove('is-prewarming-school', 'is-prewarming-fitness');
        const spareWp = getSpareWp();
        if (p) {
          root.classList.add(p.cls);
          if (spareWp && p.wp) {
            spareWp.style.backgroundImage = `url("./assets/generated/wallpapers/${p.wp}.webp")`;
            spareWp.style.zIndex = '0';
            spareWp.style.opacity = '1';
          }
        } else {
          resetSpareWp(spareWp);
        }
      };
      const runApplePhase = () => {
        if (appleCancelled) return;
        applyApplePhase(applePhases[idx]);
        // Wait 2 rAFs so the browser actually paints/commits 1 full frame before advancing.
        requestAnimationFrame(() => {
          if (appleCancelled) return;
          requestAnimationFrame(() => {
            if (appleCancelled) return;
            idx += 1;
            if (idx >= applePhases.length) {
              applyApplePhase(null);
              return;
            }
            runApplePhase();
          });
        });
      };
      runApplePhase();
    }

    // Phase B: Prewarm Engine for 1 painted frame behind #apple-wallpaper once Earth textures load (<= 24 frames), then pause Earth rAF.
    const startEnginePrewarm = () => {
      if (engineCancelled || tabsState.activeDomain === 'engine') return;
      root.classList.add('is-prewarming-engine');
      requestAnimationFrame(() => {
        if (engineCancelled) return;
        requestAnimationFrame(() => {
          if (engineCancelled) return;
          pauseEarthIfHidden();
          root.classList.remove('is-prewarming-engine');
        });
      });
    };

    if (tabsState.activeDomain !== 'engine') {
      let tries = 0;
      const waitTexturesThenWarm = () => {
        engineRaf = 0;
        if (engineCancelled || tabsState.activeDomain === 'engine') return;
        const eng = window.__vetaEngine;
        const st = eng && typeof eng.getState === 'function' ? eng.getState() : null;
        if (!st || st.mode !== 'webgl' || st.texturesLoaded || tries >= 24) {
          startEnginePrewarm();
          return;
        }
        tries += 1;
        engineRaf = requestAnimationFrame(waitTexturesThenWarm);
      };
      waitTexturesThenWarm();
    }
  };
  const scheduleIdle = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 60 });
    } else {
      setTimeout(run, 16);
    }
  };
  if (document.readyState === 'complete') scheduleIdle();
  else window.addEventListener('load', scheduleIdle, { once: true });
}

function selectVetaDomain(domainId, optionsOrSubTab = {}) {
  const raw = String(domainId || 'life').toLowerCase();
  const normalized = raw === 'vault' ? 'knowledge' : raw === 'orbital' ? 'engine' : raw;
  const domain = VETA_DOMAIN_ORDER.includes(normalized) ? normalized : 'life';

  const opts = typeof optionsOrSubTab === 'string' ? { subTab: optionsOrSubTab } : (optionsOrSubTab || {});
  const updateHash = opts.updateHash !== false;

  if (domain === 'engine') {
    const subTab = opts.subTab && ENGINE_TAB_ORDER.includes(opts.subTab)
      ? opts.subTab
      : (tabsState.activeEngineTab || 'orbital');
    return selectTab(subTab, { updateHash, forceEngine: true });
  }

  if (domain === 'knowledge') {
    return selectTab('knowledge', { updateHash });
  }

  finishStationPrewarm();
  applyDomainShellChrome(domain, domain, updateHash);
  scheduleEarthPause();
  const targetPanel = document.getElementById(`panel-${domain}`);
  const needsInitialRender = targetPanel && !targetPanel.querySelector('.veta-pillar-shell, .settings-window');
  if (needsInitialRender && window.__vetaDomains && typeof window.__vetaDomains.renderAll === 'function') {
    window.__vetaDomains.renderAll();
  }
  updateTopbarTruthPill();
  syncTopbarInspectorButton();
  const tetherSvg = document.getElementById('tether-svg');
  if (tetherSvg && tetherSvg.childNodes && tetherSvg.childNodes.length) {
    tetherSvg.replaceChildren();
  }

  if (window.__vetaAI && typeof window.__vetaAI.refreshContext === 'function') {
    window.__vetaAI.refreshContext();
  }

  window.dispatchEvent(new CustomEvent('veta:domain-change', { detail: { domain, activeTab: domain } }));
  return domain;
}

function setupDomainNav() {
  document.querySelectorAll('#veta-dock [data-veta-domain], #veta-domain-nav [data-veta-domain]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectVetaDomain(btn.getAttribute('data-veta-domain'));
    });
  });

  const brandLogo = document.getElementById('veta-brand-logo');
  if (brandLogo) {
    brandLogo.addEventListener('click', (e) => {
      e.preventDefault();
      selectVetaDomain('life');
    });
  }

  const aiToggleBtn = document.getElementById('btn-veta-ai-toggle');
  if (aiToggleBtn) {
    aiToggleBtn.addEventListener('click', () => {
      if (window.__vetaAI && typeof window.__vetaAI.toggle === 'function') {
        window.__vetaAI.toggle();
      }
    });
  }

  const settingsBtn = document.getElementById('btn-topbar-settings');
  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
      selectTab('system');
    });
  }

  window.addEventListener('veta:select-domain', (e) => {
    const d = e && e.detail ? e.detail.domain : null;
    const sub = e && e.detail ? e.detail.subTarget : null;
    if (d) selectVetaDomain(d, { subTab: sub });
  });
}

function selectTab(tabId, options = {}) {
  const raw = String(tabId || 'orbital').toLowerCase();
  if (PILLAR_DOMAINS.includes(raw)) {
    return selectVetaDomain(raw, options);
  }
  if (raw === 'vault') {
    return selectTab('knowledge', options);
  }
  if (raw === 'engine') {
    return selectVetaDomain('engine', options);
  }

  const isKnowledge = raw === 'knowledge';
  const next = isKnowledge ? 'knowledge' : (ENGINE_TAB_ORDER.includes(raw) ? raw : 'orbital');
  const domain = isKnowledge ? 'knowledge' : 'engine';

  if (!isKnowledge) {
    tabsState.activeEngineTab = next;
  }

  finishStationPrewarm();
  if (domain === 'engine') {
    resumeEarthForEngine();
  } else {
    scheduleEarthPause();
  }
  applyDomainShellChrome(domain, next, options.updateHash !== false);

  document.querySelectorAll('#prism-dock [data-v4-tab]').forEach((btn) => {
    const active = domain === 'engine' && btn.getAttribute('data-v4-tab') === next;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
    btn.setAttribute('tabindex', active ? '0' : '-1');
  });

  if (domain === 'engine' && window.VetaV3Shell && typeof window.VetaV3Shell.syncPrismDockLens === 'function') {
    window.VetaV3Shell.syncPrismDockLens(next);
  }

  updateTopbarTruthPill();
  syncTopbarInspectorButton();
  if (domain === 'engine' && next === 'orbital') {
    if (!options.forceEngine || typeof setTimeout !== 'function') {
      renderTethers();
    } else {
      setTimeout(() => {
        if (tabsState.activeDomain === 'engine' && tabsState.activeTab === 'orbital') {
          renderTethers();
        }
      }, 280);
    }
  } else {
    const tetherSvg = document.getElementById('tether-svg');
    if (tetherSvg && tetherSvg.childNodes && tetherSvg.childNodes.length) {
      tetherSvg.replaceChildren();
    }
  }

  if (next === 'orbital' || next === 'pipelines') {
    const rafFn = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => fn();
    rafFn(() => {
      if (domain === 'engine' && window.VetaV3Shell && typeof window.VetaV3Shell.syncPrismDockLens === 'function') {
        window.VetaV3Shell.syncPrismDockLens(next);
      }
      if (next === 'pipelines' && window.__vetaPipelines && typeof window.__vetaPipelines.fitView === 'function') {
        window.__vetaPipelines.fitView();
      }
    });
  }

  if (next === 'system') {
    refreshSystemLabReadout();
  }
  if (isKnowledge) {
    const knBody = document.getElementById('knowledge-article-body');
    if (!knBody || !knBody.childNodes || knBody.childNodes.length === 0) {
      renderKnowledgeAll();
    }
  }
  if (window.__vetaAI && typeof window.__vetaAI.refreshContext === 'function') {
    window.__vetaAI.refreshContext();
  }

  window.dispatchEvent(new CustomEvent('veta:domain-change', { detail: { domain, activeTab: next } }));
  if (domain === 'engine' && !options.forceEngine) {
    window.dispatchEvent(new CustomEvent('veta:tab-change', { detail: { domain, activeTab: next } }));
  }
  return next;
}

function setupPrismDock() {
  const dock = document.getElementById('prism-dock');
  if (dock) {
    const buttons = Array.from(dock.querySelectorAll('[data-v4-tab]'));
    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        selectTab(btn.getAttribute('data-v4-tab'));
      });

      btn.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          nextIdx = (idx + 1) % buttons.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          nextIdx = (idx - 1 + buttons.length) % buttons.length;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = buttons.length - 1;
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectTab(btn.getAttribute('data-v4-tab'));
          return;
        }

        if (nextIdx !== null) {
          e.preventDefault();
          const targetBtn = buttons[nextIdx];
          targetBtn.focus();
          selectTab(targetBtn.getAttribute('data-v4-tab'));
        }
      });
    });
  }

  const topInspectorBtn = document.getElementById('btn-topbar-inspector');
  if (topInspectorBtn) {
    topInspectorBtn.addEventListener('click', toggleActiveInspector);
  }

  window.addEventListener('veta:inspector-toggle', () => {
    syncTopbarInspectorButton();
    renderTethers();
  });

  window.__vetaTabsPrismBound = true;
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
      e.preventDefault();
      if (window.__vetaAI && typeof window.__vetaAI.toggle === 'function') {
        window.__vetaAI.toggle();
      }
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const dialog = document.getElementById('command-palette');
      if (dialog && dialog.open) {
        closeCommandPalette();
      } else {
        openCommandPalette();
      }
      return;
    }

    const dialog = document.getElementById('command-palette');
    if (dialog && dialog.open) return;

    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
    if (isTyping) return;

    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
      if (window.__vetaBatch && typeof window.__vetaBatch.undo === 'function') {
        e.preventDefault();
        window.__vetaBatch.undo();
      }
      return;
    }

    if (e.key === 'Escape') {
      if (window.__vetaAI && typeof window.__vetaAI.isOpen === 'function' && window.__vetaAI.isOpen()) {
        e.preventDefault();
        window.__vetaAI.close();
        return;
      }
      if (window.__vetaBatch && typeof window.__vetaBatch.getSelectedCount === 'function' && window.__vetaBatch.getSelectedCount() > 0) {
        e.preventDefault();
        window.__vetaBatch.clearSelection();
      }
      return;
    }

    if (!e.metaKey && !e.ctrlKey && !e.altKey) {
      const num = Number(e.key);
      if (num >= 1 && num <= ENGINE_TAB_ORDER.length) {
        e.preventDefault();
        selectTab(ENGINE_TAB_ORDER[num - 1]);
      } else if (num === 6) {
        e.preventDefault();
        selectTab('system');
      }
    }
  });
}

/* ==========================================================================
   COMMAND PALETTE (<dialog id="command-palette">)
   ========================================================================== */

function syncCommandScopeBanner() {
  const banner = document.getElementById('cmd-scope-banner');
  if (!banner) return;
  const batch = window.__vetaBatch;
  const count = batch && typeof batch.getSelectedCount === 'function' ? batch.getSelectedCount() : 0;
  if (count <= 0) {
    banner.hidden = true;
    banner.replaceChildren();
    return;
  }
  const items = typeof batch.getSelectedItems === 'function' ? batch.getSelectedItems() : [];
  const domains = [...new Set(items.map((it) => it.domain).filter(Boolean))];
  const scopeLabel = domains.length ? ` (${domains.join(', ')})` : '';
  banner.replaceChildren();
  const left = document.createElement('span');
  left.textContent = `Batch scope: ${count} selected item${count === 1 ? '' : 's'}${scopeLabel}`;
  const right = document.createElement('span');
  right.className = 'v4-cmd-preview';
  right.textContent = 'Batch-compatible commands prioritized · Esc clears';
  banner.append(left, right);
  banner.hidden = false;
}

function buildCommandItems(query) {
  const q = String(query || '').trim().toLowerCase();
  const items = [];
  const batch = window.__vetaBatch;
  const selCount = batch && typeof batch.getSelectedCount === 'function' ? batch.getSelectedCount() : 0;

  if (selCount > 0 && batch) {
    items.push(
      {
        id: 'batch:complete',
        title: `Batch: Complete ${selCount} Selected`,
        subtitle: `Dry-run: Mark ${selCount} selected item${selCount === 1 ? '' : 's'} done (Undoable ⌘Z)`,
        badge: 'Batch',
        action: () => batch.executeBulk('complete')
      },
      {
        id: 'batch:promote-life',
        title: `Batch: Promote ${selCount} Selected → Life Spine`,
        subtitle: `Dry-run: Copy ${selCount} selected item${selCount === 1 ? '' : 's'} into Today's Priority Spine (Undoable ⌘Z)`,
        badge: 'Batch',
        action: () => batch.executeBulk('promote-life')
      },
      {
        id: 'batch:priority-high',
        title: `Batch: Tag ${selCount} Selected High Priority`,
        subtitle: `Dry-run: Elevate ${selCount} selected item${selCount === 1 ? '' : 's'} to top priority (Undoable ⌘Z)`,
        badge: 'Batch',
        action: () => batch.executeBulk('priority-high')
      },
      {
        id: 'batch:clear',
        title: `Batch: Clear Selection (${selCount})`,
        subtitle: 'Reset multi-select scope back to global commands',
        badge: 'Esc',
        action: () => batch.clearSelection()
      }
    );
  }

  if (batch && typeof batch.getMacros === 'function') {
    batch.getMacros().forEach((m) => {
      const rawPreview = typeof batch.dryRunMacro === 'function' ? batch.dryRunMacro(m.id) : null;
      const preview = typeof rawPreview === 'string'
        ? rawPreview
        : (rawPreview && (rawPreview.summary || (Array.isArray(rawPreview.steps) ? rawPreview.steps.join(' · ') : '') || rawPreview.description)) || m.subtitle || m.description || '';
      items.push({
        id: `macro:${m.id}`,
        title: m.title,
        subtitle: preview,
        badge: m.command || 'Macro',
        action: () => batch.runMacro(m.id)
      });
    });
  }

  VETA_DOMAIN_ORDER.forEach((domId) => {
    const meta = TAB_META[domId];
    items.push({
      id: `domain:${domId}`,
      title: domId === 'knowledge' ? 'Knowledge · Savant' : meta.label,
      subtitle: domId === 'engine' ? 'Engine Control Plane (Map · Pipelines · Fleet · Overview · System)' : `Life OS Domain · ${meta.provenance}`,
      badge: 'Domain',
      action: () => selectVetaDomain(domId)
    });
  });

  ENGINE_TAB_ORDER.forEach((tabId, idx) => {
    const meta = TAB_META[tabId];
    items.push({
      id: `tab:${tabId}`,
      title: `Engine · ${meta.label}`,
      subtitle: `Engine Sector · Shortcut ${idx + 1}`,
      badge: `Engine ${idx + 1}`,
      action: () => selectTab(tabId)
    });
  });

  getHarnessesSafe().forEach((h) => {
    items.push({
      id: `harness:${h.id}`,
      title: window.VetaOrbs.canonicalHarnessName(h.name),
      subtitle: `Harness · ${h.locationChip} · ${h.shortRole}`,
      badge: h.mapped ? 'Orbital' : 'Fleet',
      action: () => {
        if (window.VetaV3Shell && typeof window.VetaV3Shell.selectHarness === 'function') {
          window.VetaV3Shell.selectHarness(h.id);
        }
        tabsState.selectedFleetHarnessId = h.id;
        renderFleetAll();
        selectTab('orbital');
      }
    });
  });

  const workspaces = tabsState.pipelineSnapshot.workspaces || [];
  workspaces.slice(0, 20).forEach((ws) => {
    items.push({
      id: `ws:${ws.workspace_id}`,
      title: ws.name || ws.workspace_id,
      subtitle: `Local workflow · ${ws.taskCount || 0} tasks · ${ws.edgeCount || 0} edges`,
      badge: 'Pipelines',
      action: () => {
        selectTab('pipelines');
        if (window.__vetaPipelines) {
          if (typeof window.__vetaPipelines.setMode === 'function') window.__vetaPipelines.setMode('demo');
          if (typeof window.__vetaPipelines.selectWorkspace === 'function') window.__vetaPipelines.selectWorkspace(ws.workspace_id);
        }
      }
    });
  });

  KNOWLEDGE_DOCS.forEach((doc) => {
    items.push({
      id: `doc:${doc.id}`,
      title: doc.title,
      subtitle: `Knowledge (${doc.typeLabel}) · ${doc.scope}`,
      badge: 'Knowledge',
      action: () => {
        tabsState.knowledgeType = 'all';
        tabsState.knowledgeTag = null;
        tabsState.knowledgeQuery = '';
        const kSearch = document.getElementById('knowledge-search-input');
        if (kSearch) kSearch.value = '';
        tabsState.knowledgeDocId = doc.id;
        renderKnowledgeAll();
        selectTab('knowledge');
      }
    });
  });

  items.push(
    {
      id: 'optics:glass',
      title: 'Cycle Glass Clarity (Crystal / Frosted / Solid)',
      subtitle: 'Adjust Holographic Liquid Glass material opacity & blur',
      badge: 'Optics',
      action: () => {
        if (window.VetaV3Shell && typeof window.VetaV3Shell.cycleGlassMode === 'function') {
          window.VetaV3Shell.cycleGlassMode();
        }
      }
    },
    {
      id: 'optics:fringe',
      title: 'Cycle Chromatic Fringe (Vivid / Subtle / Off)',
      subtitle: 'Adjust cyan/magenta holographic lens refraction intensity',
      badge: 'Optics',
      action: () => {
        if (window.VetaV3Shell && typeof window.VetaV3Shell.cycleFringeMode === 'function') {
          window.VetaV3Shell.cycleFringeMode();
        }
      }
    },
    {
      id: 'optics:tilt',
      title: 'Toggle Wing Tilt (3D ±2.5° / Flat)',
      subtitle: 'Switch angled spatial glass wings between 3D cant and flat',
      badge: 'Optics',
      action: () => {
        if (window.VetaV3Shell && typeof window.VetaV3Shell.cycleTiltMode === 'function') {
          window.VetaV3Shell.cycleTiltMode();
        }
      }
    },
    {
      id: 'optics:sky',
      title: 'Cycle Backdrop Sky (Studio / Hubble / Aurora / Void)',
      subtitle: 'Switch backdrop between Calm Studio, Hubble AM 0644-741, Aurora, and Void',
      badge: 'Optics',
      action: () => {
        if (window.VetaV3Shell && typeof window.VetaV3Shell.cycleSkyMode === 'function') {
          window.VetaV3Shell.cycleSkyMode();
        }
      }
    },
    {
      id: 'optics:theme',
      title: 'Toggle Dark / Light Theme',
      subtitle: 'Switch between Dark Obsidian and Daylight Frosted tokens',
      badge: 'Theme',
      action: () => {
        const cur = document.documentElement.getAttribute('data-theme');
        if (window.VetaV3Shell && typeof window.VetaV3Shell.setTheme === 'function') {
          window.VetaV3Shell.setTheme(cur === 'light' ? 'dark' : 'light');
        }
      }
    },
    {
      id: 'optics:backdrop',
      title: 'Toggle 3D Earth Behind Tabs',
      subtitle: 'Show or hide the persistent 3D Earth backdrop across non-orbital tabs',
      badge: 'Optics',
      action: () => {
        const cur = document.documentElement.getAttribute('data-earth-backdrop') !== 'off';
        if (window.VetaV3Shell && typeof window.VetaV3Shell.setEarthBackdrop === 'function') {
          window.VetaV3Shell.setEarthBackdrop(!cur);
        }
      }
    },
    {
      id: 'a11y:motion',
      title: 'Toggle Reduced Motion',
      subtitle: 'Freeze 3D Earth rotation, pulse tethers, and conduit flow',
      badge: 'System',
      action: () => {
        const cur = document.documentElement.getAttribute('data-motion') === 'reduced';
        if (window.VetaV3Shell) window.VetaV3Shell.setReducedMotion(!cur);
      }
    },
    {
      id: 'a11y:contrast',
      title: 'Toggle High Contrast',
      subtitle: 'Opaque high-contrast surfaces & focus rings',
      badge: 'System',
      action: () => {
        const cur = document.documentElement.getAttribute('data-contrast') === 'more';
        if (window.VetaV3Shell) window.VetaV3Shell.setHighContrast(!cur);
      }
    },
    {
      id: 'a11y:transparency',
      title: 'Toggle Reduce Transparency',
      subtitle: 'Disable Liquid Glass blur and optical refraction',
      badge: 'System',
      action: () => {
        const cur = document.documentElement.getAttribute('data-transparency') === 'reduced';
        if (window.VetaV3Shell) window.VetaV3Shell.setReduceTransparency(!cur);
      }
    }
  );

  if (!q) return items.slice(0, 14);
  return items
    .filter((item) => (
      String(item.title || '').toLowerCase().includes(q)
      || String(item.subtitle || '').toLowerCase().includes(q)
      || String(item.badge || '').toLowerCase().includes(q)
    ))
    .slice(0, 18);
}

function renderCommandResults() {
  const listEl = document.getElementById('command-palette-results');
  const emptyEl = document.getElementById('command-palette-empty');
  const inputEl = document.getElementById('command-palette-input');
  if (!listEl) return;

  syncCommandScopeBanner();
  const items = buildCommandItems(inputEl ? inputEl.value : '');
  tabsState.cmdItems = items;
  if (tabsState.cmdHighlightedIdx >= items.length) {
    tabsState.cmdHighlightedIdx = 0;
  }

  listEl.replaceChildren();
  if (items.length === 0) {
    if (emptyEl) emptyEl.hidden = false;
    return;
  }
  if (emptyEl) emptyEl.hidden = true;

  items.forEach((item, idx) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'presentation');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'v4-cmd-item-btn';
    if (idx === tabsState.cmdHighlightedIdx) btn.classList.add('is-highlighted');
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(idx === tabsState.cmdHighlightedIdx));

    const main = document.createElement('span');
    main.className = 'v4-cmd-item-main';
    const title = document.createElement('span');
    title.className = 'v4-cmd-item-title';
    title.textContent = item.title;
    const sub = document.createElement('span');
    sub.className = 'v4-cmd-item-sub';
    sub.textContent = item.subtitle;
    main.append(title, sub);

    const badge = document.createElement('span');
    badge.className = 'v4-kbd';
    badge.textContent = item.badge;

    btn.append(main, badge);
    btn.addEventListener('click', () => {
      closeCommandPalette();
      item.action();
    });
    li.appendChild(btn);
    listEl.appendChild(li);
  });
}

function openCommandPalette() {
  const dialog = document.getElementById('command-palette');
  const input = document.getElementById('command-palette-input');
  if (!dialog) return;

  tabsState.cmdHighlightedIdx = 0;
  if (input) input.value = '';
  renderCommandResults();

  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
  if (input) input.focus();
}

function closeCommandPalette() {
  const dialog = document.getElementById('command-palette');
  if (!dialog) return;
  if (typeof dialog.close === 'function') {
    if (dialog.open) dialog.close();
  } else {
    dialog.removeAttribute('open');
  }
}

function setupCommandPalette() {
  const trigger = document.getElementById('command-palette-trigger');
  const railTrigger = document.getElementById('rail-btn-command');
  const closeBtn = document.getElementById('command-palette-close');
  const dialog = document.getElementById('command-palette');
  const input = document.getElementById('command-palette-input');

  if (trigger) trigger.addEventListener('click', openCommandPalette);
  if (railTrigger) railTrigger.addEventListener('click', openCommandPalette);
  if (closeBtn) closeBtn.addEventListener('click', closeCommandPalette);

  if (dialog) {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeCommandPalette();
    });
  }

  if (input) {
    input.addEventListener('input', () => {
      tabsState.cmdHighlightedIdx = 0;
      renderCommandResults();
    });

    input.addEventListener('keydown', (e) => {
      const len = tabsState.cmdItems.length;
      if (e.key === 'ArrowDown' && len > 0) {
        e.preventDefault();
        tabsState.cmdHighlightedIdx = (tabsState.cmdHighlightedIdx + 1) % len;
        renderCommandResults();
      } else if (e.key === 'ArrowUp' && len > 0) {
        e.preventDefault();
        tabsState.cmdHighlightedIdx = (tabsState.cmdHighlightedIdx - 1 + len) % len;
        renderCommandResults();
      } else if (e.key === 'Enter' && len > 0) {
        e.preventDefault();
        const chosen = tabsState.cmdItems[tabsState.cmdHighlightedIdx];
        if (chosen) {
          closeCommandPalette();
          chosen.action();
        }
      }
    });
  }
}

/* ==========================================================================
   TAB 3: FLEET — 3-PANE ROSTER, DENSE TABLE, 5-STATE ORB PREVIEW & INSPECTOR
   ========================================================================== */

function getGateMeta(gateState) {
  if (window.VetaV3Shell && typeof window.VetaV3Shell.getGateBadgeMeta === 'function') {
    return window.VetaV3Shell.getGateBadgeMeta(gateState);
  }
  const g = String(gateState || 'UNVERIFIED').toUpperCase();
  if (g === 'VERIFIED') return { cls: 'is-green', glyph: '✓', label: 'VERIFIED' };
  if (g === 'AWAITING APPROVAL') return { cls: 'is-amber', glyph: '◆', label: 'AWAITING APPROVAL' };
  if (g === 'BLOCKED') return { cls: 'is-red', glyph: '▲', label: 'BLOCKED' };
  return { cls: 'is-neutral', glyph: '○', label: 'UNVERIFIED' };
}

function getFilteredFleetHarnesses() {
  return getHarnessesSafe().filter((h) => {
    if (tabsState.fleetFilter === 'mapped') return h.mapped;
    if (tabsState.fleetFilter === 'local') return !h.mapped;
    if (tabsState.fleetFilter === 'brand') return Boolean(h.brandSvg);
    return true;
  });
}

function selectFleetHarness(harnessId) {
  const harnesses = getHarnessesSafe();
  const match = harnesses.find((h) => h.id === harnessId || h.earthAnchorId === harnessId);
  tabsState.selectedFleetHarnessId = match ? match.id : harnessId;
  if (window.VetaV3Shell && typeof window.VetaV3Shell.selectHarness === 'function') {
    window.VetaV3Shell.selectHarness(tabsState.selectedFleetHarnessId);
  }
  renderFleetAll();
}

function renderFleetRoster(harnesses) {
  const roster = document.getElementById('fleet-roster');
  if (!roster) return;
  const titleEl = roster.querySelector('.panel-title');
  if (titleEl) titleEl.textContent = `Roster · ${harnesses.length}`;

  const list = roster.querySelector('.fleet-roster-list');
  if (!list) return;
  list.replaceChildren();

  harnesses.forEach((h) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'harness-row-btn';
    btn.setAttribute('role', 'option');
    btn.setAttribute('data-fleet-harness', h.id);
    btn.setAttribute('data-harness', h.id);
    if (h.roleClass) btn.setAttribute('data-role', h.roleClass);
    btn.setAttribute('aria-selected', String(h.id === tabsState.selectedFleetHarnessId));

    const spec = window.VetaOrbs.harnesses.find((item) => item.id === h.id);
    const orb = window.VetaOrbs.createOrb(spec, h.holoStatus, 32);
    const content = document.createElement('span');
    content.className = 'harness-row-content';
    const top = document.createElement('span');
    top.className = 'harness-row-top';
    const name = document.createElement('span');
    name.className = 'harness-row-name';
    name.textContent = window.VetaOrbs.canonicalHarnessName(h.name);
    const status = document.createElement('span');
    status.className = `status-glyph is-${h.holoStatus || h.statusKey}`;
    status.textContent = `● ${h.sampleLatency}`;
    status.setAttribute('aria-label', `${h.holoLabel || h.statusLabel}, ${h.sampleLatency}`);
    top.append(name, status);
    const role = document.createElement('span');
    role.className = 'harness-row-role';
    role.textContent = `${h.shortRole || h.role} · ${h.locationChip}`;
    content.append(top, role);
    btn.append(orb, content);
    btn.addEventListener('click', () => selectFleetHarness(h.id));
    li.appendChild(btn);
    list.appendChild(li);
  });
}

let fleetSort = { key: null, direction: 1 };
function renderFleetTable(harnesses) {
  const wrap = document.getElementById('fleet-table-wrap');
  if (!wrap) return;
  const tbody = wrap.querySelector('tbody');
  if (!tbody) return;
  tbody.replaceChildren();

  const sorted = harnesses.slice();
  if (fleetSort.key) sorted.sort((a, b) => {
    const left = String(a[fleetSort.key] || ''), right = String(b[fleetSort.key] || '');
    if (fleetSort.key === 'sampleContextPct' || fleetSort.key === 'sampleLatency') return ((parseFloat(left) || 0) - (parseFloat(right) || 0)) * fleetSort.direction;
    return left.localeCompare(right) * fleetSort.direction;
  });
  sorted.forEach((h) => {
    const tr = document.createElement('tr');
    tr.className = 'dense-row fleet-row';
    if (h.id === tabsState.selectedFleetHarnessId) tr.classList.add('is-selected');
    tr.setAttribute('data-fleet-harness', h.id);
    tr.setAttribute('data-harness', h.id);
    if (h.roleClass) tr.setAttribute('data-role', h.roleClass);
    tr.setAttribute('tabindex', '0');

    const tdName = document.createElement('td');
    const orbSpec = window.VetaOrbs && window.VetaOrbs.harnesses.find((orb) => orb.id === h.id);
    if (orbSpec) tdName.appendChild(window.VetaOrbs.createOrb(orbSpec, h.holoStatus, 20));
    const nameText = document.createElement('span');
    nameText.textContent = window.VetaOrbs.canonicalHarnessName(h.name);
    tdName.appendChild(nameText);

    const tdRole = document.createElement('td');
    tdRole.textContent = h.shortRole;

    const tdStatus = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `status-pill is-${h.holoStatus || h.statusKey || 'idle'}`;
    pill.textContent = `${h.holoGlyph || h.statusGlyph || '○'} ${h.holoLabel || h.statusLabel || 'Idle'}`;
    tdStatus.appendChild(pill);

    const tdGate = document.createElement('td');
    const g = getGateMeta(h.gateState);
    const gatePill = document.createElement('span');
    gatePill.className = `status-pill ${g.cls}`;
    gatePill.textContent = `${g.glyph} ${g.label}`;
    tdGate.appendChild(gatePill);

    const tdTask = document.createElement('td');
    tdTask.textContent = h.sampleTask || '—';

    const tdCtx = document.createElement('td');
    tdCtx.className = 'num-col fleet-ctx-cell';
    const ctxWrap = document.createElement('span');
    ctxWrap.className = 'fleet-ctx-meter-wrap';
    const ctxVal = document.createElement('span');
    ctxVal.className = 'dense-mono';
    ctxVal.textContent = h.sampleContextPct || '0%';
    ctxWrap.append(
      makeNotchMeter(h.sampleContextPct, h.holoStatus, h.roleClass, h.id),
      ctxVal
    );
    tdCtx.appendChild(ctxWrap);

    const tdLatency = document.createElement('td');
    tdLatency.className = 'num-col dense-mono';
    tdLatency.textContent = h.sampleLatency || '—';
    tr.append(tdName, tdRole, tdStatus, tdGate, tdTask, tdCtx, tdLatency);
    tr.addEventListener('click', () => selectFleetHarness(h.id));
    tr.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectFleetHarness(h.id);
      }
    });
    tbody.appendChild(tr);
  });
}

function renderFleetGrid(harnesses) {
  const grid = document.getElementById('fleet-grid');
  if (!grid) return;

  grid.replaceChildren();
  harnesses.forEach((h) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'v4-fleet-card hv-lock-brackets';
    card.setAttribute('role', 'option');
    card.setAttribute('data-fleet-harness', h.id);
    card.setAttribute('data-harness', h.id);
    if (h.roleClass) card.setAttribute('data-role', h.roleClass);
    card.setAttribute('aria-selected', String(h.id === tabsState.selectedFleetHarnessId));

    const head = document.createElement('div');
    head.className = 'v4-fleet-card-head';
    const spec = window.VetaOrbs.harnesses.find((item) => item.id === h.id);
    const ring = document.createElement('span');
    ring.className = 'v4-fleet-orb-ring';
    ring.setAttribute('data-sim-state', tabsState.fleetSimState);
    if (spec) ring.appendChild(window.VetaOrbs.createOrb(spec, h.holoStatus, 32));
    head.appendChild(ring);
    const name = document.createElement('span');
    name.className = 'v4-fleet-card-name'; name.textContent = window.VetaOrbs.canonicalHarnessName(h.name);
    const status = document.createElement('span');
    status.className = `status-pill is-${h.holoStatus || h.statusKey || 'idle'}`;
    status.textContent = `${h.holoGlyph || h.statusGlyph || '○'} ${h.holoLabel || h.statusLabel || 'Idle'}`;
    head.append(name, status);
    const task = document.createElement('div');
    task.className = 'fleet-card-task'; task.textContent = h.sampleTask || '—'; task.title = task.textContent;
    const footer = document.createElement('div'); footer.className = 'fleet-card-footer';
    const context = document.createElement('span'); context.className = 'fleet-card-context';
    const pct = document.createElement('span'); pct.className = 'dense-mono'; pct.textContent = h.sampleContextPct || '0%';
    context.append(makeNotchMeter(h.sampleContextPct, h.holoStatus, h.roleClass, h.id), pct);
    const latency = document.createElement('span'); latency.className = 'fleet-card-latency dense-mono'; latency.textContent = h.sampleLatency || '—';
    footer.append(context, latency); card.append(head, task, footer);
    card.addEventListener('click', () => selectFleetHarness(h.id));
    grid.appendChild(card);
  });
}

function renderFleetInspector() {
  if (window.VetaV3Shell && window.VetaV3Shell.renderInspector) {
    window.VetaV3Shell.renderInspector(document.getElementById('fleet-inspector'), tabsState.selectedFleetHarnessId);
  }
}

function renderFleetPostureStrip(harnesses) {
  const setVal = (id, count) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(count);
  };
  const working = harnesses.filter((h) => h.holoStatus === 'working').length;
  const verified = harnesses.filter((h) => String(h.gateState || '').toUpperCase() === 'VERIFIED').length;
  const awaiting = harnesses.filter((h) => String(h.gateState || '').toUpperCase() === 'AWAITING APPROVAL').length;
  const blocked = harnesses.filter((h) => String(h.gateState || '').toUpperCase() === 'BLOCKED').length;
  setVal('fleet-posture-working', working);
  setVal('fleet-posture-verified', verified);
  setVal('fleet-posture-awaiting', awaiting);
  setVal('fleet-posture-blocked', blocked);
}

function renderFleetAll() {
  const harnesses = getFilteredFleetHarnesses();
  if (harnesses.length > 0 && !harnesses.some((h) => h.id === tabsState.selectedFleetHarnessId)) {
    tabsState.selectedFleetHarnessId = harnesses[0].id;
  }
  renderFleetPostureStrip(getHarnessesSafe());
  renderFleetRoster(harnesses);
  renderFleetTable(harnesses);
  renderFleetGrid(harnesses);
  renderFleetInspector();
  const line = document.getElementById('fleet-latency-chart');
  const bars = document.getElementById('fleet-gates-chart');
  if (line && bars && window.VetaCharts) window.VetaCharts.mountFleetHistory(line, bars, Math.max(0, getHarnessesSafe().findIndex((h) => h.id === tabsState.selectedFleetHarnessId)), getHarnessesSafe());
}

function setFleetView(view) {
  tabsState.fleetView = view === 'cards' ? 'cards' : 'table';
  const layout = document.querySelector('#panel-fleet .v4-fleet-layout');
  if (layout) layout.setAttribute('data-fleet-view', tabsState.fleetView);

  const tableWrap = document.getElementById('fleet-table-wrap');
  const cardsGrid = document.getElementById('fleet-grid');
  const isCards = tabsState.fleetView === 'cards';
  if (tableWrap) tableWrap.hidden = isCards;
  const history = document.getElementById('fleet-history');
  if (history) history.hidden = isCards;
  if (cardsGrid) cardsGrid.hidden = !isCards;

  document.querySelectorAll('[data-fleet-view]').forEach((btn) => {
    if (btn.tagName !== 'BUTTON') return;
    const active = btn.getAttribute('data-fleet-view') === tabsState.fleetView;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function setupFleetTab() {
  document.querySelectorAll('[data-fleet-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.getAttribute('data-fleet-sort');
      fleetSort.direction = fleetSort.key === key ? -fleetSort.direction : 1;
      fleetSort.key = key;
      document.querySelectorAll('[data-fleet-sort]').forEach((other) => other.parentElement.removeAttribute('aria-sort'));
      button.parentElement.setAttribute('aria-sort', fleetSort.direction === 1 ? 'ascending' : 'descending');
      renderFleetTable(getFilteredFleetHarnesses());
    });
  });
  document.querySelectorAll('button[data-fleet-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setFleetView(btn.getAttribute('data-fleet-view') || 'table');
    });
  });
  setFleetView(new URLSearchParams(window.location.search).get('fleetView') || tabsState.fleetView);

  document.querySelectorAll('[data-fleet-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      tabsState.fleetFilter = btn.getAttribute('data-fleet-filter') || 'all';
      document.querySelectorAll('[data-fleet-filter]').forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      renderFleetAll();
    });
  });

  document.querySelectorAll('[data-fleet-sim-state]').forEach((btn) => {
    btn.addEventListener('click', () => {
      tabsState.fleetSimState = btn.getAttribute('data-fleet-sim-state') || 'idle';
      document.querySelectorAll('[data-fleet-sim-state]').forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      updateTopbarTruthPill();
      renderFleetAll();
    });
  });

  const inspToggle = document.getElementById('btn-toggle-fleet-inspector');
  const inspPanel = document.getElementById('fleet-inspector');
  if (inspToggle && inspPanel) {
    inspToggle.addEventListener('click', () => {
      const collapsed = inspPanel.getAttribute('data-collapsed') === 'true';
      const next = !collapsed;
      inspPanel.setAttribute('data-collapsed', String(next));
      inspToggle.setAttribute('aria-expanded', String(!next));
      inspToggle.textContent = next ? 'Show' : 'Hide';
      inspToggle.setAttribute('title', next ? 'Expand inspector' : 'Collapse inspector');
      syncTopbarInspectorButton();
    });
  }

  const toOrbitalBtn = document.getElementById('btn-fleet-to-orbital');
  if (toOrbitalBtn) {
    toOrbitalBtn.addEventListener('click', () => {
      const id = tabsState.selectedFleetHarnessId;
      selectTab('orbital');
      if (window.__vetaEngine && typeof window.__vetaEngine.selectHarness === 'function') {
        window.__vetaEngine.selectHarness(id);
      } else if (window.VetaV3Shell && typeof window.VetaV3Shell.selectHarness === 'function') {
        window.VetaV3Shell.selectHarness(id);
      }
    });
  }

  const fleetActions = [
    ['btn-fleet-approve', 'approve'],
    ['btn-fleet-reject', 'reject'],
    ['btn-fleet-pause', 'pause'],
    ['btn-fleet-dispatch', 'dispatch']
  ];
  fleetActions.forEach(([btnId, action]) => {
    const btn = document.getElementById(btnId);
    if (btn) {
      btn.addEventListener('click', () => {
        if (window.VetaV3Shell && typeof window.VetaV3Shell.applyHarnessAction === 'function') {
          window.VetaV3Shell.applyHarnessAction(tabsState.selectedFleetHarnessId, action);
        }
      });
    }
  });

  window.addEventListener('veta:harness-select', (e) => {
    const id = e.detail?.canonicalHarness?.id || e.detail?.harnessId || e.detail?.harness?.id;
    const harnesses = getHarnessesSafe();
    const match = harnesses.find((h) => h.id === id || h.earthAnchorId === id);
    const canonicalId = match ? match.id : id;
    if (canonicalId && canonicalId !== tabsState.selectedFleetHarnessId) {
      tabsState.selectedFleetHarnessId = canonicalId;
      renderFleetAll();
    }
  });

  window.addEventListener('veta:harness-update', () => {
    renderFleetAll();
    renderOverviewFromSnapshot();
  });

  renderFleetAll();
}

/* ==========================================================================
   TAB 4: OVERVIEW — 5-PANEL SORTABLE COMMAND BENTO
   ========================================================================== */

function makeTopologySummary(ws) {
  const svg = document.createElementNS(SVG_NS_TABS, 'svg');
  svg.setAttribute('viewBox', '0 0 240 64');
  svg.setAttribute('class', 'v4-mini-topology');
  svg.setAttribute('aria-hidden', 'true');
  const tasks = (tabsState.pipelineSnapshot.tasks || []).filter((task) => task.workspace_id === ws.workspace_id);
  const add = (tag, attrs) => {
    const el = document.createElementNS(SVG_NS_TABS, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    svg.appendChild(el);
  };
  const shown = tasks.slice(0, 9);
  const points = new Map(shown.map((task, i) => [String(task.task_id), { x: 32 + (i % 3) * 88, y: 12 + Math.floor(i / 3) * 20 }]));
  shown.forEach((task) => (Array.isArray(task.depends_on) ? task.depends_on : []).forEach((dependency) => {
    const from = points.get(String(dependency)), to = points.get(String(task.task_id));
    if (!from || !to) return;
    const middle = (from.x + to.x) / 2;
    add('path', { d: `M ${from.x} ${from.y} H ${middle} V ${to.y} H ${to.x}`, class: 'v4-mini-edge' });
  }));
  points.forEach((point) => add('circle', { cx: point.x, cy: point.y, r: 3, class: 'v4-mini-node' }));
  if (!tasks.length) {
    add('rect', { x: 58, y: 18, width: 124, height: 28, rx: 4, fill: 'none', stroke: 'currentColor', 'stroke-dasharray': '4 4' });
    const text = document.createElementNS(SVG_NS_TABS, 'text');
    text.setAttribute('x', '120'); text.setAttribute('y', '36'); text.setAttribute('text-anchor', 'middle');
    text.setAttribute('fill', 'currentColor'); text.setAttribute('font-size', '12'); text.textContent = 'No tasks yet'; svg.appendChild(text);
  }
  return svg;
}

function jumpToPipelineWorkspace(workspaceId, taskId = null) {
  selectTab('pipelines');
  if (window.__vetaPipelines) {
    if (typeof window.__vetaPipelines.setMode === 'function') window.__vetaPipelines.setMode('demo');
    if (typeof window.__vetaPipelines.selectWorkspace === 'function') window.__vetaPipelines.selectWorkspace(workspaceId);
    if (taskId && typeof window.__vetaPipelines.selectTask === 'function') window.__vetaPipelines.selectTask(taskId);
  }
}

function getSortedWorkspaces(workspaces) {
  const list = [...workspaces];
  const key = tabsState.overviewSortKey;
  const dir = tabsState.overviewSortDir === 'asc' ? 1 : -1;
  list.sort((a, b) => {
    if (key === 'name') return dir * String(a.name || '').localeCompare(String(b.name || ''));
    if (key === 'status') return dir * (Number(b.isOpen) - Number(a.isOpen));
    if (key === 'tasks') return dir * ((a.taskCount || 0) - (b.taskCount || 0));
    return dir * ((a.edgeCount || 0) - (b.edgeCount || 0));
  });
  return list;
}

function renderOverviewFromSnapshot() {
  const snap = tabsState.pipelineSnapshot;
  const workspaces = (snap.workspaces && snap.workspaces.length) ? snap.workspaces : FALLBACK_WORKSPACES;
  const summary = snap.summary || {
    workspaces_total: workspaces.length,
    workspaces_open: workspaces.filter((w) => w.isOpen).length,
    tasks_total: workspaces.reduce((acc, w) => acc + (w.taskCount || 0), 0),
    dependency_edges: workspaces.reduce((acc, w) => acc + (w.edgeCount || 0), 0)
  };

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setText('kpi-val-workspaces', String(summary.workspaces_total));
  setText('kpi-sub-workspaces', `${summary.workspaces_open} open`);
  setText('kpi-val-tasks', String(summary.tasks_total));
  setText('kpi-sub-tasks', 'Tracked tasks');
  setText('kpi-val-edges', String(summary.dependency_edges));
  setText('kpi-sub-edges', 'DAG links');
  setText('kpi-val-harnesses', String(getHarnessesSafe().length || 7));

  // Panel A: Sortable Workstreams Table + Topology Strip
  const workstreamsSection = document.getElementById('overview-workstreams');
  if (workstreamsSection) {
    const tbody = workstreamsSection.querySelector('tbody');
    if (tbody) {
      tbody.replaceChildren();
      getSortedWorkspaces(workspaces).forEach((ws) => {
        const tr = document.createElement('tr');
        tr.className = 'dense-row overview-row';
        tr.setAttribute('data-overview-ws', ws.workspace_id);
        tr.setAttribute('tabindex', '0');

        const tdName = document.createElement('td');
        tdName.textContent = ws.name || ws.workspace_id;

        const tdStatus = document.createElement('td');
        const pill = document.createElement('span');
        if (ws.edgeCount > 0 && ws.isOpen) {
          pill.className = 'status-pill is-blue';
          pill.textContent = '● Active';
        } else if (ws.isOpen && ws.taskCount === 0) {
          pill.className = 'status-pill is-amber';
          pill.textContent = '▲ Empty';
        } else if (ws.isOpen) {
          pill.className = 'status-pill is-green';
          pill.textContent = '✓ Healthy';
        } else {
          pill.className = 'status-pill is-neutral';
          pill.textContent = '○ Closed';
        }
        tdStatus.appendChild(pill);

        const tdTasks = document.createElement('td');
        tdTasks.className = 'num-col';
        tdTasks.textContent = String(ws.taskCount || 0);

        const tdEdges = document.createElement('td');
        tdEdges.className = 'num-col';
        tdEdges.textContent = String(ws.edgeCount || 0);

        tr.append(tdName, tdStatus, tdTasks, tdEdges);
        tr.addEventListener('click', () => jumpToPipelineWorkspace(ws.workspace_id));
        tr.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            jumpToPipelineWorkspace(ws.workspace_id);
          }
        });
        tbody.appendChild(tr);
      });
    }

    const strip = document.getElementById('overview-topology-strip');
    if (strip) {
      strip.replaceChildren();
      workspaces.slice(0, 3).forEach((ws) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'v4-topology-node-btn';

        const title = document.createElement('span');
        title.className = 'v4-topology-node-title';
        title.textContent = ws.name || ws.workspace_id;

        const meta = document.createElement('span');
        meta.className = 'v4-topology-node-meta';
        meta.textContent = `${ws.taskCount || 0} tasks · ${ws.edgeCount || 0} edges`;

        btn.append(title, meta);
        if (!ws.taskCount) {
          const empty = document.createElement('span');
          empty.className = 'v4-topology-empty';
          empty.textContent = 'No tasks yet';
          btn.appendChild(empty);
        } else {
          btn.appendChild(makeTopologySummary(ws));
        }
        btn.addEventListener('click', () => jumpToPipelineWorkspace(ws.workspace_id));
        strip.appendChild(btn);
      });
    }
  }

  // Panel B: Attention / Blocked Queue
  const queueList = document.querySelector('#overview-status-queue .bento-queue-list');
  if (queueList) {
    // Queue pills derive from each harness's gate state (the same record Fleet and Pipelines read).
    const harnessGate = (name) => {
      const h = (window.VetaV3Shell?.getHarnesses() || []).find((x) => x.name === name);
      const meta = getGateMeta(h ? h.gateState : 'UNVERIFIED');
      const short = meta.label === 'AWAITING APPROVAL' ? 'AWAITING' : meta.label;
      return { pillClass: meta.cls, pillText: meta.glyph + ' ' + short };
    };
    const queueItems = [
      { harness: 'Codex', title: 'phase: Independent Verify', reason: 'Codex · share', wsId: 'demo-ws-observatory', taskId: 'demo-t06' },
      { harness: 'Claude', title: 'pipeline: Worker Execution', reason: 'Claude · 1/3', wsId: 'demo-ws-observatory', taskId: 'demo-t03' },
      { harness: 'Hermes', title: 'phase: Red-Green SHA Gate', reason: 'Hermes · 2/3', wsId: 'demo-ws-observatory', taskId: 'demo-t05' },
      { harness: 'Cursor', title: 'parallel: UI Polish & Local Lint', reason: 'Cursor · share', wsId: 'demo-ws-observatory', taskId: 'demo-t04' },
      { harness: 'Antigravity', title: 'phase: Intake & Lock', reason: 'Antigravity · inherit', wsId: 'demo-ws-observatory', taskId: 'demo-t01' }
    ].map((item) => ({ ...item, ...harnessGate(item.harness) }));
    const queueHeading = document.querySelector('#overview-status-queue .panel-title');
    const queued = (window.VetaV3Shell?.getHarnesses() || []).reduce((sum, h) => sum + h.sampleQueue, 0);
    if (queueHeading) queueHeading.textContent = `Needs attention · ${queueItems.length} of ${queued} queued`;
    queueList.replaceChildren();
    queueItems.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'dense-row overview-row';
      const pill = document.createElement('span');
      pill.className = `status-pill ${item.pillClass}`;
      pill.textContent = item.pillText;
      const title = document.createElement('span');
      title.className = 'queue-title';
      title.textContent = item.title;
      const reason = document.createElement('span');
      reason.className = 'dense-meta';
      reason.textContent = item.reason;
      li.append(pill, title, reason);
      li.addEventListener('click', () => jumpToPipelineWorkspace(item.wsId, item.taskId));
      queueList.appendChild(li);
    });
  }

  // Panel C: Compact Run Stream
  const streamList = document.querySelector('#overview-run-stream .bento-stream-list');
  if (streamList) {
    streamList.replaceChildren();
    OVERVIEW_SAMPLE_RUNS.forEach((r) => {
      const li = document.createElement('li');
      li.className = 'dense-row overview-row';
      const time = document.createElement('span');
      time.className = 'dense-mono';
      time.textContent = r.time;
      const hName = document.createElement('span');
      hName.textContent = window.VetaOrbs.canonicalHarnessName(r.harness);
      const action = document.createElement('span');
      action.className = 'queue-title';
      action.textContent = r.action;
      const dur = document.createElement('span');
      dur.className = 'dense-meta';
      dur.textContent = r.duration;
      const glyph = document.createElement('span');
      glyph.className = `status-glyph is-${r.statusKey}`;
      glyph.textContent = r.glyph;
      li.append(time, hName, action, dur, glyph);
      streamList.appendChild(li);
    });
  }

  // Panel D: Harness Matrix
  const matrixList = document.querySelector('#overview-harness-matrix .bento-matrix-list');
  if (matrixList) {
    const countBadge = document.querySelector('#overview-harness-matrix .v4-badge');
    const harnesses = getHarnessesSafe();
    if (countBadge) countBadge.textContent = `${harnesses.length} configured`;
    matrixList.replaceChildren();
    harnesses.forEach((h) => {
      const li = document.createElement('li');
      li.className = 'dense-row overview-row';
      li.setAttribute('data-harness', h.id);
      if (h.roleClass) li.setAttribute('data-role', h.roleClass);

      const spec = window.VetaOrbs.harnesses.find((item) => item.id === h.id);
      const glyph = window.VetaOrbs.createOrb(spec, h.holoStatus, 16);

      const name = document.createElement('span');
      name.textContent = window.VetaOrbs.canonicalHarnessName(h.name);

      const loc = document.createElement('span');
      loc.className = 'dense-meta';
      loc.textContent = h.locationChip;

      const meter = makeNotchMeter(h.sampleLoadPct || 0, h.holoStatus, h.roleClass, h.id);

      const pct = document.createElement('span');
      pct.className = 'dense-mono';
      pct.textContent = `${h.sampleLoadPct || 0}%`;

      li.append(glyph, name, loc, meter, pct);
      li.addEventListener('click', () => {
        selectFleetHarness(h.id);
        selectTab('fleet');
      });
      matrixList.appendChild(li);
    });
  }

  // Panel E: Upcoming Schedule
  const scheduleList = document.querySelector('#overview-schedule .bento-schedule-list');
  if (scheduleList) {
    scheduleList.replaceChildren();
    OVERVIEW_SAMPLE_SCHEDULE.forEach((s) => {
      const li = document.createElement('li');
      li.className = 'dense-row overview-row';
      const pill = document.createElement('span');
      pill.className = `status-pill ${s.pillClass}`;
      pill.textContent = s.pillText;
      const title = document.createElement('span');
      title.className = 'queue-title';
      const scheduleParts = s.title.split(' · ');
      if (scheduleParts.length > 1) scheduleParts[scheduleParts.length - 1] = window.VetaOrbs.canonicalHarnessName(scheduleParts[scheduleParts.length - 1]);
      title.textContent = scheduleParts.join(' · ');
      const phase = document.createElement('span');
      phase.className = 'dense-mono';
      phase.textContent = s.phase;
      li.append(pill, title, phase);
      scheduleList.appendChild(li);
    });
  }
}

function setupOverviewTab() {
  const orbBtn = document.getElementById('btn-overview-orbital');
  if (orbBtn) orbBtn.addEventListener('click', () => selectTab('orbital'));

  const pipeBtn = document.getElementById('btn-overview-pipelines');
  if (pipeBtn) pipeBtn.addEventListener('click', () => selectTab('pipelines'));

  const cmdBtn = document.getElementById('btn-overview-cmd');
  if (cmdBtn) cmdBtn.addEventListener('click', openCommandPalette);

  const sortMap = ['name', 'status', 'tasks', 'edges'];
  document.querySelectorAll('#overview-workstreams thead th').forEach((th, idx) => {
    th.style.cursor = 'pointer';
    th.addEventListener('click', () => {
      const key = sortMap[idx] || 'edges';
      if (tabsState.overviewSortKey === key) {
        tabsState.overviewSortDir = tabsState.overviewSortDir === 'asc' ? 'desc' : 'asc';
      } else {
        tabsState.overviewSortKey = key;
        tabsState.overviewSortDir = key === 'name' ? 'asc' : 'desc';
      }
      document.querySelectorAll('#overview-workstreams thead th').forEach((other, oIdx) => {
        if (oIdx === idx) other.setAttribute('aria-sort', tabsState.overviewSortDir === 'asc' ? 'ascending' : 'descending');
        else other.removeAttribute('aria-sort');
      });
      renderOverviewFromSnapshot();
    });
  });

  renderOverviewFromSnapshot();
}

/* ==========================================================================
   TAB 5: KNOWLEDGE — Apple note station
   Static Savant snapshot in KNOWLEDGE_DOCS. No live Savant calls.
   ========================================================================== */

const KNOWLEDGE_SNAPSHOT_DATE = window.VetaKnowledgeSnapshotDate;
const KNOWLEDGE_SNAPSHOT_CREATED = '2026-11-01';
const SAVANT_STRIP_IDS = [
  'savant-knowledge-dep-surface',
  'savant-researcher-audit',
  'savant-checker-audit',
  'savant-abilities-completion'
];

function knowledgeEdgeCount() {
  const ids = new Set(KNOWLEDGE_DOCS.map((doc) => doc.id));
  const seen = new Set();
  KNOWLEDGE_DOCS.forEach((doc) => {
    doc.links.forEach((id) => {
      if (!ids.has(id) || id === doc.id) return;
      seen.add([doc.id, id].sort().join('--'));
    });
  });
  return seen.size;
}

function getFilteredKnowledgeDocs() {
  const q = tabsState.knowledgeQuery.trim().toLowerCase();
  const list = KNOWLEDGE_DOCS.filter((doc) => {
    if (tabsState.knowledgeType !== 'all' && doc.type !== tabsState.knowledgeType) return false;
    if (tabsState.knowledgeTag && !doc.tags.includes(tabsState.knowledgeTag)) return false;
    if (!q) return true;
    const blob = `${doc.title} ${doc.typeLabel} ${doc.scope} ${doc.authority} ${doc.tags.join(' ')} ${doc.sections.map((sec) => `${sec.heading} ${sec.paragraphs.join(' ')} ${(sec.bullets || []).join(' ')}`).join(' ')}`.toLowerCase();
    return blob.includes(q);
  });
  list.sort((a, b) => b.links.length - a.links.length);
  return list;
}

function selectKnowledgeDoc(docId) {
  tabsState.knowledgeDocId = docId;
  renderKnowledgeAll();
}

function knowledgeDocById(id) {
  return KNOWLEDGE_DOCS.find((doc) => doc.id === id) || null;
}

function knowledgeNeighbors(doc, universe) {
  const ids = new Set(universe.map((item) => item.id));
  const neighborIds = new Set();
  doc.links.forEach((id) => {
    if (ids.has(id)) neighborIds.add(id);
  });
  universe.forEach((item) => {
    if (item.id !== doc.id && item.links.includes(doc.id)) neighborIds.add(item.id);
  });
  const nodes = [doc];
  neighborIds.forEach((id) => {
    const found = universe.find((item) => item.id === id);
    if (found) nodes.push(found);
  });
  return nodes.slice(0, 30);
}

function setKnowledgePane(pane, updateUrl) {
  const next = pane === 'outline' || pane === 'properties' ? pane : 'graph';
  tabsState.knowledgePane = next;
  document.querySelectorAll('[data-knowledge-pane]').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.getAttribute('data-knowledge-pane') === next));
  });
  document.querySelectorAll('[data-kn-pane]').forEach((node) => {
    node.hidden = node.getAttribute('data-kn-pane') !== next;
  });
  if (updateUrl && window.history && typeof window.history.replaceState === 'function') {
    const url = new URL(window.location.href);
    if (next === 'graph') url.searchParams.delete('knowledge');
    else url.searchParams.set('knowledge', next);
    window.history.replaceState(null, '', url);
  }
  const canvas = document.getElementById('knowledge-graph-canvas');
  if (canvas) delete canvas.dataset.graphKey;
}

function fileIcon() {
  const svg = document.createElementNS(SVG_NS_TABS, 'svg');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('viewBox', '0 0 14 14');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG_NS_TABS, 'path');
  path.setAttribute('d', 'M3.5 1.5h5L11.5 4.5V12.5h-8z');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.2');
  svg.appendChild(path);
  return svg;
}

function makeFileRow(doc, extraClass) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `kn-file knowledge-row${extraClass ? ` ${extraClass}` : ''}`;
  btn.setAttribute('data-knowledge-doc', doc.id);
  if (SAVANT_STRIP_IDS.includes(doc.id)) btn.setAttribute('data-savant-doc', doc.id);
  const selected = doc.id === tabsState.knowledgeDocId;
  btn.classList.toggle('is-selected', selected);
  btn.classList.toggle('is-active', selected);
  btn.classList.toggle('veta-savant-card', SAVANT_STRIP_IDS.includes(doc.id));
  btn.setAttribute('aria-pressed', String(selected));
  const icon = document.createElement('span');
  icon.className = 'kn-file-icon';
  icon.appendChild(fileIcon());
  const name = document.createElement('span');
  name.className = 'kn-name';
  const nameText = document.createElement('span');
  nameText.textContent = doc.title;
  btn.title = doc.title;
  name.appendChild(nameText);
  const count = document.createElement('span');
  count.className = 'kn-count';
  const countText = document.createElement('span');
  countText.textContent = String(doc.links.length);
  count.appendChild(countText);
  btn.append(icon, name, count);
  btn.addEventListener('click', () => selectKnowledgeDoc(doc.id));
  return btn;
}

function renderKnowledgeTree(filteredDocs) {
  const savantIds = new Set(SAVANT_STRIP_IDS);
  const byType = {
    specs: [],
    decisions: [],
    'design-systems': [],
    research: [],
    notes: []
  };
  filteredDocs.forEach((doc) => {
    if (savantIds.has(doc.id)) return;
    if (byType[doc.type]) byType[doc.type].push(doc);
  });
  Object.keys(byType).forEach((type) => {
    const slot = document.querySelector(`[data-kn-files="${type}"]`);
    if (!slot) return;
    slot.replaceChildren();
    const open = tabsState.knowledgeType === 'all' || tabsState.knowledgeType === type;
    byType[type].forEach((doc) => slot.appendChild(makeFileRow(doc)));
    slot.hidden = !open;
    const folder = document.querySelector(`[data-knowledge-type="${type}"]`);
    if (folder) folder.setAttribute('aria-expanded', String(open));
  });
  const strip = document.getElementById('knowledge-savant-strip');
  if (strip) {
    strip.replaceChildren();
    SAVANT_STRIP_IDS.forEach((id) => {
      const doc = filteredDocs.find((item) => item.id === id);
      if (doc) strip.appendChild(makeFileRow(doc, 'veta-savant-card'));
    });
    const open = tabsState.knowledgeType === 'all' || strip.childElementCount > 0;
    strip.hidden = tabsState.knowledgeType !== 'all' && strip.childElementCount === 0;
    const toggle = document.getElementById('knowledge-savant-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', String(open && !strip.hidden));
  }
  const counts = {
    all: String(KNOWLEDGE_DOCS.length),
    specs: String(KNOWLEDGE_DOCS.filter((doc) => doc.type === 'specs' && !savantIds.has(doc.id)).length),
    decisions: String(KNOWLEDGE_DOCS.filter((doc) => doc.type === 'decisions' && !savantIds.has(doc.id)).length),
    'design-systems': String(KNOWLEDGE_DOCS.filter((doc) => doc.type === 'design-systems' && !savantIds.has(doc.id)).length),
    research: String(KNOWLEDGE_DOCS.filter((doc) => doc.type === 'research' && !savantIds.has(doc.id)).length),
    notes: String(KNOWLEDGE_DOCS.filter((doc) => doc.type === 'notes' && !savantIds.has(doc.id)).length),
    savant: String(SAVANT_STRIP_IDS.length)
  };
  document.querySelectorAll('[data-kn-count]').forEach((node) => {
    const key = node.getAttribute('data-kn-count');
    if (counts[key] != null) node.textContent = counts[key];
  });
}

function renderKnowledgeGraph(filteredDocs) {
  const container = document.getElementById('knowledge-graph-canvas');
  if (!container) return;
  const universe = filteredDocs.length ? filteredDocs : KNOWLEDGE_DOCS;
  const active = universe.find((doc) => doc.id === tabsState.knowledgeDocId) || universe[0];
  if (!active) {
    container.replaceChildren();
    return;
  }
  const width = Math.max(1, container.clientWidth || 320);
  const height = Math.max(1, container.clientHeight || 220);
  const key = `${width}x${height}|${active.id}|${universe.map((doc) => doc.id).join(',')}`;
  if (container.dataset.graphKey === key && container.querySelector('.kg-node')) return;
  container.dataset.graphKey = key;
  container.replaceChildren();

  const nodes = knowledgeNeighbors(active, universe);
  const svg = document.createElementNS(SVG_NS_TABS, 'svg');
  svg.setAttribute('class', 'knowledge-graph-svg kn-graph-svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Savant Knowledge Graph');

  const cx = width / 2;
  const cy = height / 2;
  // Leave room for a ~104px label beside side nodes and a label row under the bottom node.
  const ring = Math.max(56, Math.min((width - 116) / 2, (height - 112) / 2));
  const pos = new Map();
  nodes.forEach((doc, index) => {
    if (index === 0) {
      pos.set(doc.id, { x: cx, y: cy });
      return;
    }
    // Half-step offset keeps the slot directly under the current node free for its label.
    const angle = (-Math.PI / 2) + ((index - 0.5) / Math.max(1, nodes.length - 1)) * Math.PI * 2;
    pos.set(doc.id, {
      x: cx + ring * Math.cos(angle),
      y: cy + ring * Math.sin(angle)
    });
  });

  const seen = new Set();
  nodes.forEach((doc) => {
    const src = pos.get(doc.id);
    doc.links.forEach((id) => {
      const dst = pos.get(id);
      if (!src || !dst) return;
      const edgeKey = [doc.id, id].sort().join('--');
      if (seen.has(edgeKey)) return;
      seen.add(edgeKey);
      const line = document.createElementNS(SVG_NS_TABS, 'line');
      line.setAttribute('class', 'kg-edge');
      line.setAttribute('x1', src.x.toFixed(1));
      line.setAttribute('y1', src.y.toFixed(1));
      line.setAttribute('x2', dst.x.toFixed(1));
      line.setAttribute('y2', dst.y.toFixed(1));
      line.setAttribute('stroke', 'rgba(255,255,255,0.3)');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);
    });
  });

  const labeled = new Set([active.id, ...nodes.slice(1).sort((a, b) => b.links.length - a.links.length).slice(0, 5).map((doc) => doc.id)]);

  nodes.forEach((doc) => {
    const point = pos.get(doc.id);
    const degree = doc.links.length;
    const radius = doc.id === active.id ? 18 : 7 + Math.min(8, degree);
    const g = document.createElementNS(SVG_NS_TABS, 'g');
    g.setAttribute('class', doc.id === active.id ? 'kg-node is-selected' : 'kg-node');
    g.setAttribute('transform', `translate(${point.x.toFixed(1)},${point.y.toFixed(1)})`);
    g.setAttribute('data-knowledge-node', doc.id);
    g.setAttribute('data-knowledge-title', doc.title);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', doc.title);
    if (doc.id === active.id) {
      const ringCircle = document.createElementNS(SVG_NS_TABS, 'circle');
      ringCircle.setAttribute('r', String(radius + 6));
      ringCircle.setAttribute('class', 'kg-node-ring');
      ringCircle.setAttribute('fill', 'none');
      ringCircle.setAttribute('stroke', '#0A84FF');
      ringCircle.setAttribute('stroke-width', '2');
      g.appendChild(ringCircle);
    }
    const circle = document.createElementNS(SVG_NS_TABS, 'circle');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('class', 'kg-node-circle');
    circle.setAttribute('fill', doc.id === active.id ? '#0A84FF' : 'rgba(255,255,255,0.72)');
    g.appendChild(circle);
    g.addEventListener('click', () => selectKnowledgeDoc(doc.id));
    g.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectKnowledgeDoc(doc.id);
      }
    });
    svg.appendChild(g);
  });
  container.appendChild(svg);

  const occupied = [];
  const nodeBoxes = nodes.map((doc) => {
    const p = pos.get(doc.id);
    const r = doc.id === active.id ? 26 : 10 + Math.min(8, doc.links.length);
    return { left: p.x-r, top: p.y-r, right: p.x+r, bottom: p.y+r };
  });
  function clear(box) {
    return box.left >= 2 && box.top >= 2 && box.right <= width-2 && box.bottom <= height-2 &&
      !nodeBoxes.concat(occupied).some((other) => box.left < other.right+3 && box.right+3 > other.left && box.top < other.bottom+3 && box.bottom+3 > other.top);
  }
  labeled.forEach((id) => {
    const doc = nodes.find((item) => item.id === id);
    const point = pos.get(id);
    const isActive = id === active.id;
    const title = isActive ? doc.title : (doc.shortTitle || doc.title);
    const labelWidth = Math.min(width - 8, isActive ? 220 : 128, Math.max(55, title.length * 6.6 + 18));
    const h = 18;
    // Obsidian-style: label sits directly under its node; fall back to above, then the sides.
    const r = isActive ? 26 : 10 + Math.min(8, doc.links.length);
    const below = [point.x - labelWidth/2, point.y + r + 4];
    const above = [point.x - labelWidth/2, point.y - r - 4 - h];
    const right = [point.x + r + 6, point.y - h/2];
    const left = [point.x - r - 6 - labelWidth, point.y - h/2];
    // Prefer the side facing away from the centre so a label reads as belonging to its node.
    const dyc = point.y - cy;
    const dxc = point.x - cx;
    let candidates;
    if (isActive) candidates = [below, above, right, left];
    else if (Math.abs(dyc) < ring * 0.3) candidates = dxc > 0 ? [right, below, above, left] : [left, below, above, right];
    else {
      // Outward-aligned variants let a label slide away from its neighbour's label.
      const outX = dxc > 0 ? point.x - 20 : point.x + 20 - labelWidth;
      const vertical = dyc < 0 ? above : below;
      const opposite = dyc < 0 ? below : above;
      candidates = [vertical, [outX, vertical[1]], dxc > 0 ? right : left, opposite, [outX, opposite[1]]];
    }
    let chosen = null;
    for (const [rawX, y] of candidates) {
      const x = Math.max(2, Math.min(width - 2 - labelWidth, rawX));
      const box = { left:x, top:y, right:x+labelWidth, bottom:y+h };
      if (clear(box)) { chosen = box; break; }
    }
    // Constrained panels may require a nearby free slot instead of the radial ray.
    if (!chosen) {
      for (let y = 4; y + h < height && !chosen; y += 4) {
        for (let x = 4; x + labelWidth < width; x += 4) {
          const box = {left:x, top:y, right:x+labelWidth, bottom:y+h};
          if (clear(box)) { chosen = box; break; }
        }
      }
    }
    if (!chosen) { labeled.delete(id); return; }
    occupied.push(chosen);
    const label = document.createElement('div');
    label.className = 'kn-graph-label';
    label.style.width = `${labelWidth}px`;
    label.style.left = `${chosen.left}px`;
    label.style.top = `${chosen.top}px`;
    const text = document.createElement('span');
    text.textContent = title;
    label.appendChild(text);
    container.appendChild(label);
  });

  const hover = document.createElement('div');
  hover.className = 'kn-graph-label is-hover';
  hover.hidden = true;
  const hoverText = document.createElement('span');
  hover.appendChild(hoverText);
  container.appendChild(hover);
  container.querySelectorAll('.kg-node').forEach((node) => {
    node.addEventListener('mouseenter', () => {
      const id = node.getAttribute('data-knowledge-node');
      if (labeled.has(id)) return;
      const doc = nodes.find((item) => item.id === id);
      const point = pos.get(id);
      if (!doc || !point) return;
      hoverText.textContent = doc.shortTitle || doc.title;
      hover.style.left = `${Math.max(4, Math.min(width - 76, point.x - 36))}px`;
      hover.style.top = `${Math.max(4, Math.min(height - 18, point.y + 18))}px`;
      hover.hidden = false;
    });
    node.addEventListener('mouseleave', () => {
      hover.hidden = true;
    });
  });
}

function bindKnowledgeGraphResize() {
  const container = document.getElementById('knowledge-graph-canvas');
  if (!container || container.dataset.resizeBound === 'true' || typeof ResizeObserver !== 'function') return;
  container.dataset.resizeBound = 'true';
  const observer = new ResizeObserver(() => {
    if (container.clientWidth < 2 || container.clientHeight < 2) return;
    delete container.dataset.graphKey;
    renderKnowledgeGraph(getFilteredKnowledgeDocs());
  });
  observer.observe(container);
}

function renderKnowledgeNote(doc) {
  const crumb = document.getElementById('knowledge-breadcrumb');
  if (crumb) {
    crumb.replaceChildren();
    const text = document.createElement('span');
    text.textContent = `Local Vault / Savant Knowledge Sector / ${doc.typeLabel} / ${doc.shortTitle || doc.title}`;
    crumb.appendChild(text);
  }
  const body = document.getElementById('knowledge-article-body');
  if (!body) return;
  body.replaceChildren();

  const title = document.createElement('h1');
  title.className = 'kn-title';
  title.textContent = doc.title;
  body.appendChild(title);

  const meta = document.createElement('p');
  meta.className = 'kn-meta';
  const metaText = document.createElement('span');
  metaText.textContent = `${doc.typeLabel} · ${doc.authority} · updated ${KNOWLEDGE_SNAPSHOT_DATE}`;
  meta.appendChild(metaText);
  body.appendChild(meta);

  doc.sections.forEach((sec) => {
    const h2 = document.createElement('h2');
    h2.textContent = sec.heading;
    body.appendChild(h2);
    sec.paragraphs.forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      body.appendChild(p);
    });
    if (sec.bullets && sec.bullets.length) {
      const h3 = document.createElement('h3');
      h3.textContent = 'Snapshot checks';
      body.appendChild(h3);
      const ul = document.createElement('ul');
      sec.bullets.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }
  });

  if (doc.links.length) {
    const linked = document.createElement('p');
    linked.className = 'kn-links';
    const lead = document.createElement('span');
    lead.textContent = 'Linked notes';
    linked.appendChild(lead);
    doc.links.forEach((id) => {
      const target = knowledgeDocById(id);
      if (!target) return;
      const wiki = document.createElement('button');
      wiki.type = 'button';
      wiki.className = 'kn-wiki';
      const wikiText = document.createElement('span');
      wikiText.textContent = target.shortTitle || target.title;
      wiki.dataset.target = target.id;
      wiki.title = target.title;
      wiki.appendChild(wikiText);
      wiki.addEventListener('click', () => {
        tabsState.knowledgeType = 'all';
        tabsState.knowledgeQuery = '';
        const input = document.getElementById('knowledge-search-input');
        if (input) input.value = '';
        selectKnowledgeDoc(target.id);
      });
      linked.appendChild(wiki);
    });
    body.appendChild(linked);
  }

  const tags = document.createElement('div');
  tags.className = 'kn-tags';
  doc.tags.forEach((tag) => {
    const pill = document.createElement('span');
    pill.className = 'kn-tag';
    const pillText = document.createElement('span');
    pillText.textContent = tag;
    pill.appendChild(pillText);
    tags.appendChild(pill);
  });
  body.appendChild(tags);
}

function renderKnowledgeOutline(doc) {
  const host = document.getElementById('knowledge-outline');
  if (!host) return;
  host.replaceChildren();
  const add = (label, level) => {
    const row = document.createElement('div');
    row.className = 'kn-outline-row';
    row.style.paddingLeft = `${level * 12}px`;
    const text = document.createElement('span');
    text.textContent = label;
    row.appendChild(text);
    host.appendChild(row);
  };
  add(doc.title, 0);
  doc.sections.forEach((sec) => {
    add(sec.heading, 1);
    if (sec.bullets && sec.bullets.length) add('Snapshot checks', 2);
    (sec.bullets || []).forEach((item) => add(item, 2));
  });
}

function scheduleKnowledgeGraphFit() {
  const raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
  raf(() => {
    const canvas = document.getElementById('knowledge-graph-canvas');
    if (!canvas || canvas.clientWidth < 2 || canvas.clientHeight < 2) return;
    const drawn = canvas.dataset.graphKey || '';
    const prefix = `${canvas.clientWidth}x${canvas.clientHeight}|`;
    if (!drawn.startsWith(prefix)) {
      delete canvas.dataset.graphKey;
      renderKnowledgeGraph(getFilteredKnowledgeDocs());
    }
  });
}

function renderKnowledgeProperties(doc) {
  const host = document.getElementById('knowledge-properties');
  if (!host) return;
  host.replaceChildren();
  const rows = [
    ['type', doc.type],
    ['tags', doc.tags.join(' ')],
    ['created', KNOWLEDGE_SNAPSHOT_CREATED],
    ['updated', KNOWLEDGE_SNAPSHOT_DATE],
    ['source', doc.authority || doc.scope]
  ];
  rows.forEach(([key, value]) => {
    const row = document.createElement('div');
    row.className = 'kn-prop';
    const dt = document.createElement('span');
    dt.className = 'kn-prop-key';
    const dtText = document.createElement('span');
    dtText.textContent = key;
    dt.appendChild(dtText);
    const dd = document.createElement('span');
    dd.className = 'kn-prop-val';
    const ddText = document.createElement('span');
    ddText.textContent = value;
    dd.appendChild(ddText);
    row.append(dt, dd);
    host.appendChild(row);
  });
}

function renderKnowledgeBacklinks(doc) {
  const host = document.getElementById('knowledge-backlinks');
  if (!host) return;
  host.replaceChildren();
  const incoming = KNOWLEDGE_DOCS.filter((item) => item.id !== doc.id && item.links.includes(doc.id));
  const rows = incoming.length ? incoming : KNOWLEDGE_DOCS.filter((item) => doc.links.includes(item.id));
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'kn-back-empty';
    const text = document.createElement('span');
    text.textContent = 'No backlinks in this snapshot';
    empty.appendChild(text);
    host.appendChild(empty);
    return;
  }
  rows.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kn-back';
    const title = document.createElement('span');
    title.className = 'kn-back-title';
    const titleText = document.createElement('span');
    titleText.textContent = item.title;
    title.appendChild(titleText);
    const snip = document.createElement('span');
    snip.className = 'kn-back-snip';
    const snipText = document.createElement('span');
    const para = (item.sections[0] && item.sections[0].paragraphs[0]) || item.scope || '';
    // Backlink context: the first sentence of the linking note, so the preview reads whole.
    const sentence = (para.match(/^[\s\S]*?[.!?](?=\s|$)/) || [para])[0];
    const snippet = [sentence, item.scope || ''].find((t) => t && t.length <= 48) || '';
    snipText.textContent = snippet;
    snip.appendChild(snipText);
    btn.append(title);
    if (snippet) btn.append(snip);
    btn.addEventListener('click', () => selectKnowledgeDoc(item.id));
    host.appendChild(btn);
  });
}

function renderKnowledgeOlympus(doc) {
  const olympusMetaMap = {
    'savant-knowledge-dep-surface': {
      title: 'Knowledge Graph',
      meta: '16 ctx_repos · 4,016 ctx_files · 4,341 ctx_chunks · Lazy Abilities (-54% prompt tokens) · Read-only prototype portal slot'
    },
    'savant-checker-audit': {
      title: 'Savant Olympus Console · MCP Bridges 8091–8095',
      meta: 'Olympus Electron/WebView control console · Workspace, Abilities, Context, KG quorum telemetry'
    },
    'savant-abilities-completion': {
      title: 'Savant Abilities :8092 · Lazy Repo Bindings',
      meta: '-54% prompt tokens via lazy tool schemas · Zero eager bloat across 7 Engine harnesses'
    },
    'savant-researcher-audit': {
      title: 'Savant Context AST :8093 · Symbol & Vector Index',
      meta: '4,016 indexed files · AST symbol lookup + semantic pgvector retrieval across VetaVault & repos'
    }
  };
  const stage = olympusMetaMap[doc.id] || olympusMetaMap['savant-knowledge-dep-surface'];
  const titleEl = document.getElementById('olympus-stage-title');
  if (titleEl) {
    titleEl.replaceChildren();
    const text = document.createElement('span');
    text.textContent = stage.title;
    titleEl.appendChild(text);
  }
  const metaEl = document.getElementById('olympus-stage-meta');
  if (metaEl) metaEl.textContent = stage.meta;
}

function renderKnowledgeAll() {
  const filtered = getFilteredKnowledgeDocs();
  if (filtered.length && !filtered.some((doc) => doc.id === tabsState.knowledgeDocId)) {
    tabsState.knowledgeDocId = filtered[0].id;
  }
  const active = knowledgeDocById(tabsState.knowledgeDocId) || filtered[0] || KNOWLEDGE_DOCS[0];
  renderKnowledgeTree(filtered);
  setKnowledgePane(tabsState.knowledgePane || 'graph', false);
  if (active) {
    renderKnowledgeNote(active);
    renderKnowledgeOutline(active);
    renderKnowledgeProperties(active);
    renderKnowledgeBacklinks(active);
    renderKnowledgeOlympus(active);
  }
  const canvas = document.getElementById('knowledge-graph-canvas');
  if (canvas) delete canvas.dataset.graphKey;
  renderKnowledgeGraph(filtered.length ? filtered : KNOWLEDGE_DOCS);
  bindKnowledgeGraphResize();
  scheduleKnowledgeGraphFit();
  const status = document.getElementById('knowledge-status-text');
  if (status) {
    status.textContent = `${KNOWLEDGE_DOCS.length} notes · ${knowledgeEdgeCount()} links · synced snapshot ${KNOWLEDGE_SNAPSHOT_DATE}`;
  }
}

function setupKnowledgeTab() {
  const panel = document.getElementById('panel-knowledge');
  const input = document.getElementById('knowledge-search-input');
  const initialPane = new URLSearchParams(window.location.search || '').get('knowledge');
  tabsState.knowledgePane = initialPane === 'outline' || initialPane === 'properties' ? initialPane : 'graph';

  if (input) {
    input.addEventListener('input', () => {
      tabsState.knowledgeQuery = input.value;
      renderKnowledgeAll();
    });
  }

  if (panel) {
    panel.addEventListener('click', (event) => {
      const typeBtn = event.target.closest('[data-knowledge-type]');
      if (typeBtn && panel.contains(typeBtn)) {
        tabsState.knowledgeType = typeBtn.getAttribute('data-knowledge-type') || 'all';
        document.querySelectorAll('[data-knowledge-type]').forEach((other) => {
          const active = other === typeBtn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        renderKnowledgeAll();
        return;
      }
      const paneBtn = event.target.closest('[data-knowledge-pane]');
      if (paneBtn && panel.contains(paneBtn)) {
        setKnowledgePane(paneBtn.getAttribute('data-knowledge-pane'), true);
        renderKnowledgeGraph(getFilteredKnowledgeDocs());
        return;
      }
      const savant = event.target.closest('[data-savant-doc]');
      if (savant && panel.contains(savant)) {
        const targetId = savant.getAttribute('data-savant-doc');
        if (!targetId) return;
        tabsState.knowledgeType = 'all';
        tabsState.knowledgeTag = null;
        tabsState.knowledgeQuery = '';
        if (input) input.value = '';
        document.querySelectorAll('[data-knowledge-type]').forEach((other) => {
          const isAll = other.getAttribute('data-knowledge-type') === 'all';
          other.classList.toggle('is-active', isAll);
          other.setAttribute('aria-pressed', String(isAll));
        });
        selectKnowledgeDoc(targetId);
      }
    });
  }

  renderKnowledgeAll();
}

/* ==========================================================================
   TAB 6: SYSTEM — OPTICS STUDIO, LIVE TOKEN BOARD & LOCAL POSTURE CHECKS
   ========================================================================== */

const TOKEN_FALLBACKS = {
  dark: {
    void: '#0B0F16',
    accent: '#C9D6E4 / #E2EAF4',
    glass: {
      crystal: 'rgba(18, 24, 34, 0.24)',
      frosted: 'rgba(16, 21, 30, 0.54)',
      solid: 'rgba(13, 17, 24, 0.88)'
    },
    pct: { crystal: '24%', frosted: '54%', solid: '88%' },
    wcag: {
      crystal: '9.72:1 Dark Crystal / 6.45:1 secondary (Pass >= 4.5:1)',
      frosted: '11.40:1 Dark Frosted / 7.80:1 secondary (Pass >= 4.5:1)',
      solid: '14.60:1 Dark Solid / 10.20:1 secondary (Pass >= 4.5:1)'
    }
  },
  light: {
    void: '#e8eff8',
    accent: '#0066cc / #b85600',
    glass: {
      crystal: 'rgba(248, 250, 253, 0.26)',
      frosted: 'rgba(246, 249, 253, 0.48)',
      solid: 'rgba(246, 249, 253, 0.86)'
    },
    pct: { crystal: '16%', frosted: '48%', solid: '86%' },
    wcag: {
      crystal: '10.10:1 Light Crystal / 6.80:1 secondary (Pass >= 4.5:1)',
      frosted: '11.63:1 Light Frosted / 7.90:1 secondary (Pass >= 4.5:1)',
      solid: '14.20:1 Light Solid / 10.10:1 secondary (Pass >= 4.5:1)'
    }
  }
};

function normalizeOpticsGlass(mode) {
  if (mode === 'clear') return 'crystal';
  if (mode === 'liquid') return 'frosted';
  if (mode === 'tinted') return 'solid';
  if (mode === 'crystal' || mode === 'frosted' || mode === 'solid') return mode;
  return 'crystal';
}

function refreshSystemLabReadout() {
  const shellState = window.VetaV3Shell && window.VetaV3Shell.getState ? window.VetaV3Shell.getState() : null;
  const tier = shellState ? shellState.glassTier : 'Tier 1 · CSS Crystal + Fresnel';
  const rawGlass = (shellState && shellState.glassMode) || document.documentElement.getAttribute('data-glass') || 'crystal';
  const glassMode = normalizeOpticsGlass(rawGlass);
  const theme = (shellState && shellState.theme) || document.documentElement.getAttribute('data-theme') || 'dark';
  const highContrast = Boolean(shellState && shellState.highContrast);
  const reduceTransparency = Boolean(shellState && shellState.reduceTransparency);

  const themeTable = TOKEN_FALLBACKS[theme === 'light' ? 'light' : 'dark'];
  const glassLabel = glassMode.charAt(0).toUpperCase() + glassMode.slice(1);
  const glassPct = themeTable.pct[glassMode] || '16%';

  const tierBadge = document.getElementById('system-tier-badge');
  const tierReadout = document.getElementById('system-render-tier-readout');
  const wcagReadout = document.getElementById('system-wcag-primary');
  const surfaceReadout = document.getElementById('system-glass-surface-readout');
  if (tierBadge) tierBadge.textContent = `${glassLabel} · ${glassPct} Glass`;
  if (tierReadout) tierReadout.textContent = tier;
  if (surfaceReadout) surfaceReadout.textContent = `${glassLabel} · ${glassPct} · ${theme === 'light' ? 'Light' : 'Dark'}`;

  if (wcagReadout) {
    if (highContrast) {
      wcagReadout.textContent = `18.50:1 ${theme === 'light' ? 'Light' : 'Dark'} High Contrast (Pass >= 4.5:1)`;
    } else if (reduceTransparency) {
      wcagReadout.textContent = `16.80:1 ${theme === 'light' ? 'Light' : 'Dark'} Solid Fallback (Pass >= 4.5:1)`;
    } else {
      wcagReadout.textContent = themeTable.wcag[glassMode] || themeTable.wcag.crystal;
    }
  }

  const cs = typeof getComputedStyle === 'function' ? getComputedStyle(document.documentElement) : null;
  const readCssVar = (name, fb) => {
    const val = cs && cs.getPropertyValue ? cs.getPropertyValue(name).trim() : '';
    return val || fb;
  };

  const bgVoidEl = document.getElementById('token-val-bg-void');
  if (bgVoidEl) bgVoidEl.textContent = readCssVar('--hv-surface', themeTable.void);

  const glassBgEl = document.getElementById('token-val-glass-bg');
  if (glassBgEl) {
    const cssGlass = readCssVar(`--hv-glass-${glassMode}`, '');
    glassBgEl.textContent = cssGlass || themeTable.glass[glassMode] || themeTable.glass.crystal;
  }

  const accent = readCssVar('--hv-accent', '');
  const edge = readCssVar('--hv-edge', '');
  const accentsEl = document.getElementById('token-val-accents');
  if (accentsEl) accentsEl.textContent = accent && edge ? `${accent} / ${edge}` : themeTable.accent;

  runLocalRuntimeChecks();
}

function runLocalRuntimeChecks() {
  const reachEl = document.getElementById('health-reachability');
  const latEl = document.getElementById('health-latency');
  const atEl = document.getElementById('health-checked-at');
  const webglEl = document.getElementById('health-webgl-status');

  const host = (window.location && window.location.hostname) || '127.0.0.1';
  const isLoopback = host === '127.0.0.1' || host === 'localhost' || host === '::1' || host === '[::1]';
  if (reachEl) reachEl.textContent = isLoopback ? `${host} (Loopback verified)` : '127.0.0.1 / localhost / ::1 only';
  if (latEl) latEl.textContent = 'GET, HEAD (static read-only · zero backend calls)';
  if (atEl) {
    atEl.textContent = `Checked · ${new Date().toISOString().replace('T', ' ').slice(0, 19)} UTC`;
  }
  if (webglEl) {
    const engState = window.__vetaEngine && window.__vetaEngine.getState ? window.__vetaEngine.getState() : null;
    if (engState && engState.mode === 'webgl') {
      webglEl.textContent = 'WebGL active (3D Earth)';
    } else if (engState && engState.mode === 'fallback') {
      webglEl.textContent = '2D SVG Fallback active';
    } else {
      webglEl.textContent = 'Static / Headless shell';
    }
  }
}

function setupSystemTab() {
  const rows = document.getElementById('system-runtime-rows');
  const rig = document.getElementById('system-rig-details');
  const snapshot = document.getElementById('system-snapshot-date');
  if (snapshot) snapshot.textContent = KNOWLEDGE_SNAPSHOT_DATE;
  const noteCount = document.getElementById('system-knowledge-count');
  if (noteCount) noteCount.textContent = `${KNOWLEDGE_DOCS.length} notes`;
  if (rig) {
    // Rig fixture: realistic values for the local rig; not live telemetry.
    const RIG = { host:'thedon', os:'Omarchy (Arch Linux)', uptime:'6 d 14 h', link:'Linked · SSH tunnel', usage:{ CPU:[34,'16 cores · 34%'], GPU:[58,'RTX 4090 · 58%'], RAM:[47,'30 / 64 GB'] } };
    const facts = [['Host', RIG.host], ['Operating system', RIG.os], ['Uptime', RIG.uptime], ['Network link', RIG.link]];
    const list = document.createElement('dl'); list.className = 'system-facts';
    facts.forEach(([label, value]) => { const row = document.createElement('div'); const dt = document.createElement('dt'); const dd = document.createElement('dd'); dt.textContent = label; dd.textContent = value; row.append(dt, dd); list.appendChild(row); });
    rig.appendChild(list);
    ['CPU', 'GPU', 'RAM'].forEach(label => { const row = document.createElement('div'); row.className = 'system-resource'; const title = document.createElement('span'); title.textContent = label; const track = document.createElement('span'); track.className = 'system-resource-track'; const [pct, detail] = RIG.usage[label]; const barSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); barSvg.setAttribute('viewBox', '0 0 100 8'); barSvg.setAttribute('preserveAspectRatio', 'none'); barSvg.setAttribute('focusable', 'false'); const fill = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); fill.setAttribute('class', 'system-resource-fill'); fill.setAttribute('x', '0'); fill.setAttribute('y', '0'); fill.setAttribute('height', '8'); fill.setAttribute('width', String(pct)); barSvg.appendChild(fill); track.appendChild(barSvg); track.setAttribute('role', 'img'); track.setAttribute('aria-label', label + ' usage ' + pct + ' percent'); const value = document.createElement('span'); value.textContent = detail; row.append(title, track, value); rig.appendChild(row); });
    // 24h load history: deterministic series per resource that ends at the current usage.
    const load = document.createElement('div'); load.className = 'system-load';
    const head = document.createElement('div'); head.className = 'system-load-head';
    const headTitle = document.createElement('span'); headTitle.textContent = 'Load · last 24 h';
    const legend = document.createElement('span'); legend.className = 'system-load-legend';
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 240 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'CPU, GPU and RAM load over the last 24 hours');
    [20, 40, 60, 80].forEach(y => { const g = document.createElementNS(NS, 'line'); g.setAttribute('x1', '0'); g.setAttribute('x2', '240'); g.setAttribute('y1', y); g.setAttribute('y2', y); g.setAttribute('class', 'system-load-grid'); svg.appendChild(g); });
    [['CPU', 1.7, 'is-cpu'], ['GPU', 2.9, 'is-gpu'], ['RAM', 0.6, 'is-ram']].forEach(([label, seed, cls]) => {
      const end = RIG.usage[label][0]; const pts = [];
      for (let i = 0; i <= 24; i++) {
        const wave = Math.sin(i * 0.55 + seed) * 14 + Math.sin(i * 1.3 + seed * 2) * 6;
        const v = i === 24 ? end : Math.max(4, Math.min(96, end + wave * (1 - i / 30)));
        pts.push((i * 10) + ',' + (100 - v).toFixed(1));
      }
      const line = document.createElementNS(NS, 'polyline'); line.setAttribute('points', pts.join(' ')); line.setAttribute('class', 'system-load-line ' + cls); line.setAttribute('vector-effect', 'non-scaling-stroke'); svg.appendChild(line);
      const key = document.createElement('span'); key.className = 'system-load-key ' + cls; key.textContent = label; legend.appendChild(key);
    });
    const plot = document.createElement('div'); plot.className = 'system-load-plot';
    const yAxis = document.createElement('div'); yAxis.className = 'system-load-y-axis';
    ['100%', '50%', '0%'].forEach(text => { const tick = document.createElement('span'); tick.textContent = text; yAxis.appendChild(tick); });
    const chart = document.createElement('div'); chart.className = 'system-load-chart';
    const xAxis = document.createElement('div'); xAxis.className = 'system-load-x-axis';
    ['24 h ago', 'now'].forEach(text => { const tick = document.createElement('span'); tick.textContent = text; xAxis.appendChild(tick); });
    chart.append(svg, xAxis); plot.append(yAxis, chart);
    head.append(headTitle, legend); load.append(head, plot); rig.appendChild(load);
  }
  if (rows && window.VetaOrbs) {
    const fixtures = getHarnessesSafe();
    window.VetaOrbs.harnesses.forEach(spec => {
      const h = fixtures.find(item => item.id === spec.id) || {};
      const tr = document.createElement('tr');
      const name = document.createElement('td'); name.className = 'system-runtime-name'; name.append(window.VetaOrbs.createOrb(spec, h.holoStatus || 'idle', 20)); const label = document.createElement('span'); label.textContent = spec.name; name.appendChild(label); tr.appendChild(name);
      [spec.model || 'Unavailable', h.cluster === 'local' ? 'Local' : 'Cloud', h.holoLabel || 'Idle', h.sampleHeartbeat || '—', h.sampleLatency || '—'].forEach(value => { const td = document.createElement('td'); td.textContent = value; tr.appendChild(td); });
      rows.appendChild(tr);
    });
  }
  const recheckBtn = document.getElementById('btn-recheck-health');
  if (recheckBtn) recheckBtn.addEventListener('click', runLocalRuntimeChecks);

  window.addEventListener('veta:glass-tier-change', refreshSystemLabReadout);
  window.addEventListener('veta:optics-change', refreshSystemLabReadout);
  window.addEventListener('veta:motion-change', refreshSystemLabReadout);
  window.addEventListener('veta:contrast-change', refreshSystemLabReadout);
  window.addEventListener('veta:transparency-change', refreshSystemLabReadout);

  refreshSystemLabReadout();
}

/* ==========================================================================
   INITIALIZATION & SNAPSHOT EVENT SYNC
   ========================================================================== */

function initV4Tabs() {
  setupPrismDock();
  setupDomainNav();
  setupTetherListeners();
  setupCommandPalette();
  setupFleetTab();
  setupOverviewTab();
  setupKnowledgeTab();
  setupSystemTab();

  window.addEventListener('veta:pipelines-snapshot', (e) => {
    if (e && e.detail) {
      tabsState.pipelineSnapshot = {
        mode: e.detail.mode || 'demo',
        status: e.detail.status || 'ready',
        summary: e.detail.summary || null,
        workspaces: Array.isArray(e.detail.workspaces) ? e.detail.workspaces : FALLBACK_WORKSPACES,
        tasks: Array.isArray(e.detail.tasks) ? e.detail.tasks : [],
        error: e.detail.error || null
      };
      updateTopbarTruthPill();
      renderOverviewFromSnapshot();
      renderFleetAll();
    }
  });

  const initialParams = new URLSearchParams(window.location.search || '');
  const initialQueryTab = String(initialParams.get('tab') || '').toLowerCase();
  const rawHash = String(window.location.hash || '').replace(/^#/, '').toLowerCase();
  const initialRoute = (rawHash && !rawHash.startsWith('figmacapture')) ? rawHash : initialQueryTab;
  if (ENGINE_TAB_ORDER.includes(initialRoute) || initialRoute === 'knowledge') {
    selectTab(initialRoute, { updateHash: false });
  } else if (VETA_DOMAIN_ORDER.includes(initialRoute)) {
    selectVetaDomain(initialRoute, { updateHash: false });
  } else {
    selectVetaDomain('life', { updateHash: false });
  }
  if (initialParams.get('ai') === 'open' && window.__vetaAI && typeof window.__vetaAI.open === 'function') {
    window.__vetaAI.open();
  }
  scheduleStationPrewarm();

  window.__vetaTabs = {
    get activeDomain() {
      return tabsState.activeDomain;
    },
    get activeTab() {
      return tabsState.activeTab;
    },
    selectTab,
    selectVetaDomain,
    renderTethers,
    openCommandPalette,
    closeCommandPalette,
    toggleActiveInspector,
    getState: () => ({
      activeDomain: tabsState.activeDomain,
      activeEngineTab: tabsState.activeEngineTab,
      activeTab: tabsState.activeTab,
      domains: [...VETA_DOMAIN_ORDER],
      tabs: [...ENGINE_TAB_ORDER],
      fleetFilter: tabsState.fleetFilter,
      fleetSimState: tabsState.fleetSimState,
      knowledgeDocId: tabsState.knowledgeDocId
    })
  };
  window.__vetaShell = window.__vetaTabs;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initV4Tabs);
} else {
  initV4Tabs();
}
