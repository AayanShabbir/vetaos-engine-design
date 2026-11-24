/**
 * VetaOS V4 · Concept A Unified 6-Tab Shell & Command Palette Controller
 * Coordinates Orbital, Pipelines, Fleet, Overview, Knowledge, and System tabs,
 * W3C APG vertical capsule navigation rail, ⌘K Command Palette <dialog>,
 * Fleet 5-state preview, Overview bento truth metrics, Knowledge reader,
 * and System optical/health diagnostics.
 */

const TAB_ORDER = ['orbital', 'pipelines', 'fleet', 'overview', 'knowledge', 'system'];

const TAB_META = {
  orbital: { label: 'Orbital', shortcut: '1', provenance: 'Manifest · Static', source: 'manifest' },
  pipelines: { label: 'Pipelines', shortcut: '2', provenance: 'Live · Savant snapshot', source: 'live' },
  fleet: { label: 'Fleet', shortcut: '3', provenance: 'Manifest · Static', source: 'manifest' },
  overview: { label: 'Overview', shortcut: '4', provenance: 'Live · Savant snapshot', source: 'live' },
  knowledge: { label: 'Knowledge', shortcut: '5', provenance: 'Preview · Read-only', source: 'preview' },
  system: { label: 'System', shortcut: '6', provenance: 'Live · /api/health', source: 'live' }
};

const KNOWLEDGE_DOCS = [
  {
    id: 'unified-design',
    title: 'VetaOS Unified Design System',
    authority: 'VETAOS-UNIFIED-DESIGN-SYSTEM.md',
    scope: 'Viewport-locked 6-tab spatial shell & provenance matrix',
    sections: [
      {
        heading: 'One OS, Six Real Destinations',
        paragraphs: [
          'VetaOS V4 replaces stitched multi-page layouts with one viewport-locked spatial operating system. Orbital, Pipelines, Fleet, Overview, Knowledge, and System share one atmospheric field, one floating capsule navigation rail, and one suspended top-right command ornament.'
        ],
        bullets: [
          'Single source of truth navigation inside #v4-nav-rail (zero duplicate header links or bottom OS docks).',
          'Shared collapsible right inspector drawer across Orbital, Pipelines, and Fleet.',
          'Radical data truthfulness: live counts strictly trace to /api/savant/snapshot and /api/health.'
        ]
      }
    ]
  },
  {
    id: 'liquid-glass',
    title: 'Apple HIG Liquid Glass Optics',
    authority: 'styles/tokens.css & Apple HIG Materials',
    scope: 'Two-tier material separation & 0.72 contrast scrim law',
    sections: [
      {
        heading: 'Tier 1 Floating Chrome vs Tier 2 Calm Content',
        paragraphs: [
          'Liquid Glass is reserved exclusively for floating navigation, command ornaments, canvas utility pills, and the outer shell of the right inspector drawer. Inner content cards, roster rows, reading panes, and topological DAG nodes use calm Tier 2 surfaces with zero backdrop-filter so text contrast remains crisp and canvas panning stays at 60fps.'
        ],
        bullets: [
          '0.72 obsidian dimming scrim guarantees >= 4.5:1 WCAG AA contrast even over sunlit Earth clouds.',
          'Three-tier browser strategy: Tier 2 Chromium SVG refraction (.is-refracting), Tier 1 CSS frosted + specular, and Tier 0 solid accessible fallback.',
          'Zero raw hex/rgb literals in styles/engine.css; zero magenta or purple chrome.'
        ]
      }
    ]
  },
  {
    id: 'bridge-security',
    title: 'Savant Bridge Security Contract',
    authority: 'server.py (Loopback Read-Only Bridge)',
    scope: 'Same-origin /api/savant/snapshot & /api/health',
    sections: [
      {
        heading: 'Strict Credential & Origin Isolation',
        paragraphs: [
          'Client JavaScript communicates strictly with same-origin /api/savant/snapshot and /api/health endpoints. Upstream Savant ports and API credentials remain strictly server-side inside the Python loopback server.'
        ],
        bullets: [
          'Server binds exclusively to 127.0.0.1, localhost, or ::1.',
          'Only GET and HEAD methods are permitted; POST/PUT/DELETE/PATCH return 405 Method Not Allowed.',
          'All workspace and task strings are rendered via textContent DOM APIs without unescaped innerHTML.'
        ]
      }
    ]
  },
  {
    id: 'harness-manifest',
    title: 'Harness Provenance Manifest',
    authority: 'js/v3-shell.js HARNESS_PROVENANCE',
    scope: '8 configured harnesses (6 mapped · 2 local)',
    sections: [
      {
        heading: 'Grounded Locations & Honest Telemetry Boundaries',
        paragraphs: [
          'Six cloud/cluster harnesses (Claude, Codex, Gemini, xAI, Perplexity, DeepSeek) anchor to public corporate headquarters or announced data centers. Two local operators (OpenCode, GrokBot) remain intentionally unmapped.'
        ],
        bullets: [
          'Orbital arcs carry the explicit disclosure: Illustrative orbital arc (anchor only — no live traffic).',
          'Live telemetry collectors are not wired on Savant; runtime fields truthfully report Unavailable.',
          'Fleet 5-state orb previews (Idle, Listening, Thinking, Tool-Use, Focused) carry Contract · Simulated labeling.'
        ]
      }
    ]
  }
];

const SIM_STATE_LABELS = {
  idle: 'Idle (Contract · Simulated)',
  listening: 'Listening (Contract · Simulated)',
  thinking: 'Thinking (Contract · Simulated)',
  'tool-use': 'Tool-Use (Contract · Simulated)',
  focused: 'Focused (Contract · Simulated)'
};

const tabsState = {
  activeTab: 'orbital',
  fleetFilter: 'all',
  fleetSimState: 'idle',
  selectedFleetHarnessId: 'claude',
  knowledgeDocId: 'unified-design',
  knowledgeQuery: '',
  health: {
    status: 'checking', // 'ok' | 'offline' | 'checking'
    latencyMs: null,
    checkedAt: null
  },
  pipelineSnapshot: {
    mode: 'live',
    status: 'loading',
    summary: null,
    workspaces: [],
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

function updateTopbarTruthPill() {
  const pill = document.getElementById('data-provenance-pill');
  const tabNameEl = document.getElementById('v4-active-tab-name');
  const labelEl = document.getElementById('v4-provenance-label');
  const tab = tabsState.activeTab;
  const meta = TAB_META[tab] || TAB_META.orbital;

  if (tabNameEl) tabNameEl.textContent = meta.label;

  let text = meta.provenance;
  let source = meta.source;

  if (tab === 'pipelines') {
    if (tabsState.pipelineSnapshot.mode === 'demo') {
      text = 'Simulated · Demo';
      source = 'demo';
    } else if (tabsState.pipelineSnapshot.status === 'error') {
      text = 'Offline · Bridge unreachable';
      source = 'offline';
    } else if (tabsState.pipelineSnapshot.status === 'loading') {
      text = 'Loading · /api/savant/snapshot';
      source = 'readonly';
    } else {
      text = 'Live · Savant snapshot';
      source = 'live';
    }
  } else if (tab === 'overview') {
    if (tabsState.pipelineSnapshot.status === 'error') {
      text = 'Offline · Snapshot + Static manifest';
      source = 'offline';
    } else {
      text = 'Live · Snapshot + Static manifest';
      source = 'live';
    }
  } else if (tab === 'system') {
    if (tabsState.health.status === 'offline') {
      text = 'Offline · /api/health';
      source = 'offline';
    } else if (tabsState.health.status === 'ok') {
      text = 'Live · /api/health';
      source = 'live';
    } else {
      text = 'Checking · /api/health';
      source = 'readonly';
    }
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

  // Global keyboard shortcuts (1-6 tab jump, Cmd/Ctrl+K command palette)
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
        const targetTab = TAB_ORDER[num - 1];
        selectTab(targetTab);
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
        renderFleetGrid();
        renderFleetInspector();
        selectTab('orbital');
      }
    });
  });

  const workspaces = tabsState.pipelineSnapshot.workspaces || [];
  workspaces.slice(0, 20).forEach((ws) => {
    items.push({
      id: `ws:${ws.workspace_id}`,
      title: ws.name || ws.workspace_id,
      subtitle: `Savant workspace · ${ws.taskCount || 0} tasks · ${ws.edgeCount || 0} edges`,
      badge: 'Pipelines',
      action: () => {
        selectTab('pipelines');
        if (window.__vetaPipelines && typeof window.__vetaPipelines.selectWorkspace === 'function') {
          window.__vetaPipelines.selectWorkspace(ws.workspace_id);
        }
      }
    });
  });

  items.push(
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
      subtitle: 'Opaque obsidian surfaces & pure white focus rings',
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
    .slice(0, 16);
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

  listEl.innerHTML = '';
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
  const closeBtn = document.getElementById('command-palette-close');
  const dialog = document.getElementById('command-palette');
  const input = document.getElementById('command-palette-input');

  if (trigger) trigger.addEventListener('click', openCommandPalette);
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
   TAB 3: FLEET — APPLE HD HARNESS GALLERY & 5-STATE PREVIEW
   ========================================================================== */

function renderFleetGrid() {
  const grid = document.getElementById('fleet-grid');
  if (!grid) return;

  const harnesses = getHarnessesSafe().filter((h) => {
    if (tabsState.fleetFilter === 'mapped') return h.mapped;
    if (tabsState.fleetFilter === 'local') return !h.mapped;
    if (tabsState.fleetFilter === 'brand') return Boolean(h.brandSvg);
    return true;
  });

  grid.innerHTML = '';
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
    } else if (window.VetaV3Shell) {
      brand.innerHTML = window.VetaV3Shell.getBrandSvgFallback(h.id);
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

    const telBadge = document.createElement('span');
    telBadge.className = 'v4-badge is-neutral';
    telBadge.textContent = 'Telemetry: Unavailable';

    const geoChip = document.createElement('span');
    geoChip.className = 'v4-fleet-geo-chip';
    geoChip.textContent = h.locationChip;

    meta.append(telBadge, geoChip);
    card.append(head, role, meta);

    card.addEventListener('click', () => {
      tabsState.selectedFleetHarnessId = h.id;
      if (window.VetaV3Shell && typeof window.VetaV3Shell.selectHarness === 'function') {
        window.VetaV3Shell.selectHarness(h.id);
      }
      renderFleetGrid();
      renderFleetInspector();
    });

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
  setTxt('fleet-insp-sim-state', SIM_STATE_LABELS[tabsState.fleetSimState] || 'Idle');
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
    brandWrap.innerHTML = '';
    if (h.brandSvg) {
      const img = document.createElement('img');
      img.src = h.brandSvg;
      img.alt = '';
      brandWrap.appendChild(img);
    } else if (window.VetaV3Shell && typeof window.VetaV3Shell.getBrandSvgFallback === 'function') {
      brandWrap.innerHTML = window.VetaV3Shell.getBrandSvgFallback(h.id);
    }
  }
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
      renderFleetGrid();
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
      renderFleetGrid();
      renderFleetInspector();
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
    if (id) {
      tabsState.selectedFleetHarnessId = id;
      renderFleetGrid();
      renderFleetInspector();
    }
  });

  renderFleetGrid();
  renderFleetInspector();
}

/* ==========================================================================
   TAB 4: OVERVIEW — TRUTHFUL BENTO & WORKSPACE TOPOLOGY STRIP
   ========================================================================== */

function makeTopologySummary(ws) {
  // Counts are aggregated: this is a symbolic summary, not actual dependency connectivity.
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 240 64');
  svg.setAttribute('class', 'v4-mini-topology');
  svg.setAttribute('aria-hidden', 'true');
  const tasks = Math.max(0, Number(ws.taskCount) || 0);
  const edges = Math.max(0, Number(ws.edgeCount) || 0);
  const add = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    svg.appendChild(el);
  };
  if (edges > 0) {
    const lines = Math.min(edges, 8);
    for (let i = 0; i < lines; i += 1) {
      const y = 12 + i * 40 / Math.max(1, lines - 1);
      add('path', { d: `M 25 ${y} C 85 ${y}, 155 ${64-y}, 215 ${64-y}`, class: 'v4-mini-edge' });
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

function renderOverviewFromSnapshot() {
  const snap = tabsState.pipelineSnapshot;
  const bridgePill = document.getElementById('overview-bridge-pill');
  const bridgeText = document.getElementById('overview-bridge-text');
  const retryBtn = document.getElementById('btn-overview-retry');

  const setKpi = (valId, subId, badgeId, val, sub, badgeText, badgeCls) => {
    const valEl = document.getElementById(valId);
    const subEl = document.getElementById(subId);
    const badgeEl = document.getElementById(badgeId);
    if (valEl) valEl.textContent = val;
    if (subEl) subEl.textContent = sub;
    if (badgeEl) {
      badgeEl.className = `v4-badge ${snap.mode === 'demo' && badgeCls === 'is-live' ? 'is-amber' : badgeCls}`;
      badgeEl.textContent = snap.mode === 'demo' && badgeText === 'Live · Snapshot' ? 'Simulated · Demo' : badgeText;
    }
  };

  if (snap.status === 'ready' && snap.summary) {
    if (bridgePill) bridgePill.className = snap.mode === 'demo' ? 'v4-badge is-amber' : 'v4-badge is-live';
    if (bridgeText) bridgeText.textContent = snap.mode === 'demo' ? 'Simulated demo · not live snapshot' : 'Connected to /api/savant/snapshot';
    if (retryBtn) retryBtn.hidden = true;

    setKpi(
      'kpi-val-workspaces',
      'kpi-sub-workspaces',
      'kpi-badge-workspaces',
      String(snap.summary.workspaces_total ?? '—'),
      `${snap.summary.workspaces_open ?? 0} open metadata`,
      'Live · Snapshot',
      'is-live'
    );
    setKpi(
      'kpi-val-tasks',
      'kpi-sub-tasks',
      'kpi-badge-tasks',
      String(snap.summary.tasks_total ?? '—'),
      'Read-only Savant task metadata',
      'Live · Snapshot',
      'is-live'
    );
    setKpi(
      'kpi-val-edges',
      'kpi-sub-edges',
      'kpi-badge-edges',
      String(snap.summary.dependency_edges ?? '—'),
      'Recorded depends_on links',
      'Live · Snapshot',
      'is-live'
    );
  } else if (snap.status === 'error') {
    if (bridgePill) bridgePill.className = 'v4-badge is-error';
    if (bridgeText) bridgeText.textContent = 'Bridge Offline — /api/savant/snapshot unreachable';
    if (retryBtn) retryBtn.hidden = false;

    setKpi('kpi-val-workspaces', 'kpi-sub-workspaces', 'kpi-badge-workspaces', '—', 'Snapshot offline', 'Offline', 'is-error');
    setKpi('kpi-val-tasks', 'kpi-sub-tasks', 'kpi-badge-tasks', '—', 'Snapshot offline', 'Offline', 'is-error');
    setKpi('kpi-val-edges', 'kpi-sub-edges', 'kpi-badge-edges', '—', 'Snapshot offline', 'Offline', 'is-error');
  }

  // Panoramic Active Topology Strip
  const strip = document.getElementById('overview-topology-strip');
  const topBadge = document.getElementById('overview-topology-badge');
  if (!strip) return;
  strip.innerHTML = '';
  const existingNote = document.getElementById('overview-topology-note');
  if (existingNote) existingNote.hidden = true;

  if (snap.status === 'error') {
    if (topBadge) {
      topBadge.className = 'v4-badge is-error';
      topBadge.textContent = 'Offline';
    }
    const p = document.createElement('p');
    p.className = 'v4-kpi-sub';
    p.textContent = 'Savant snapshot bridge is offline. Retry snapshot or preview Simulated demo inside Pipelines.';
    strip.appendChild(p);
    return;
  }

  if (topBadge) {
    topBadge.className = snap.mode === 'demo' ? 'v4-badge is-amber' : 'v4-badge is-live';
    topBadge.textContent = snap.mode === 'demo' ? 'Simulated · Demo' : 'Live · Snapshot';
  }

  const openWs = (snap.workspaces || []).filter((w) => w.isOpen);
  const topWs = [...openWs].sort((a, b) => (b.edgeCount || 0) - (a.edgeCount || 0)).slice(0, 6);
  const note = document.getElementById('overview-topology-note');
  if (note) {
    note.hidden = openWs.length <= 6 || snap.status !== 'ready';
    note.textContent = `Showing top 6 of ${openWs.length} open workspaces by edge count · View all in Pipelines →`;
    note.onclick = () => selectTab('pipelines');
  }
  if (topWs.length === 0) {
    const p = document.createElement('p');
    p.className = 'v4-kpi-sub';
    p.textContent = snap.status === 'loading' ? 'Loading Savant workspaces…' : 'No open workspaces returned in snapshot.';
    strip.appendChild(p);
    return;
  }

  topWs.forEach((ws) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'v4-topology-node-btn';

    const title = document.createElement('span');
    title.className = 'v4-topology-node-title';
    title.textContent = ws.name || ws.workspace_id;

    const meta = document.createElement('span');
    meta.className = 'v4-topology-node-meta';
    const taskCount = ws.taskCount || 0;
    const edgeCount = ws.edgeCount || 0;
    meta.textContent = `${taskCount} ${taskCount === 1 ? 'task' : 'tasks'} · ${edgeCount} ${edgeCount === 1 ? 'edge' : 'edges'}`;

    const badge = document.createElement('span');
    badge.className = ws.edgeCount > 0 ? 'v4-badge is-amber' : 'v4-badge is-neutral';
    badge.textContent = ws.edgeCount > 0 ? 'Dependency DAG' : 'Status Constellation';

    btn.append(title, meta, makeTopologySummary(ws), badge);
    btn.addEventListener('click', () => {
      selectTab('pipelines');
      if (window.__vetaPipelines && typeof window.__vetaPipelines.selectWorkspace === 'function') {
        window.__vetaPipelines.setMode('live');
        window.__vetaPipelines.selectWorkspace(ws.workspace_id);
      }
    });
    strip.appendChild(btn);
  });
}

function setupOverviewTab() {
  const orbBtn = document.getElementById('btn-overview-orbital');
  if (orbBtn) orbBtn.addEventListener('click', () => selectTab('orbital'));

  const pipeBtn = document.getElementById('btn-overview-pipelines');
  if (pipeBtn) pipeBtn.addEventListener('click', () => selectTab('pipelines'));

  const cmdBtn = document.getElementById('btn-overview-cmd');
  if (cmdBtn) cmdBtn.addEventListener('click', openCommandPalette);

  const retryBtn = document.getElementById('btn-overview-retry');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      if (window.__vetaPipelines && typeof window.__vetaPipelines.refresh === 'function') {
        window.__vetaPipelines.refresh();
      }
    });
  }

  renderOverviewFromSnapshot();
}

/* ==========================================================================
   TAB 5: KNOWLEDGE — ARCHITECTURAL READER (PREVIEW · READ-ONLY)
   ========================================================================== */

function renderKnowledgeDocs() {
  const tabsEl = document.getElementById('knowledge-doc-tabs');
  const bodyEl = document.getElementById('knowledge-article-body');
  const authEl = document.getElementById('knowledge-meta-authority');
  const scopeEl = document.getElementById('knowledge-meta-scope');
  if (!tabsEl || !bodyEl) return;

  const q = tabsState.knowledgeQuery.trim().toLowerCase();
  const filteredDocs = KNOWLEDGE_DOCS.filter((d) => {
    if (!q) return true;
    const text = d.title + ' ' + d.scope + ' ' + d.sections.map((s) => s.heading + ' ' + s.paragraphs.join(' ') + ' ' + s.bullets.join(' ')).join(' ');
    return text.toLowerCase().includes(q);
  });

  tabsEl.innerHTML = '';
  if (filteredDocs.length === 0) {
    bodyEl.innerHTML = '';
    const p = document.createElement('p');
    p.textContent = 'No architectural document matches that query.';
    bodyEl.appendChild(p);
    return;
  }

  if (!filteredDocs.some((d) => d.id === tabsState.knowledgeDocId)) {
    tabsState.knowledgeDocId = filteredDocs[0].id;
  }

  filteredDocs.forEach((doc) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'obs-btn obs-btn-pill';
    const active = doc.id === tabsState.knowledgeDocId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(active));
    btn.textContent = doc.title;
    btn.addEventListener('click', () => {
      tabsState.knowledgeDocId = doc.id;
      renderKnowledgeDocs();
    });
    tabsEl.appendChild(btn);
  });

  const activeDoc = filteredDocs.find((d) => d.id === tabsState.knowledgeDocId) || filteredDocs[0];
  if (authEl) authEl.textContent = activeDoc.authority;
  if (scopeEl) scopeEl.textContent = activeDoc.scope;

  bodyEl.innerHTML = '';
  activeDoc.sections.forEach((sec) => {
    const h2 = document.createElement('h2');
    h2.textContent = sec.heading;
    bodyEl.appendChild(h2);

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
}

function renderKnowledgeTags() {
  const cloud = document.getElementById('knowledge-ws-tags');
  const badge = document.getElementById('knowledge-snapshot-badge');
  if (!cloud) return;
  cloud.innerHTML = '';

  const snap = tabsState.pipelineSnapshot;
  if (snap.status === 'error') {
    if (badge) {
      badge.className = 'v4-badge is-error';
      badge.textContent = 'Offline';
    }
    const errChip = document.createElement('span');
    errChip.className = 'v4-badge is-error';
    errChip.textContent = 'Snapshot offline';
    cloud.appendChild(errChip);
    return;
  }

  if (badge) {
    badge.className = 'v4-badge is-live';
    badge.textContent = 'Live · Snapshot';
  }

  const list = (snap.workspaces || []).slice(0, 10);
  if (list.length === 0) {
    const chip = document.createElement('span');
    chip.className = 'v4-badge is-neutral';
    chip.textContent = snap.status === 'loading' ? 'Loading tags…' : 'No workspaces';
    cloud.appendChild(chip);
    return;
  }

  list.forEach((ws) => {
    const chip = document.createElement('span');
    chip.className = ws.isOpen ? 'v4-badge is-blue' : 'v4-badge is-neutral';
    chip.textContent = ws.name || ws.workspace_id;
    cloud.appendChild(chip);
  });
}

function setupKnowledgeTab() {
  const input = document.getElementById('knowledge-search-input');
  if (input) {
    input.addEventListener('input', () => {
      tabsState.knowledgeQuery = input.value;
      renderKnowledgeDocs();
    });
  }
  renderKnowledgeDocs();
  renderKnowledgeTags();
}

/* ==========================================================================
   TAB 6: SYSTEM — OPTICAL LAB & LIVE /api/health DIAGNOSTICS
   ========================================================================== */

function refreshSystemLabReadout() {
  const shellState = window.VetaV3Shell && window.VetaV3Shell.getState ? window.VetaV3Shell.getState() : null;
  const tier = shellState ? shellState.glassTier : 'Tier 1 · CSS Frosted + Specular';

  const tierBadge = document.getElementById('system-tier-badge');
  const tierReadout = document.getElementById('system-render-tier-readout');
  if (tierBadge) tierBadge.textContent = tier;
  if (tierReadout) tierReadout.textContent = tier;

  const cs = getComputedStyle(document.documentElement);
  const setTok = (id, varName) => {
    const el = document.getElementById(id);
    if (el) el.textContent = cs.getPropertyValue(varName).trim() || '—';
  };
  setTok('token-val-bg-void', '--bg-void');
  setTok('token-val-glass-bg', '--glass-liquid-bg');

  const blue = cs.getPropertyValue('--apple-blue').trim();
  const amber = cs.getPropertyValue('--apple-amber').trim();
  const accentsEl = document.getElementById('token-val-accents');
  if (accentsEl) accentsEl.textContent = `${blue} / ${amber}`;

  const webglEl = document.getElementById('health-webgl-status');
  if (webglEl) {
    const engState = window.__vetaEngine && window.__vetaEngine.getState ? window.__vetaEngine.getState() : null;
    if (engState && engState.mode === 'webgl') {
      webglEl.textContent = 'WebGL active (3D Orbital Earth)';
    } else if (engState && engState.mode === 'fallback') {
      webglEl.textContent = '2D SVG Fallback active';
    } else {
      webglEl.textContent = 'Initializing…';
    }
  }
}

async function checkBridgeHealth() {
  const badge = document.getElementById('system-health-badge');
  const measuredBadge = document.getElementById('health-measured-badge');
  const reachEl = document.getElementById('health-reachability');
  const latEl = document.getElementById('health-latency');
  const atEl = document.getElementById('health-checked-at');

  tabsState.health.status = 'checking';
  updateTopbarTruthPill();

  const t0 = performance.now();
  try {
    const resp = await fetch('/api/health', {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    });
    const elapsed = Math.round(performance.now() - t0);
    let data = null;
    try {
      data = await resp.json();
    } catch {
      data = null;
    }

    if (resp.ok && data && data.status === 'ok') {
      tabsState.health = { status: 'ok', latencyMs: elapsed, checkedAt: new Date().toISOString() };
      if (badge) {
        badge.className = 'v4-badge is-live';
        badge.textContent = `Live · /api/health (${elapsed} ms)`;
      }
      if (measuredBadge) {
        measuredBadge.className = 'v4-badge is-live';
        measuredBadge.textContent = 'Live · /api/health';
      }
      if (reachEl) reachEl.textContent = `HTTP ${resp.status} OK (read_only: ${Boolean(data.read_only)})`;
      if (latEl) latEl.textContent = `${elapsed} ms`;
    } else {
      throw new Error(`HTTP ${resp.status}`);
    }
  } catch (err) {
    tabsState.health = { status: 'offline', latencyMs: null, checkedAt: new Date().toISOString() };
    if (badge) {
      badge.className = 'v4-badge is-error';
      badge.textContent = 'Offline · /api/health unreachable';
    }
    if (measuredBadge) {
      measuredBadge.className = 'v4-badge is-error';
      measuredBadge.textContent = 'Offline';
    }
    if (reachEl) reachEl.textContent = `Offline (${(err && err.message) || 'unreachable'})`;
    if (latEl) latEl.textContent = 'Unavailable';
  }

  if (atEl) {
    atEl.textContent = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  }
  updateTopbarTruthPill();
}

function setupSystemTab() {
  const recheckBtn = document.getElementById('btn-recheck-health');
  if (recheckBtn) recheckBtn.addEventListener('click', checkBridgeHealth);

  window.addEventListener('veta:glass-tier-change', refreshSystemLabReadout);
  window.addEventListener('veta:motion-change', refreshSystemLabReadout);
  window.addEventListener('veta:contrast-change', refreshSystemLabReadout);
  window.addEventListener('veta:transparency-change', refreshSystemLabReadout);

  refreshSystemLabReadout();
  checkBridgeHealth();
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
        mode: e.detail.mode || 'live',
        status: e.detail.status || 'loading',
        summary: e.detail.summary || null,
        workspaces: Array.isArray(e.detail.workspaces) ? e.detail.workspaces : [],
        error: e.detail.error || null
      };
      updateTopbarTruthPill();
      renderOverviewFromSnapshot();
      renderKnowledgeTags();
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
    getState: () => ({
      activeTab: tabsState.activeTab,
      tabs: [...TAB_ORDER],
      fleetFilter: tabsState.fleetFilter,
      fleetSimState: tabsState.fleetSimState,
      health: { ...tabsState.health }
    })
  };
  window.__vetaShell = window.__vetaTabs;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initV4Tabs);
} else {
  initV4Tabs();
}
