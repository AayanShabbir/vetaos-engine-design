/**
 * VetaOS Engine · Unified 6-Tab Shell & Pure-Design Interactivity Controller
 * Coordinates Orbital, Pipelines, Fleet, Overview, Knowledge (Savant Knowledge Sector
 * Design Sample), and System tabs, slim 62px rail, topbar inspector toggle,
 * ⌘K Command Palette, and safe textContent / createElementNS rendering.
 */

const TAB_ORDER = ['orbital', 'pipelines', 'fleet', 'overview', 'knowledge', 'system'];
const SVG_NS_TABS = 'http://www.w3.org/2000/svg';

const TAB_META = {
  orbital: { label: 'Orbital', shortcut: '1', provenance: 'Design Sample', source: 'sample' },
  pipelines: { label: 'Pipelines', shortcut: '2', provenance: 'Design Sample', source: 'demo' },
  fleet: { label: 'Fleet', shortcut: '3', provenance: 'Design Sample', source: 'sample' },
  overview: { label: 'Overview', shortcut: '4', provenance: 'Design Sample', source: 'sample' },
  knowledge: { label: 'Knowledge', shortcut: '5', provenance: 'Design Sample · Savant Knowledge Sector', source: 'preview' },
  system: { label: 'System', shortcut: '6', provenance: 'Design Sample · Optics & Posture', source: 'sample' }
};

const KNOWLEDGE_DOCS = [
  {
    id: 'vetaos-design-system',
    title: 'VetaOS Design System Manual',
    type: 'design-systems',
    typeLabel: 'Design systems',
    tags: ['#liquid-glass', '#wcag-aa', '#optics'],
    links: ['liquid-glass-formula', 'machado-shape-color', 'geist-type-ramp', 'zero-row-blur', 'slim-rail-nav'],
    authority: 'DESIGN-SYSTEM.md',
    scope: 'Canonical 7-section design system & DTCG tokens.json',
    sections: [
      {
        heading: 'Canonical Visual Architecture',
        paragraphs: [
          'VetaOS Engine pairs a persistent 3D Orbital Earth backdrop with Apple Liquid Glass floating chrome and crisp hairline-divided reading plates across all 6 destinations.'
        ],
        bullets: [
          '1:1 DTCG token sync between tokens.json and styles/tokens.css.',
          '62px slim glass navigation rail + 44px floating cockpit topbar.',
          'Honest Design Sample / Simulated disclosure on every synthetic dataset.'
        ]
      }
    ]
  },
  {
    id: 'liquid-glass-formula',
    title: 'Golden Gate Liquid Glass Formula',
    type: 'research',
    typeLabel: 'Research',
    tags: ['#liquid-glass', '#optics'],
    links: ['vetaos-design-system', 'zero-row-blur', 'apple-hig-contrast', 'orbital-earth-disclosure'],
    authority: 'Golden Gate v27 Optics Notes',
    scope: 'Clear (26%), Liquid (40%), Tinted (70%) + reduced-transparency solid fallback',
    sections: [
      {
        heading: 'Three-Preset Optical Translucency',
        paragraphs: [
          'Functional floating shells (rail, topbar, pane containers, inspector frames) use directional specular top rims and darkened outer diffusion shadows over the persistent 3D Earth.'
        ],
        bullets: [
          'Clear (0.26 alpha, 14px blur), Liquid default (0.40 alpha, 20px blur), Tinted (0.70 alpha, 22px blur).',
          'Automatic solid fallback under prefers-reduced-transparency: reduce.',
          'Tier 2 Chromium SVG displacement refraction gated behind accessibility flags.'
        ]
      }
    ]
  },
  {
    id: 'machado-shape-color',
    title: 'Machado-2009 Shape + Color Rule',
    type: 'decisions',
    typeLabel: 'Decisions',
    tags: ['#wcag-aa', '#optics'],
    links: ['vetaos-design-system', 'apple-hig-contrast', 'kahn-dag-ordering'],
    authority: 'VetaOS Design Decisions Log',
    scope: 'Colorblind-safe single-role status vocabulary',
    sections: [
      {
        heading: 'Shape + Glyph + Label Invariant',
        paragraphs: [
          'Machado-2009 deuteranopia/protanopia simulation confirms that hue alone cannot safely distinguish active, attention, error, and healthy states.'
        ],
        bullets: [
          'Blue (●) = interactive / focus / active / running.',
          'Amber (▲) = attention / blocked / stale.',
          'Red (✕) = failed / error (always paired with outlined cross + text label).',
          'Green (✓) = healthy / done / connected.'
        ]
      }
    ]
  },
  {
    id: 'kahn-dag-ordering',
    title: 'Kahn Topological DAG Ordering',
    type: 'specs',
    typeLabel: 'Specs',
    tags: ['#dag-topology', '#provenance'],
    links: ['machado-shape-color', 'zero-row-blur', 'slim-rail-nav'],
    authority: 'Spatial Pipelines Architecture Spec',
    scope: 'Depth-layered topological layout, barycenter edge crossing minimization & critical paths',
    sections: [
      {
        heading: 'Deterministic Dependency Layering',
        paragraphs: [
          'Connected tasks are layered by Kahn topological depth so upstream roots sit left and downstream leaves sit right, connected by 3-layer fiber-optic cubic-Bezier conduits.'
        ],
        bullets: [
          'OR-within-status and AND-across-priority faceted filtering.',
          'Zero-edge workspaces automatically fall back to a stage constellation.',
          'Pointer-capture guard keeps node buttons and controls clickable during canvas pan.'
        ]
      }
    ]
  },
  {
    id: 'loopback-bridge-contract',
    title: 'Loopback Bridge Security Contract',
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
          'All dynamic DOM rendering uses textContent and createElementNS (zero unsafe innerHTML).',
          'Zero external CDN font or asset requests.'
        ]
      }
    ]
  },
  {
    id: 'slim-rail-nav',
    title: 'Single-Source 62px Slim Rail',
    type: 'decisions',
    typeLabel: 'Decisions',
    tags: ['#liquid-glass', '#optics'],
    links: ['vetaos-design-system', 'kahn-dag-ordering', 'geist-type-ramp'],
    authority: 'Shell Layout Decision #15',
    scope: '62px vertical glass rail replacing 96px dock + bottom utility triggers',
    sections: [
      {
        heading: 'One Navigation Authority',
        paragraphs: [
          'Compressing the primary navigation rail to 62px frees horizontal viewport width for dense 3-pane split views while housing ⌘K, glass translucency cycling, and Dark/Light theme controls.'
        ],
        bullets: [
          'Keyboard shortcuts 1–6 switch tabs immediately.',
          'W3C APG vertical tablist arrow-key navigation.',
          'Zero duplicate bottom OS docks or fake macOS menu bars.'
        ]
      }
    ]
  },
  {
    id: 'apple-hig-contrast',
    title: 'Apple HIG Material Contrast Study',
    type: 'research',
    typeLabel: 'Research',
    tags: ['#wcag-aa', '#liquid-glass'],
    links: ['liquid-glass-formula', 'machado-shape-color', 'geist-type-ramp'],
    authority: 'WCAG 2.x Contrast Verification',
    scope: 'Composited glass luminance over sunlit Earth clouds & light daylight surfaces',
    sections: [
      {
        heading: 'Worst-Case Atmospheric Scrim Floors',
        paragraphs: [
          'All text tokens are verified against worst-case composited backdrops (sunlit Earth #4a6584 in Dark mode; cool ocean midtone #9cb0c9 in Light mode) to maintain >= 4.5:1 AA contrast.'
        ],
        bullets: [
          'Dark Liquid primary text: 9.72:1 contrast ratio.',
          'Light Liquid primary text: 11.63:1 contrast ratio.',
          'Non-text borders and focus rings exceed 3.0:1 across both themes.'
        ]
      }
    ]
  },
  {
    id: 'orbital-earth-disclosure',
    title: 'Orbital Earth Anchor Disclosure',
    type: 'notes',
    typeLabel: 'Notes',
    tags: ['#orbital-earth', '#provenance'],
    links: ['liquid-glass-formula', 'loopback-bridge-contract'],
    authority: 'PROVENANCE.md & HARNESS_PROVENANCE',
    scope: 'Illustrative city anchors vs intentionally unmapped local operators',
    sections: [
      {
        heading: 'Honest Geographic Grounding',
        paragraphs: [
          'Cloud harnesses pin to illustrative corporate headquarters or public facility cities, while OpenCode and GrokBot remain intentionally unmapped local/private runtimes.'
        ],
        bullets: [
          'Arcs carry explicit disclosure: Illustrative orbital arc (anchor only — no live traffic).',
          'Earth stays live as an atmospheric backdrop behind all 6 tabs unless toggled off.'
        ]
      }
    ]
  },
  {
    id: 'geist-type-ramp',
    title: 'Geist Dense Cockpit Type Ramp',
    type: 'design-systems',
    typeLabel: 'Design systems',
    tags: ['#wcag-aa', '#optics'],
    links: ['vetaos-design-system', 'slim-rail-nav', 'apple-hig-contrast'],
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
    title: '60fps Zero-Row-Blur Budget',
    type: 'notes',
    typeLabel: 'Notes',
    tags: ['#liquid-glass', '#dag-topology'],
    links: ['vetaos-design-system', 'liquid-glass-formula', 'kahn-dag-ordering'],
    authority: 'Compositor Performance Note',
    scope: 'Two-tier material separation for WebGL & scroll performance',
    sections: [
      {
        heading: 'Functional Layer vs Content Layer',
        paragraphs: [
          'Applying backdrop-filter exclusively to Tier 1 floating shells and keeping Tier 2 dense rows, DAG nodes, and reading plates on translucent solid/frosted plates avoids compositor stall during 3D Earth rotation.'
        ],
        bullets: [
          'Zero backdrop-filter on .dense-row, .harness-row, .fleet-row, .overview-row, or .knowledge-row.',
          'Animations restricted to transform and opacity with 140ms/200ms/280ms damped timing.'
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
  { time: '11:04', harness: 'Claude', action: 'Pure-design 6-tab JS interactivity', duration: '140ms', statusKey: 'blue', glyph: '●' },
  { time: '10:58', harness: 'Codex', action: 'WCAG contrast matrix check', duration: '0.4s', statusKey: 'green', glyph: '✓' },
  { time: '10:42', harness: 'Gemini', action: '1:1 DTCG token sync audit', duration: '0.8s', statusKey: 'green', glyph: '✓' },
  { time: '10:28', harness: 'Perplexity', action: 'HIG liquid glass citation sync', duration: '1.1s', statusKey: 'green', glyph: '✓' },
  { time: '10:15', harness: 'DeepSeek', action: 'Dead shader reference scan', duration: '4m ago', statusKey: 'amber', glyph: '▲' },
  { time: '09:50', harness: 'xAI', action: 'Rig baseline screenshot check', duration: '1.9s', statusKey: 'green', glyph: '✓' },
  { time: '09:34', harness: 'Claude', action: 'Kahn DAG topological layout', duration: '0.6s', statusKey: 'green', glyph: '✓' },
  { time: '09:18', harness: 'Codex', action: 'Loopback host header gate', duration: '0.3s', statusKey: 'green', glyph: '✓' },
  { time: '09:02', harness: 'Gemini', action: 'Slim 62px rail & 44px topbar', duration: '0.5s', statusKey: 'green', glyph: '✓' }
];

const OVERVIEW_SAMPLE_SCHEDULE = [
  { pillClass: 'is-green', pillText: '✓ Done', title: 'p1-design-system · Token & WCAG contract', phase: '15/15' },
  { pillClass: 'is-green', pillText: '✓ Done', title: 'p2-glass-shell · Slim rail & glass CSS', phase: '8/8' },
  { pillClass: 'is-green', pillText: '✓ Done', title: 'p3-dense-tabs · Dense JS interactivity', phase: '9/9' },
  { pillClass: 'is-blue', pillText: '● Active', title: 'p4-verify · Rig visual & DOM audit', phase: 'Phase 4' },
  { pillClass: 'is-neutral', pillText: '○ Queued', title: 'p5-cleanup · Dead shader & ref sweep', phase: 'Phase 5' },
  { pillClass: 'is-neutral', pillText: '○ Next', title: 'Rig capture · 1440 & 1920 matrix', phase: '18 shots' },
  { pillClass: 'is-neutral', pillText: '○ Queued', title: 'WCAG AA · Light & Dark plate check', phase: '>= 4.5:1' },
  { pillClass: 'is-neutral', pillText: '○ Queued', title: 'Baseline SHA · Vetaos.pen hash gate', phase: '10/10' }
];

const FLEET_ROSTER_ROLES = {
  claude: 'Synthesis',
  codex: 'Architecture',
  gemini: 'Multimodal',
  xai: 'Cluster',
  perplexity: 'Grounding',
  deepseek: 'Reasoning',
  opencode: 'Local code',
  grokbot: 'Local ops'
};

const FALLBACK_WORKSPACES = [
  { workspace_id: 'demo-ws-observatory', name: 'Orion Production Pipeline', isOpen: true, taskCount: 7, edgeCount: 10 },
  { workspace_id: 'demo-ws-shader', name: 'Orbital Shader Calibration', isOpen: true, taskCount: 3, edgeCount: 2 },
  { workspace_id: 'demo-ws-inventory', name: 'Unlinked Inventory Sample', isOpen: false, taskCount: 2, edgeCount: 0 },
  { workspace_id: 'demo-ws-empty', name: 'Empty Sandbox Workspace', isOpen: true, taskCount: 0, edgeCount: 0 }
];

const tabsState = {
  activeTab: 'orbital',
  fleetFilter: 'all',
  fleetSimState: 'idle',
  selectedFleetHarnessId: 'claude',
  knowledgeDocId: 'vetaos-design-system',
  knowledgeType: 'all',
  knowledgeTag: null,
  knowledgeQuery: '',
  overviewSortKey: 'edges',
  overviewSortDir: 'desc',
  pipelineSnapshot: {
    mode: 'demo',
    status: 'ready',
    summary: { workspaces_total: 4, workspaces_open: 3, tasks_total: 12, dependency_edges: 10 },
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
    text = 'Design Sample · Offline Preview';
    source = 'offline';
  } else if (tab === 'fleet' && tabsState.fleetSimState !== 'idle') {
    text = `Design Sample · ${SIM_STATE_LABELS[tabsState.fleetSimState] || 'Simulated'}`;
    source = 'sample';
  }

  if (pill) pill.setAttribute('data-source', source);
  if (labelEl) labelEl.textContent = text;
}

function selectTab(tabId, options = {}) {
  const next = TAB_ORDER.includes(tabId) ? tabId : 'orbital';
  tabsState.activeTab = next;

  const shell = document.getElementById('v4-viewport-shell');
  if (shell) shell.setAttribute('data-active-tab', next);

  document.querySelectorAll('#v4-nav-rail [data-v4-tab]').forEach((btn) => {
    const active = btn.getAttribute('data-v4-tab') === next;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
    btn.setAttribute('tabindex', active ? '0' : '-1');
  });

  document.querySelectorAll('#v4-stage-viewport [data-v4-panel]').forEach((panel) => {
    const active = panel.getAttribute('data-v4-panel') === next;
    panel.classList.toggle('is-active', active);
    panel.setAttribute('aria-hidden', String(!active));
    if (active) {
      panel.removeAttribute('inert');
    } else {
      panel.setAttribute('inert', '');
    }
  });

  if (options.updateHash !== false) {
    try {
      const targetHash = `#${next}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    } catch {
      // Ignore hash restrictions
    }
  }

  updateTopbarTruthPill();
  syncTopbarInspectorButton();

  if (next === 'orbital' || next === 'pipelines') {
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
  }

  if (next === 'system') {
    refreshSystemLabReadout();
  }

  window.dispatchEvent(new CustomEvent('veta:tab-change', { detail: { activeTab: next } }));
  return next;
}

function setupNavRail() {
  const rail = document.getElementById('v4-nav-rail');
  if (!rail) return;

  const buttons = Array.from(rail.querySelectorAll('[data-v4-tab]'));
  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      selectTab(btn.getAttribute('data-v4-tab'));
    });

    btn.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        nextIdx = (idx + 1) % buttons.length;
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        nextIdx = (idx - 1 + buttons.length) % buttons.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = buttons.length - 1;
      }

      if (nextIdx !== null) {
        e.preventDefault();
        const targetBtn = buttons[nextIdx];
        targetBtn.focus();
        selectTab(targetBtn.getAttribute('data-v4-tab'));
      }
    });
  });

  const topInspectorBtn = document.getElementById('btn-topbar-inspector');
  if (topInspectorBtn) {
    topInspectorBtn.addEventListener('click', toggleActiveInspector);
  }

  window.addEventListener('veta:inspector-toggle', syncTopbarInspectorButton);

  window.addEventListener('keydown', (e) => {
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

    if (!e.metaKey && !e.ctrlKey && !e.altKey) {
      const num = Number(e.key);
      if (num >= 1 && num <= 6) {
        e.preventDefault();
        selectTab(TAB_ORDER[num - 1]);
      }
    }
  });
}

/* ==========================================================================
   COMMAND PALETTE (<dialog id="command-palette">)
   ========================================================================== */

function buildCommandItems(query) {
  const q = String(query || '').trim().toLowerCase();
  const items = [];

  TAB_ORDER.forEach((tabId) => {
    const meta = TAB_META[tabId];
    items.push({
      id: `tab:${tabId}`,
      title: meta.label,
      subtitle: `Destination · Shortcut ${meta.shortcut}`,
      badge: `Tab ${meta.shortcut}`,
      action: () => selectTab(tabId)
    });
  });

  getHarnessesSafe().forEach((h) => {
    items.push({
      id: `harness:${h.id}`,
      title: h.name,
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
      subtitle: `Design Sample workspace · ${ws.taskCount || 0} tasks · ${ws.edgeCount || 0} edges`,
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
      title: 'Cycle Glass Translucency (Liquid / Tinted / Clear)',
      subtitle: 'Adjust Liquid Glass material opacity & blur',
      badge: 'Optics',
      action: () => {
        if (window.VetaV3Shell && typeof window.VetaV3Shell.cycleGlassMode === 'function') {
          window.VetaV3Shell.cycleGlassMode();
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
      id: 'a11y:motion',
      title: 'Toggle Reduced Motion',
      subtitle: 'Freeze 3D Earth rotation and SVG conduit flow',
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
    .filter((item) => item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q) || item.badge.toLowerCase().includes(q))
    .slice(0, 18);
}

function renderCommandResults() {
  const listEl = document.getElementById('command-palette-results');
  const emptyEl = document.getElementById('command-palette-empty');
  const inputEl = document.getElementById('command-palette-input');
  if (!listEl) return;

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

function getFilteredFleetHarnesses() {
  return getHarnessesSafe().filter((h) => {
    if (tabsState.fleetFilter === 'mapped') return h.mapped;
    if (tabsState.fleetFilter === 'local') return !h.mapped;
    if (tabsState.fleetFilter === 'brand') return Boolean(h.brandSvg);
    return true;
  });
}

function selectFleetHarness(harnessId) {
  tabsState.selectedFleetHarnessId = harnessId;
  if (window.VetaV3Shell && typeof window.VetaV3Shell.selectHarness === 'function') {
    window.VetaV3Shell.selectHarness(harnessId);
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
    btn.className = 'dense-row fleet-row';
    btn.setAttribute('role', 'option');
    btn.setAttribute('data-fleet-harness', h.id);
    btn.setAttribute('aria-selected', String(h.id === tabsState.selectedFleetHarnessId));

    const glyph = document.createElement('span');
    glyph.className = `status-glyph is-${h.statusKey || 'neutral'}`;
    glyph.textContent = h.statusGlyph || '○';

    const name = document.createElement('span');
    name.textContent = h.name;

    const meta = document.createElement('span');
    meta.className = 'dense-meta';
    meta.textContent = FLEET_ROSTER_ROLES[h.id] || h.shortRole.split('&')[0].trim();

    btn.append(glyph, name, meta);
    btn.addEventListener('click', () => selectFleetHarness(h.id));
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function renderFleetTable(harnesses) {
  const wrap = document.getElementById('fleet-table-wrap');
  if (!wrap) return;
  const tbody = wrap.querySelector('tbody');
  if (!tbody) return;
  tbody.replaceChildren();

  harnesses.forEach((h) => {
    const tr = document.createElement('tr');
    tr.className = 'dense-row fleet-row';
    if (h.id === tabsState.selectedFleetHarnessId) tr.classList.add('is-selected');
    tr.setAttribute('data-fleet-harness', h.id);
    tr.setAttribute('tabindex', '0');

    const tdName = document.createElement('td');
    tdName.textContent = h.name;

    const tdRole = document.createElement('td');
    tdRole.textContent = h.shortRole;

    const tdStatus = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `status-pill is-${h.statusKey || 'neutral'}`;
    pill.textContent = `${h.statusGlyph || '○'} ${h.statusLabel || 'Unavailable'}`;
    tdStatus.appendChild(pill);

    const tdTask = document.createElement('td');
    tdTask.textContent = h.sampleTask || '—';

    const tdQueue = document.createElement('td');
    tdQueue.className = 'num-col';
    tdQueue.textContent = String(h.sampleQueue ?? 0);

    const tdCtx = document.createElement('td');
    tdCtx.className = 'num-col';
    tdCtx.textContent = h.sampleContextPct || '0%';

    const tdBeat = document.createElement('td');
    tdBeat.className = 'num-col';
    tdBeat.textContent = h.sampleHeartbeat || '—';

    tr.append(tdName, tdRole, tdStatus, tdTask, tdQueue, tdCtx, tdBeat);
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
    card.className = 'v4-fleet-card';
    card.setAttribute('role', 'option');
    card.setAttribute('data-fleet-harness', h.id);
    card.setAttribute('aria-selected', String(h.id === tabsState.selectedFleetHarnessId));

    const head = document.createElement('div');
    head.className = 'v4-fleet-card-head';

    const orbRing = document.createElement('span');
    orbRing.className = 'v4-fleet-orb-ring';
    orbRing.setAttribute('data-sim-state', tabsState.fleetSimState);
    const orbImg = document.createElement('img');
    orbImg.src = h.orb;
    orbImg.alt = `${h.name} orb`;
    orbImg.width = 40;
    orbImg.height = 40;
    orbRing.appendChild(orbImg);

    const titleWrap = document.createElement('div');
    titleWrap.className = 'v4-fleet-card-title-wrap';
    const name = document.createElement('div');
    name.className = 'v4-fleet-card-name';
    name.textContent = h.name;
    const precisionText = document.createElement('div');
    precisionText.className = 'v4-fleet-card-precision';
    precisionText.textContent = h.precision;
    titleWrap.append(name, precisionText);

    const brand = document.createElement('span');
    brand.className = 'dock-brand-badge v4-fleet-brand';
    brand.setAttribute('aria-hidden', 'true');
    if (h.brandSvg) {
      const icon = document.createElement('img');
      icon.src = h.brandSvg;
      icon.alt = '';
      brand.appendChild(icon);
    } else if (window.VetaV3Shell && typeof window.VetaV3Shell.getBrandSvgFallback === 'function') {
      brand.appendChild(window.VetaV3Shell.getBrandSvgFallback(h.id));
    }
    orbRing.appendChild(brand);

    const coordinate = document.createElement('span');
    coordinate.className = 'v4-fleet-coordinate';
    coordinate.textContent = Number.isFinite(h.lat) ? `${Math.abs(h.lat).toFixed(2)}° ${h.lat < 0 ? 'S' : 'N'}` : 'Local';
    head.append(orbRing, titleWrap, coordinate);

    const role = document.createElement('p');
    role.className = 'v4-fleet-card-role';
    role.textContent = h.role;

    const meta = document.createElement('div');
    meta.className = 'v4-fleet-card-meta';

    const simBadge = document.createElement('span');
    simBadge.className = 'v4-badge is-amber';
    simBadge.textContent = SIM_STATE_LABELS[tabsState.fleetSimState] || 'Idle (Simulated)';

    const geoChip = document.createElement('span');
    geoChip.className = 'v4-fleet-geo-chip';
    geoChip.textContent = h.locationChip;

    meta.append(simBadge, geoChip);
    card.append(head, role, meta);
    card.addEventListener('click', () => selectFleetHarness(h.id));
    grid.appendChild(card);
  });
}

function renderFleetInspector() {
  const harnesses = getHarnessesSafe();
  const h = harnesses.find((item) => item.id === tabsState.selectedFleetHarnessId) || harnesses[0];
  if (!h) return;

  const setTxt = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  setTxt('fleet-insp-name', h.name);
  setTxt('fleet-insp-role', h.role);
  setTxt('fleet-insp-location', h.location);
  setTxt('fleet-insp-coords', h.coords);
  setTxt('fleet-insp-source', `${h.precision} · ${h.source}`);
  setTxt('fleet-insp-sim-state', SIM_STATE_LABELS[tabsState.fleetSimState] || 'Idle (Simulated)');
  setTxt('fleet-insp-tools', `${h.sampleTools || 'read_file · write_file'} (Design Sample)`);
  setTxt('fleet-insp-model-path', h.modelAsset || `./assets/models/${h.id}.glb`);
  setTxt('fleet-insp-orb-path', h.orb);
  setTxt('fleet-insp-telemetry', h.telemetryDetail);

  const orbImg = document.getElementById('fleet-insp-orb-img');
  if (orbImg) {
    orbImg.src = h.orb;
    orbImg.alt = `${h.name} thinking orb`;
  }

  const brandWrap = document.getElementById('fleet-insp-brand-wrap');
  if (brandWrap) {
    brandWrap.replaceChildren();
    if (h.brandSvg) {
      const img = document.createElement('img');
      img.src = h.brandSvg;
      img.alt = '';
      brandWrap.appendChild(img);
    } else if (window.VetaV3Shell && typeof window.VetaV3Shell.getBrandSvgFallback === 'function') {
      brandWrap.appendChild(window.VetaV3Shell.getBrandSvgFallback(h.id));
    }
  }

  const sections = document.querySelector('#fleet-inspector .v4-inspector-sections');
  if (sections) {
    let traceSection = document.getElementById('fleet-insp-trace-well');
    if (!traceSection) {
      traceSection = document.createElement('section');
      traceSection.id = 'fleet-insp-trace-well';
      traceSection.className = 'inspector-well';
      sections.appendChild(traceSection);
    }
    const label = document.createElement('h4');
    label.className = 'inspector-section-label';
    label.textContent = 'Rules & step trace (Design Sample)';

    const rulesP = document.createElement('p');
    rulesP.className = 'inspector-dd is-prose';
    rulesP.textContent = `Rules: ${h.sampleRules || 'Standard cockpit invariants'}`;

    const tracePre = document.createElement('pre');
    tracePre.className = 'pipeline-log-preview';
    tracePre.textContent = (h.sampleTrace || ['No trace lines']).join('\n');

    traceSection.replaceChildren(label, rulesP, tracePre);
  }
}

function renderFleetAll() {
  const harnesses = getFilteredFleetHarnesses();
  if (harnesses.length > 0 && !harnesses.some((h) => h.id === tabsState.selectedFleetHarnessId)) {
    tabsState.selectedFleetHarnessId = harnesses[0].id;
  }
  renderFleetRoster(harnesses);
  renderFleetTable(harnesses);
  renderFleetGrid(harnesses);
  renderFleetInspector();
}

function setupFleetTab() {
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

  window.addEventListener('veta:harness-select', (e) => {
    const id = e.detail?.harness?.id;
    if (id && id !== tabsState.selectedFleetHarnessId) {
      tabsState.selectedFleetHarnessId = id;
      renderFleetAll();
    }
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
  const tasks = Math.max(0, Number(ws.taskCount) || 0);
  const edges = Math.max(0, Number(ws.edgeCount) || 0);
  const add = (tag, attrs) => {
    const el = document.createElementNS(SVG_NS_TABS, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    svg.appendChild(el);
  };
  if (edges > 0) {
    const lines = Math.min(edges, 8);
    for (let i = 0; i < lines; i += 1) {
      const y = 12 + i * 40 / Math.max(1, lines - 1);
      add('path', { d: `M 25 ${y} C 85 ${y}, 155 ${64 - y}, 215 ${64 - y}`, class: 'v4-mini-edge' });
    }
  } else {
    add('ellipse', { cx: 120, cy: 32, rx: 88, ry: 23, class: 'v4-mini-orbit' });
  }
  const dots = Math.min(tasks, 18);
  for (let i = 0; i < dots; i += 1) {
    const angle = 2 * Math.PI * i / Math.max(dots, 1);
    add('circle', { cx: 120 + 88 * Math.cos(angle), cy: 32 + 23 * Math.sin(angle), r: 2.5, class: 'v4-mini-node' });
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
  setText('kpi-sub-tasks', 'Design Sample');
  setText('kpi-val-edges', String(summary.dependency_edges));
  setText('kpi-sub-edges', 'DAG links');
  setText('kpi-val-harnesses', String(getHarnessesSafe().length || 8));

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

        btn.append(title, meta, makeTopologySummary(ws));
        btn.addEventListener('click', () => jumpToPipelineWorkspace(ws.workspace_id));
        strip.appendChild(btn);
      });
    }
  }

  // Panel B: Attention / Blocked Queue
  const queueList = document.querySelector('#overview-status-queue .bento-queue-list');
  if (queueList) {
    const queueItems = [
      { pillClass: 'is-amber', pillText: '▲ Blocked', title: 'Validation & Bridge Security Gate', reason: 'Awaiting DAG Core', wsId: 'demo-ws-observatory', taskId: 'demo-t06' },
      { pillClass: 'is-red', pillText: '✕ Failed', title: 'Legacy V3 Contrast Check', reason: 'Superseded by p1 tokens', wsId: 'demo-ws-observatory', taskId: 'demo-t02' },
      { pillClass: 'is-amber', pillText: '▲ Stale · 4m', title: 'Shader Pass Audit', reason: 'DeepSeek heartbeat stale', wsId: 'demo-ws-shader', taskId: 'demo-s02' },
      { pillClass: 'is-blue', pillText: '● Watch', title: 'Hit-Target 28px Sweep', reason: 'p4-verify gate', wsId: 'demo-ws-observatory', taskId: 'demo-t03' },
      { pillClass: 'is-neutral', pillText: '○ Queued', title: 'Vetaos.pen SHA-256 Gate', reason: '10/10 baseline locked', wsId: 'demo-ws-shader', taskId: 'demo-s01' }
    ];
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
      hName.textContent = r.harness;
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

  // Panel D: 8-Harness Matrix
  const matrixList = document.querySelector('#overview-harness-matrix .bento-matrix-list');
  if (matrixList) {
    matrixList.replaceChildren();
    getHarnessesSafe().forEach((h) => {
      const li = document.createElement('li');
      li.className = 'dense-row overview-row';

      const glyph = document.createElement('span');
      glyph.className = `status-glyph is-${h.statusKey || 'neutral'}`;
      glyph.textContent = h.statusGlyph || '○';

      const name = document.createElement('span');
      name.textContent = h.name;

      const loc = document.createElement('span');
      loc.className = 'dense-meta';
      loc.textContent = h.locationChip.split('·')[0].trim();

      const track = document.createElement('span');
      track.className = 'meter-track';
      const fill = document.createElement('span');
      fill.className = `meter-fill is-w-${h.sampleLoadPct || 0}`;
      fill.style.width = `${h.sampleLoadPct || 0}%`;
      track.appendChild(fill);

      const pct = document.createElement('span');
      pct.className = 'dense-mono';
      pct.textContent = `${h.sampleLoadPct || 0}%`;

      li.append(glyph, name, loc, track, pct);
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
      title.textContent = s.title;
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
   TAB 5: KNOWLEDGE — DESIGN SAMPLE · SAVANT KNOWLEDGE SECTOR
   ========================================================================== */

function getFilteredKnowledgeDocs() {
  const q = tabsState.knowledgeQuery.trim().toLowerCase();
  const list = KNOWLEDGE_DOCS.filter((d) => {
    if (tabsState.knowledgeType !== 'all' && d.type !== tabsState.knowledgeType) return false;
    if (tabsState.knowledgeTag && !d.tags.includes(tabsState.knowledgeTag)) return false;
    if (!q) return true;
    const blob = `${d.title} ${d.typeLabel} ${d.scope} ${d.tags.join(' ')} ${d.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')} ${s.bullets.join(' ')}`).join(' ')}`.toLowerCase();
    return blob.includes(q);
  });
  list.sort((a, b) => b.links.length - a.links.length);
  return list;
}

function selectKnowledgeDoc(docId) {
  tabsState.knowledgeDocId = docId;
  renderKnowledgeAll();
}

function renderKnowledgeTags() {
  const cloud = document.getElementById('knowledge-ws-tags');
  if (!cloud) return;
  const tagSet = new Set();
  KNOWLEDGE_DOCS.forEach((d) => d.tags.forEach((t) => tagSet.add(t)));
  cloud.replaceChildren();

  Array.from(tagSet).forEach((tag) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const active = tabsState.knowledgeTag === tag;
    btn.className = active ? 'v4-badge is-blue' : 'v4-badge is-neutral';
    btn.setAttribute('aria-pressed', String(active));
    btn.setAttribute('data-knowledge-tag', tag);
    btn.textContent = tag;
    btn.addEventListener('click', () => {
      tabsState.knowledgeTag = tabsState.knowledgeTag === tag ? null : tag;
      renderKnowledgeAll();
    });
    cloud.appendChild(btn);
  });
}

function renderKnowledgeGraph(filteredDocs) {
  const container = document.getElementById('knowledge-graph-canvas');
  if (!container) return;
  container.replaceChildren();

  const svg = document.createElementNS(SVG_NS_TABS, 'svg');
  svg.setAttribute('class', 'knowledge-graph-svg');
  svg.setAttribute('viewBox', '0 0 640 240');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Sample Savant concept node-link graph');

  const docs = filteredDocs.length ? filteredDocs : [];
  if (docs.length === 0) {
    container.appendChild(svg);
    return;
  }

  const posMap = new Map();
  const cx = 320;
  const cy = 120;
  docs.forEach((doc, idx) => {
    let x = cx;
    let y = cy;
    if (idx > 0) {
      const ringCount = Math.max(1, docs.length - 1);
      const angle = ((idx - 1) / ringCount) * Math.PI * 2 - Math.PI / 2;
      const rx = idx % 2 === 0 ? 225 : 165;
      const ry = idx % 2 === 0 ? 86 : 68;
      x = Math.round(cx + rx * Math.cos(angle));
      y = Math.round(cy + ry * Math.sin(angle));
    }
    posMap.set(doc.id, { x, y, doc });
  });

  const seenEdges = new Set();
  docs.forEach((doc) => {
    const src = posMap.get(doc.id);
    if (!src) return;
    doc.links.forEach((targetId) => {
      const dst = posMap.get(targetId);
      if (!dst) return;
      const key = [doc.id, targetId].sort().join('--');
      if (seenEdges.has(key)) return;
      seenEdges.add(key);

      const line = document.createElementNS(SVG_NS_TABS, 'line');
      line.setAttribute('class', 'kg-edge');
      line.setAttribute('x1', String(src.x));
      line.setAttribute('y1', String(src.y));
      line.setAttribute('x2', String(dst.x));
      line.setAttribute('y2', String(dst.y));
      svg.appendChild(line);
    });
  });

  docs.forEach((doc) => {
    const pos = posMap.get(doc.id);
    if (!pos) return;
    const linkCount = doc.links.length;
    const radius = Math.min(24, 10 + linkCount * 2);
    const isSelected = doc.id === tabsState.knowledgeDocId;

    const g = document.createElementNS(SVG_NS_TABS, 'g');
    g.setAttribute('class', isSelected ? 'kg-node is-selected' : 'kg-node');
    g.setAttribute('transform', `translate(${pos.x},${pos.y})`);
    g.setAttribute('data-knowledge-node', doc.id);
    g.setAttribute('data-knowledge-title', doc.title);
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-pressed', String(isSelected));
    g.setAttribute('aria-label', `${doc.title} (${linkCount} links)`);

    const circle = document.createElementNS(SVG_NS_TABS, 'circle');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('class', 'kg-node-circle');

    const label = document.createElementNS(SVG_NS_TABS, 'text');
    label.setAttribute('y', String(radius + 14));
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('class', 'kg-node-label');
    const shortTitle = doc.title.length > 17 ? `${doc.title.slice(0, 15)}…` : doc.title;
    label.textContent = `${shortTitle} (${linkCount})`;

    g.append(circle, label);
    g.addEventListener('click', () => selectKnowledgeDoc(doc.id));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectKnowledgeDoc(doc.id);
      }
    });
    svg.appendChild(g);
  });

  container.appendChild(svg);
}

function renderKnowledgeDocs() {
  const tabsEl = document.getElementById('knowledge-doc-tabs');
  const listEl = document.getElementById('knowledge-list');
  const bodyEl = document.getElementById('knowledge-article-body');
  const backlinksEl = document.getElementById('knowledge-backlinks');
  const authEl = document.getElementById('knowledge-meta-authority');
  const scopeEl = document.getElementById('knowledge-meta-scope');
  const syncEl = document.getElementById('knowledge-meta-sync');
  const readerBadge = document.querySelector('#knowledge-reader .panel-header .v4-badge');

  const filteredDocs = getFilteredKnowledgeDocs();

  if (tabsEl) {
    tabsEl.replaceChildren();
    filteredDocs.slice(0, 5).forEach((doc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'obs-btn obs-btn-pill';
      const active = doc.id === tabsState.knowledgeDocId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(active));
      btn.textContent = doc.title;
      btn.addEventListener('click', () => selectKnowledgeDoc(doc.id));
      tabsEl.appendChild(btn);
    });
  }

  if (listEl) {
    listEl.replaceChildren();
    if (filteredDocs.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'pipeline-list-state';
      empty.textContent = 'No Savant Design Sample entity matches the active query or filter.';
      listEl.appendChild(empty);
    } else {
      if (!filteredDocs.some((d) => d.id === tabsState.knowledgeDocId)) {
        tabsState.knowledgeDocId = filteredDocs[0].id;
      }
      filteredDocs.forEach((doc) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dense-row knowledge-row';
        const active = doc.id === tabsState.knowledgeDocId;
        if (active) btn.classList.add('is-selected');
        btn.setAttribute('data-knowledge-doc', doc.id);
        btn.setAttribute('aria-pressed', String(active));

        const glyph = document.createElement('span');
        glyph.className = doc.type === 'decisions' ? 'status-glyph is-amber' : doc.type === 'research' ? 'status-glyph is-green' : 'status-glyph is-blue';
        glyph.textContent = doc.type === 'decisions' ? '▲' : doc.type === 'research' ? '✓' : '●';

        const title = document.createElement('span');
        title.className = 'queue-title';
        title.textContent = doc.title;

        const meta = document.createElement('span');
        meta.className = 'dense-meta';
        meta.textContent = `${doc.typeLabel} · ${doc.links.length} links`;

        btn.append(glyph, title, meta);
        btn.addEventListener('click', () => selectKnowledgeDoc(doc.id));
        listEl.appendChild(btn);
      });
    }
  }

  renderKnowledgeGraph(filteredDocs);

  if (!bodyEl) return;
  bodyEl.replaceChildren();
  if (filteredDocs.length === 0) {
    const p = document.createElement('p');
    p.textContent = 'No architectural document matches that query.';
    bodyEl.appendChild(p);
    if (backlinksEl) backlinksEl.replaceChildren();
    return;
  }

  const activeDoc = filteredDocs.find((d) => d.id === tabsState.knowledgeDocId) || filteredDocs[0];
  if (readerBadge) readerBadge.textContent = activeDoc.typeLabel;
  if (authEl) authEl.textContent = activeDoc.authority;
  if (scopeEl) scopeEl.textContent = activeDoc.scope;
  if (syncEl) syncEl.textContent = `Design Sample · ${activeDoc.tags.join(' ')}`;

  const mainTitle = document.createElement('h2');
  mainTitle.textContent = activeDoc.title;
  bodyEl.appendChild(mainTitle);

  activeDoc.sections.forEach((sec) => {
    const h3 = document.createElement('h3');
    h3.className = 'inspector-section-label';
    h3.textContent = sec.heading;
    bodyEl.appendChild(h3);

    sec.paragraphs.forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      bodyEl.appendChild(p);
    });

    if (sec.bullets && sec.bullets.length > 0) {
      const ul = document.createElement('ul');
      sec.bullets.forEach((b) => {
        const li = document.createElement('li');
        li.textContent = b;
        ul.appendChild(li);
      });
      bodyEl.appendChild(ul);
    }
  });

  if (backlinksEl) {
    backlinksEl.replaceChildren();
    activeDoc.links.forEach((linkId) => {
      const target = KNOWLEDGE_DOCS.find((d) => d.id === linkId);
      if (!target) return;
      const li = document.createElement('li');
      li.className = 'dense-row knowledge-row';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'obs-btn obs-btn-ghost pipeline-dep-link';
      const left = document.createElement('span');
      left.textContent = `${target.type === 'decisions' ? '▲' : '●'} ${target.title}`;
      const right = document.createElement('span');
      right.className = 'dense-meta';
      right.textContent = target.typeLabel;
      btn.append(left, right);
      btn.addEventListener('click', () => {
        tabsState.knowledgeType = 'all';
        tabsState.knowledgeTag = null;
        document.querySelectorAll('[data-knowledge-type]').forEach((b) => {
          const isAll = b.getAttribute('data-knowledge-type') === 'all';
          b.classList.toggle('is-active', isAll);
          b.setAttribute('aria-pressed', String(isAll));
        });
        selectKnowledgeDoc(target.id);
      });
      li.appendChild(btn);
      backlinksEl.appendChild(li);
    });
  }
}

function renderKnowledgeSectorSummary() {
  const countsEl = document.getElementById('knowledge-sector-counts');
  const hubsEl = document.getElementById('knowledge-hub-list');
  if (countsEl) {
    const types = [
      { key: 'specs', label: 'Specs' },
      { key: 'decisions', label: 'Decisions' },
      { key: 'design-systems', label: 'Design Systems' },
      { key: 'research', label: 'Research' },
      { key: 'notes', label: 'Notes' }
    ];
    countsEl.replaceChildren();
    types.forEach((t) => {
      const li = document.createElement('li');
      li.className = 'knowledge-sector-count-row';
      const lbl = document.createElement('span');
      lbl.textContent = t.label;
      const num = document.createElement('span');
      num.className = 'knowledge-sector-count-num';
      num.textContent = String(KNOWLEDGE_DOCS.filter((d) => d.type === t.key).length);
      li.append(lbl, num);
      countsEl.appendChild(li);
    });
  }

  if (hubsEl) {
    hubsEl.replaceChildren();
    const hubs = [...KNOWLEDGE_DOCS].sort((a, b) => b.links.length - a.links.length).slice(0, 3);
    hubs.forEach((doc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'obs-btn obs-btn-ghost knowledge-hub-btn';
      btn.setAttribute('data-knowledge-hub', doc.id);
      const title = document.createElement('span');
      title.textContent = `${doc.type === 'decisions' ? '▲' : doc.type === 'research' ? '✓' : '●'} ${doc.title}`;
      const count = document.createElement('span');
      count.className = 'dense-meta';
      count.textContent = String(doc.links.length);
      btn.append(title, count);
      btn.addEventListener('click', () => {
        tabsState.knowledgeType = 'all';
        tabsState.knowledgeTag = null;
        document.querySelectorAll('[data-knowledge-type]').forEach((b) => {
          const isAll = b.getAttribute('data-knowledge-type') === 'all';
          b.classList.toggle('is-active', isAll);
          b.setAttribute('aria-pressed', String(isAll));
        });
        selectKnowledgeDoc(doc.id);
      });
      hubsEl.appendChild(btn);
    });
  }
}

function renderKnowledgeAll() {
  renderKnowledgeTags();
  renderKnowledgeSectorSummary();
  renderKnowledgeDocs();
}

function setupKnowledgeTab() {
  const input = document.getElementById('knowledge-search-input');
  if (input) {
    input.addEventListener('input', () => {
      tabsState.knowledgeQuery = input.value;
      renderKnowledgeAll();
    });
  }

  document.querySelectorAll('[data-knowledge-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      tabsState.knowledgeType = btn.getAttribute('data-knowledge-type') || 'all';
      document.querySelectorAll('[data-knowledge-type]').forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      renderKnowledgeAll();
    });
  });

  renderKnowledgeAll();
}

/* ==========================================================================
   TAB 6: SYSTEM — OPTICS STUDIO, LIVE TOKEN BOARD & LOCAL POSTURE CHECKS
   ========================================================================== */

const TOKEN_FALLBACKS = {
  dark: {
    void: '#05070c',
    blue: '#0091ff',
    amber: '#ff9220',
    glass: { clear: 'rgba(6, 9, 15, 0.26)', liquid: 'rgba(8, 12, 20, 0.40)', tinted: 'rgba(8, 12, 20, 0.70)' },
    wcag: {
      clear: '8.30:1 Dark Clear / 5.40:1 secondary (Pass >= 4.5:1)',
      liquid: '9.72:1 Dark Liquid / 6.45:1 secondary (Pass >= 4.5:1)',
      tinted: '13.40:1 Dark Tinted / 9.10:1 secondary (Pass >= 4.5:1)'
    }
  },
  light: {
    void: '#e8eff8',
    blue: '#0066cc',
    amber: '#b85600',
    glass: { clear: 'rgba(248, 250, 253, 0.26)', liquid: 'rgba(246, 249, 253, 0.40)', tinted: 'rgba(246, 249, 253, 0.70)' },
    wcag: {
      clear: '10.10:1 Light Clear / 6.80:1 secondary (Pass >= 4.5:1)',
      liquid: '11.63:1 Light Liquid / 7.90:1 secondary (Pass >= 4.5:1)',
      tinted: '14.20:1 Light Tinted / 10.10:1 secondary (Pass >= 4.5:1)'
    }
  }
};

function refreshSystemLabReadout() {
  const shellState = window.VetaV3Shell && window.VetaV3Shell.getState ? window.VetaV3Shell.getState() : null;
  const tier = shellState ? shellState.glassTier : 'Tier 1 · CSS Frosted + Specular';
  const glassMode = (shellState && shellState.glassMode) || document.documentElement.getAttribute('data-glass') || 'liquid';
  const theme = (shellState && shellState.theme) || document.documentElement.getAttribute('data-theme') || 'dark';
  const highContrast = Boolean(shellState && shellState.highContrast);
  const reduceTransparency = Boolean(shellState && shellState.reduceTransparency);

  const glassLabel = glassMode.charAt(0).toUpperCase() + glassMode.slice(1);
  const glassPct = glassMode === 'clear' ? '26%' : glassMode === 'tinted' ? '70%' : '40%';

  const tierBadge = document.getElementById('system-tier-badge');
  const tierReadout = document.getElementById('system-render-tier-readout');
  const wcagReadout = document.getElementById('system-wcag-primary');
  const surfaceReadout = document.getElementById('system-glass-surface-readout');
  if (tierBadge) tierBadge.textContent = `${glassLabel} · ${glassPct} Glass`;
  if (tierReadout) tierReadout.textContent = tier;
  if (surfaceReadout) surfaceReadout.textContent = `${glassLabel} · ${glassPct} · ${theme === 'light' ? 'Light' : 'Dark'}`;

  const themeTable = TOKEN_FALLBACKS[theme === 'light' ? 'light' : 'dark'];
  if (wcagReadout) {
    if (highContrast) {
      wcagReadout.textContent = `18.50:1 ${theme === 'light' ? 'Light' : 'Dark'} High Contrast (Pass >= 4.5:1)`;
    } else if (reduceTransparency) {
      wcagReadout.textContent = `16.80:1 ${theme === 'light' ? 'Light' : 'Dark'} Solid Fallback (Pass >= 4.5:1)`;
    } else {
      wcagReadout.textContent = themeTable.wcag[glassMode] || themeTable.wcag.liquid;
    }
  }

  const cs = typeof getComputedStyle === 'function' ? getComputedStyle(document.documentElement) : null;
  const readCssVar = (name, fb) => {
    const val = cs && cs.getPropertyValue ? cs.getPropertyValue(name).trim() : '';
    return val || fb;
  };

  const bgVoidEl = document.getElementById('token-val-bg-void');
  if (bgVoidEl) bgVoidEl.textContent = readCssVar('--bg-void', themeTable.void);

  const glassBgEl = document.getElementById('token-val-glass-bg');
  if (glassBgEl) glassBgEl.textContent = readCssVar('--glass-liquid-bg', themeTable.glass[glassMode] || themeTable.glass.liquid);

  const blue = readCssVar('--apple-blue', themeTable.blue);
  const amber = readCssVar('--apple-amber', themeTable.amber);
  const accentsEl = document.getElementById('token-val-accents');
  if (accentsEl) accentsEl.textContent = `${blue} / ${amber}`;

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
    atEl.textContent = `Design Sample · Checked ${new Date().toISOString().replace('T', ' ').slice(0, 19)} UTC`;
  }
  if (webglEl) {
    const engState = window.__vetaEngine && window.__vetaEngine.getState ? window.__vetaEngine.getState() : null;
    if (engState && engState.mode === 'webgl') {
      webglEl.textContent = 'WebGL active (3D Orbital Earth)';
    } else if (engState && engState.mode === 'fallback') {
      webglEl.textContent = '2D SVG Fallback active';
    } else {
      webglEl.textContent = 'Static / Headless shell (Design Sample)';
    }
  }
}

function setupSystemTab() {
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
  setupNavRail();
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
    }
  });

  const initialHash = String(window.location.hash || '').replace(/^#/, '').toLowerCase();
  const startTab = TAB_ORDER.includes(initialHash) ? initialHash : 'orbital';
  selectTab(startTab, { updateHash: false });

  window.__vetaTabs = {
    get activeTab() {
      return tabsState.activeTab;
    },
    selectTab,
    openCommandPalette,
    closeCommandPalette,
    toggleActiveInspector,
    getState: () => ({
      activeTab: tabsState.activeTab,
      tabs: [...TAB_ORDER],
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
