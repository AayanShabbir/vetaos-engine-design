/**
 * VetaOS Engine V3 · Obsidian Observatory Shell Controller (Phase 1)
 * Manages accessibility modes, collapsible smoked-glass panels, truthful
 * harness provenance selection, and orbital/pipeline shell state hooks.
 */

const HARNESS_PROVENANCE = [
  {
    id: 'claude',
    name: 'Claude',
    shortRole: 'Synthesis & engineering',
    role: 'Primary synthesis & engineering harness',
    location: 'San Francisco, CA',
    locationChip: 'San Francisco · HQ',
    coords: '37.7749° N, 122.4194° W',
    lat: 37.7749,
    lon: -122.4194,
    locationType: 'Public corporate HQ (inference region unverified)',
    precision: 'City-level HQ',
    source: 'Anthropic public HQ',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Not linked in Savant /api/tasks',
    orb: './assets/sprites/orbs/dark-shaping-64.png',
    brandSvg: './assets/sprites/brands/anthropic.svg',
    mapped: true
  },
  {
    id: 'codex',
    name: 'Codex',
    shortRole: 'Architecture & execution',
    role: 'Architect & deterministic execution harness',
    location: 'San Francisco, CA',
    locationChip: 'San Francisco · HQ',
    coords: '37.7640° N, 122.4110° W',
    lat: 37.764,
    lon: -122.411,
    locationType: 'Public corporate HQ (compute region unverified)',
    precision: 'City-level HQ',
    source: 'OpenAI public HQ (SF cluster offset)',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Not linked in Savant /api/tasks',
    orb: './assets/sprites/orbs/dark-solving-64.png',
    brandSvg: null,
    mapped: true
  },
  {
    id: 'gemini',
    name: 'Gemini',
    shortRole: 'Multimodal design & research',
    role: 'Multimodal design & research harness',
    location: 'London, UK',
    locationChip: 'London · HQ',
    coords: '51.5349° N, 0.1257° W',
    lat: 51.5349,
    lon: -0.1257,
    locationType: 'Public research HQ (inference region unverified)',
    precision: 'City-level HQ',
    source: 'Google DeepMind HQ in London',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Not linked in Savant /api/tasks',
    orb: './assets/sprites/orbs/dark-weaving-64.png',
    brandSvg: './assets/sprites/brands/googlegemini.svg',
    mapped: true
  },
  {
    id: 'xai',
    name: 'xAI',
    shortRole: 'Cluster inference & verify',
    role: 'Cluster inference & verification harness',
    location: 'Memphis, TN',
    locationChip: 'Memphis · Facility',
    coords: '35.1495° N, 90.0490° W',
    lat: 35.1495,
    lon: -90.049,
    locationType: 'Publicly announced data center (Colossus); active inference routing unverified',
    precision: 'City-level facility',
    source: 'Public Colossus cluster',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Not linked in Savant /api/tasks',
    orb: './assets/sprites/orbs/dark-working-64.png',
    brandSvg: './assets/sprites/brands/x.svg',
    mapped: true
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    shortRole: 'Web grounding & citations',
    role: 'Web grounding & citation harness',
    location: 'San Francisco, CA',
    locationChip: 'San Francisco · HQ',
    coords: '37.7910° N, 122.4020° W',
    lat: 37.791,
    lon: -122.402,
    locationType: 'Public corporate HQ (inference region unverified)',
    precision: 'City-level HQ',
    source: 'Perplexity AI HQ (SF cluster offset)',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Not linked in Savant /api/tasks',
    orb: './assets/sprites/orbs/dark-searching-64.png',
    brandSvg: './assets/sprites/brands/perplexity.svg',
    mapped: true
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    shortRole: 'Reasoning & code analysis',
    role: 'Reasoning & code analysis harness',
    location: 'Hangzhou, China',
    locationChip: 'Hangzhou · HQ',
    coords: '30.2741° N, 120.1551° E',
    lat: 30.2741,
    lon: 120.1551,
    locationType: 'Public corporate HQ (inference region unverified)',
    precision: 'City-level HQ',
    source: 'Hangzhou DeepSeek AI Research Co.',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Not linked in Savant /api/tasks',
    orb: './assets/sprites/orbs/dark-composing-64.png',
    brandSvg: null,
    mapped: true
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    shortRole: 'Local open-source coding',
    role: 'Local open-source coding agent',
    location: 'Local runtime (unmapped)',
    locationChip: 'Local · Unmapped',
    coords: 'None (unmapped)',
    lat: null,
    lon: null,
    locationType: 'Local open-source agent; execution depends on host & user-selected provider',
    precision: 'Unknown / Local',
    source: 'github.com/anomalyco/opencode',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — local runtime not connected',
    tasksDetail: 'Not linked in Savant /api/tasks',
    orb: './assets/sprites/orbs/dark-connecting-64.png',
    brandSvg: null,
    mapped: false
  },
  {
    id: 'grokbot',
    name: 'GrokBot',
    shortRole: 'Private local operator',
    role: 'Private local operator harness',
    location: 'Local host (private)',
    locationChip: 'Local · Private',
    coords: 'Withheld / Unmapped',
    lat: null,
    lon: null,
    locationType: 'Private local host; coordinates intentionally withheld',
    precision: 'Private / Unmapped',
    source: 'Coordinates withheld per safeguard',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Not linked in Savant /api/tasks',
    orb: './assets/sprites/orbs/dark-breathing-64.png',
    brandSvg: null,
    mapped: false
  }
];

const MONOGRAM_SVGS = {
  codex: `
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <polygon points="8,1.5 13.5,4.7 13.5,11.3 8,14.5 2.5,11.3 2.5,4.7" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="8" cy="8" r="2.2" fill="currentColor"/>
    </svg>
  `,
  deepseek: `
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 1.5L13.5 8L8 14.5L2.5 8L8 1.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M5.5 8H10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `,
  opencode: `
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M5.5 4.5L2 8L5.5 11.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10.5 4.5L14 8L10.5 11.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9 3.5L7 12.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>
  `,
  grokbot: `
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2.5" y="3" width="11" height="10" rx="2.5" stroke="currentColor" stroke-width="1.5"/>
      <path d="M5 7L7 8.5L5 10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8.5 10H11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>
  `
};

const FALLBACK_ORB_SVG = `
  <svg class="harness-orb-fallback sprite-fallback" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="12" cy="12" r="3" fill="currentColor"/>
  </svg>
`;

const FALLBACK_BRAND_SVG = `
  <svg class="sprite-fallback" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="2.5" y="2.5" width="11" height="11" rx="3" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="8" cy="8" r="2" fill="currentColor"/>
  </svg>
`;

const STORAGE_MOTION_KEY = 'vetaos.v3.reducedMotion';
const STORAGE_CONTRAST_KEY = 'vetaos.v3.highContrast';

const state = {
  selectedHarnessId: 'claude',
  filterText: '',
  viewpoint: 'americas',
  pipelineMode: 'live',
  workspaceFilter: 'open',
  unmappedCycleIndex: 0
};

function readBoolPref(key) {
  try {
    return window.localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function writeBoolPref(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Ignore storage restriction errors in sandboxed contexts
  }
}

function applyMotionState(reduced) {
  const root = document.documentElement;
  const btn = document.getElementById('btn-reduced-motion');
  if (reduced) {
    root.setAttribute('data-motion', 'reduced');
  } else {
    root.removeAttribute('data-motion');
  }
  if (btn) {
    btn.setAttribute('aria-pressed', String(reduced));
  }
  window.dispatchEvent(new CustomEvent('veta:motion-change', { detail: { reduced } }));
}

function applyContrastState(highContrast) {
  const root = document.documentElement;
  const btn = document.getElementById('btn-high-contrast');
  if (highContrast) {
    root.setAttribute('data-contrast', 'more');
  } else {
    root.removeAttribute('data-contrast');
  }
  if (btn) {
    btn.setAttribute('aria-pressed', String(highContrast));
  }
  window.dispatchEvent(new CustomEvent('veta:contrast-change', { detail: { highContrast } }));
}

function setupA11yControls() {
  const osReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let motionReduced = readBoolPref(STORAGE_MOTION_KEY) || osReduced;
  let highContrast = readBoolPref(STORAGE_CONTRAST_KEY);

  applyMotionState(motionReduced);
  applyContrastState(highContrast);

  const btnMotion = document.getElementById('btn-reduced-motion');
  if (btnMotion) {
    btnMotion.addEventListener('click', () => {
      motionReduced = document.documentElement.getAttribute('data-motion') !== 'reduced';
      writeBoolPref(STORAGE_MOTION_KEY, motionReduced);
      applyMotionState(motionReduced);
    });
  }

  const btnContrast = document.getElementById('btn-high-contrast');
  if (btnContrast) {
    btnContrast.addEventListener('click', () => {
      highContrast = document.documentElement.getAttribute('data-contrast') !== 'more';
      writeBoolPref(STORAGE_CONTRAST_KEY, highContrast);
      applyContrastState(highContrast);
    });
  }
}

function setupCollapsiblePanel(panelId, buttonId, showLabel, hideLabel) {
  const panel = document.getElementById(panelId);
  const btn = document.getElementById(buttonId);
  if (!panel || !btn) return;

  btn.addEventListener('click', () => {
    const collapsed = panel.getAttribute('data-collapsed') === 'true';
    const nextCollapsed = !collapsed;
    panel.setAttribute('data-collapsed', String(nextCollapsed));
    btn.setAttribute('aria-expanded', String(!nextCollapsed));
    btn.textContent = nextCollapsed ? showLabel : hideLabel;
  });
}

function attachOrbFallback(imgEl, containerEl) {
  imgEl.addEventListener('error', () => {
    imgEl.remove();
    if (!containerEl.querySelector('.harness-orb-fallback')) {
      containerEl.insertAdjacentHTML('afterbegin', FALLBACK_ORB_SVG);
    }
  });
}

function renderBrandBadgeContent(harness, badgeEl) {
  if (harness.brandSvg) {
    const brandImg = document.createElement('img');
    brandImg.src = harness.brandSvg;
    brandImg.alt = '';
    brandImg.width = 10;
    brandImg.height = 10;
    brandImg.addEventListener('error', () => {
      badgeEl.innerHTML = MONOGRAM_SVGS[harness.id] || FALLBACK_BRAND_SVG;
    });
    badgeEl.appendChild(brandImg);
  } else {
    badgeEl.innerHTML = MONOGRAM_SVGS[harness.id] || FALLBACK_BRAND_SVG;
  }
}

function syncDockScrollCue() {
  const scrollArea = document.getElementById('dock-scroll-area');
  const dockBody = document.getElementById('harness-dock-body');
  const fadeEl = document.getElementById('dock-scroll-fade');
  if (!scrollArea || !dockBody) return;
  const canScroll = scrollArea.scrollHeight > scrollArea.clientHeight + 4;
  const remaining = scrollArea.scrollHeight - scrollArea.clientHeight - scrollArea.scrollTop;
  const showFade = canScroll && remaining > 4;
  dockBody.classList.toggle('has-scroll-bottom', showFade);
  if (fadeEl) {
    fadeEl.hidden = !showFade;
  }
}

function renderHarnessDock() {
  const listEl = document.getElementById('harness-dock-list');
  const emptyEl = document.getElementById('dock-empty');
  const countEl = document.getElementById('dock-count');
  if (!listEl) return;

  const query = state.filterText.trim().toLowerCase();
  const filtered = HARNESS_PROVENANCE.filter((h) => {
    if (!query) return true;
    return (
      h.name.toLowerCase().includes(query) ||
      h.role.toLowerCase().includes(query) ||
      h.shortRole.toLowerCase().includes(query) ||
      h.location.toLowerCase().includes(query) ||
      h.locationChip.toLowerCase().includes(query)
    );
  });

  if (countEl) {
    countEl.textContent = String(filtered.length);
  }

  listEl.innerHTML = '';
  if (filtered.length === 0) {
    if (emptyEl) emptyEl.hidden = false;
    requestAnimationFrame(syncDockScrollCue);
    return;
  }
  if (emptyEl) emptyEl.hidden = true;

  filtered.forEach((harness) => {
    const li = document.createElement('li');
    li.className = 'harness-item';
    li.setAttribute('role', 'presentation');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'harness-row-btn';
    btn.setAttribute('role', 'option');
    btn.setAttribute('data-harness-id', harness.id);
    const isSelected = harness.id === state.selectedHarnessId;
    btn.setAttribute('aria-selected', String(isSelected));

    const orbFrame = document.createElement('span');
    orbFrame.className = 'harness-orb-frame';
    const orbImg = document.createElement('img');
    orbImg.className = 'harness-orb-img';
    orbImg.src = harness.orb;
    orbImg.alt = '';
    orbImg.width = 32;
    orbImg.height = 32;
    attachOrbFallback(orbImg, orbFrame);
    orbFrame.appendChild(orbImg);

    const brandBadge = document.createElement('span');
    brandBadge.className = 'dock-brand-badge';
    brandBadge.setAttribute('aria-hidden', 'true');
    renderBrandBadgeContent(harness, brandBadge);
    orbFrame.appendChild(brandBadge);

    const content = document.createElement('span');
    content.className = 'harness-row-content';

    const top = document.createElement('span');
    top.className = 'harness-row-top';
    const name = document.createElement('span');
    name.className = 'harness-row-name';
    name.textContent = harness.name;
    const stateLabel = document.createElement('span');
    stateLabel.className = 'harness-row-state';
    stateLabel.textContent = harness.telemetryState;
    top.append(name, stateLabel);

    const role = document.createElement('span');
    role.className = 'harness-row-role';
    role.textContent = harness.shortRole || harness.role;

    const loc = document.createElement('span');
    loc.className = 'harness-row-location';
    loc.textContent = harness.locationChip;

    content.append(top, role, loc);
    btn.append(orbFrame, content);

    btn.addEventListener('click', () => selectHarness(harness.id));
    btn.addEventListener('keydown', (event) => handleDockKeydown(event, harness.id));

    li.appendChild(btn);
    listEl.appendChild(li);
  });

  requestAnimationFrame(syncDockScrollCue);
}

function focusDockButton(btn) {
  if (!btn) return;
  btn.focus();
  if (typeof btn.scrollIntoView === 'function') {
    btn.scrollIntoView({ block: 'nearest' });
  }
  selectHarness(btn.getAttribute('data-harness-id'));
  requestAnimationFrame(syncDockScrollCue);
}

function handleDockKeydown(event, currentId) {
  const buttons = Array.from(document.querySelectorAll('#harness-dock-list .harness-row-btn'));
  const idx = buttons.findIndex((b) => b.getAttribute('data-harness-id') === currentId);
  if (idx === -1) return;

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    focusDockButton(buttons[(idx + 1) % buttons.length]);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    focusDockButton(buttons[(idx - 1 + buttons.length) % buttons.length]);
  } else if (event.key === 'Home') {
    event.preventDefault();
    focusDockButton(buttons[0]);
  } else if (event.key === 'End') {
    event.preventDefault();
    focusDockButton(buttons[buttons.length - 1]);
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    selectHarness(currentId);
  }
}

function renderInspector(harness) {
  const nameEl = document.getElementById('inspector-name');
  const roleEl = document.getElementById('inspector-role');
  const locEl = document.getElementById('inspector-location');
  const coordsEl = document.getElementById('inspector-coords');
  const typeEl = document.getElementById('inspector-loc-type');
  const sourceEl = document.getElementById('inspector-source');
  const orbitalNoteEl = document.getElementById('inspector-orbital-note');
  const telemetryEl = document.getElementById('inspector-telemetry');
  const tasksEl = document.getElementById('inspector-tasks');
  const orbWrap = document.getElementById('inspector-orb-wrap');
  const brandWrap = document.getElementById('inspector-brand-wrap');

  if (!harness) return;

  if (nameEl) nameEl.textContent = harness.name;
  if (roleEl) roleEl.textContent = harness.role;
  if (locEl) locEl.textContent = harness.location;
  if (coordsEl) coordsEl.textContent = harness.coords;
  if (typeEl) typeEl.textContent = harness.locationType;
  if (sourceEl) sourceEl.textContent = `${harness.precision} · ${harness.source}`;
  if (orbitalNoteEl) {
    orbitalNoteEl.textContent = harness.mapped
      ? 'Illustrative orbital arc (anchor only — no live traffic)'
      : 'Local / Unmapped — no geographic pin';
  }
  if (telemetryEl) telemetryEl.textContent = harness.telemetryDetail;
  if (tasksEl) tasksEl.textContent = harness.tasksDetail;

  if (orbWrap) {
    orbWrap.innerHTML = '';
    const img = document.createElement('img');
    img.id = 'inspector-orb-img';
    img.src = harness.orb;
    img.alt = `${harness.name} thinking orb`;
    attachOrbFallback(img, orbWrap);
    orbWrap.appendChild(img);
  }

  if (brandWrap) {
    brandWrap.innerHTML = '';
    if (harness.brandSvg) {
      const img = document.createElement('img');
      img.id = 'inspector-brand-img';
      img.src = harness.brandSvg;
      img.alt = '';
      img.addEventListener('error', () => {
        brandWrap.innerHTML = MONOGRAM_SVGS[harness.id] || FALLBACK_BRAND_SVG;
      });
      brandWrap.appendChild(img);
    } else {
      brandWrap.innerHTML = MONOGRAM_SVGS[harness.id] || FALLBACK_BRAND_SVG;
    }
  }
}

function selectHarness(harnessId) {
  const harness = HARNESS_PROVENANCE.find((h) => h.id === harnessId);
  if (!harness) return;

  state.selectedHarnessId = harness.id;
  document.querySelectorAll('#harness-dock-list .harness-row-btn').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.getAttribute('data-harness-id') === harness.id));
  });

  renderInspector(harness);

  // Ensure inspector expands when user picks a harness
  const inspector = document.getElementById('harness-inspector');
  const toggleBtn = document.getElementById('btn-toggle-inspector');
  if (inspector && inspector.getAttribute('data-collapsed') === 'true') {
    inspector.setAttribute('data-collapsed', 'false');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.textContent = 'Hide';
    }
  }

  window.dispatchEvent(new CustomEvent('veta:harness-select', { detail: { harness } }));
}

function setupDockSearch() {
  const input = document.getElementById('harness-search');
  const clearBtn = document.getElementById('dock-clear-filter');

  const clearSearchFilter = (focusInput = true) => {
    state.filterText = '';
    if (input) input.value = '';
    renderHarnessDock();
    if (input && focusInput) input.focus();
  };

  if (input) {
    input.addEventListener('input', () => {
      state.filterText = input.value;
      renderHarnessDock();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (input.value) {
          e.preventDefault();
          clearSearchFilter(true);
        } else {
          input.blur();
        }
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => clearSearchFilter(true));
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        if (input) {
          input.focus();
          input.select();
        }
      }
    }
  });
}

function syncViewpointButtons(viewpoint) {
  state.viewpoint = viewpoint;
  const presetBtns = Array.from(document.querySelectorAll('[data-viewpoint]'));
  presetBtns.forEach((btn) => {
    const active = btn.getAttribute('data-viewpoint') === viewpoint;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function setupOrbitalControls() {
  const presetBtns = Array.from(document.querySelectorAll('[data-viewpoint]'));
  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const viewpoint = btn.getAttribute('data-viewpoint');
      syncViewpointButtons(viewpoint);
      window.dispatchEvent(new CustomEvent('veta:viewpoint-change', { detail: { viewpoint } }));
    });
  });

  const zoomInBtn = document.getElementById('btn-globe-zoom-in');
  if (zoomInBtn) {
    zoomInBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('veta:globe-zoom', { detail: { delta: -0.75 } }));
    });
  }

  const zoomOutBtn = document.getElementById('btn-globe-zoom-out');
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('veta:globe-zoom', { detail: { delta: 0.75 } }));
    });
  }

  const unmappedBtn = document.getElementById('btn-focus-unmapped');
  if (unmappedBtn) {
    unmappedBtn.addEventListener('click', () => {
      const unmapped = HARNESS_PROVENANCE.filter((h) => !h.mapped);
      if (unmapped.length === 0) return;
      const target = unmapped[state.unmappedCycleIndex % unmapped.length];
      state.unmappedCycleIndex += 1;
      state.filterText = '';
      const searchInput = document.getElementById('harness-search');
      if (searchInput) searchInput.value = '';
      renderHarnessDock();
      selectHarness(target.id);
    });
  }
}

function setupTopNavHighlight() {
  const navLinks = Array.from(document.querySelectorAll('.topbar-nav-link'));
  const pipelinesSection = document.getElementById('section-pipelines');
  const scrollCta = document.getElementById('btn-scroll-pipelines');
  let lockedHref = null;
  let lockUntil = 0;

  const applyActiveHref = (href) => {
    navLinks.forEach((other) => {
      const active = other.getAttribute('href') === href;
      other.classList.toggle('is-active', active);
      if (active) {
        other.setAttribute('aria-current', 'page');
      } else {
        other.removeAttribute('aria-current');
      }
    });
  };

  const computeActiveHref = () => {
    if (!pipelinesSection) return '#hero-orbital';
    const rect = pipelinesSection.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 900;
    const inPipelines = rect.top <= vh * 0.45 && rect.bottom > 120;
    return inPipelines ? '#section-pipelines' : '#hero-orbital';
  };

  let rafPending = false;
  const syncScrollSpy = () => {
    rafPending = false;
    const detected = computeActiveHref();
    if (lockedHref && performance.now() < lockUntil) {
      if (detected === lockedHref) {
        lockedHref = null;
      } else {
        return;
      }
    }
    lockedHref = null;
    applyActiveHref(detected);
  };

  const scheduleSync = () => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(syncScrollSpy);
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');
      lockedHref = href;
      lockUntil = performance.now() + 800;
      applyActiveHref(href);
    });
  });

  if (scrollCta) {
    scrollCta.addEventListener('click', () => {
      lockedHref = '#section-pipelines';
      lockUntil = performance.now() + 800;
      applyActiveHref('#section-pipelines');
    });
  }

  if (pipelinesSection && typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver(
      () => scheduleSync(),
      { threshold: [0, 0.1, 0.25, 0.45, 0.7] }
    );
    observer.observe(pipelinesSection);
  }

  window.addEventListener('scroll', scheduleSync, { passive: true });
  window.addEventListener('resize', scheduleSync, { passive: true });
  window.addEventListener('hashchange', scheduleSync);
  syncScrollSpy();
}

function setupPipelineShellControls() {
  const modeBtns = Array.from(document.querySelectorAll('[data-pipeline-mode]'));
  const statusPill = document.getElementById('pipeline-status-indicator');

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-pipeline-mode');
      state.pipelineMode = mode;
      modeBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', String(active));
      });
      if (statusPill) {
        statusPill.setAttribute('data-source', mode === 'demo' ? 'demo' : 'readonly');
        const label = statusPill.querySelector('span:last-child');
        if (label) {
          label.textContent =
            mode === 'demo'
              ? 'SIMULATED DEMO · ILLUSTRATIVE ONLY'
              : 'SAVANT SNAPSHOT · METADATA ONLY';
        }
      }
      window.dispatchEvent(new CustomEvent('veta:pipeline-mode-change', { detail: { mode } }));
    });
  });

  const filterBtns = Array.from(document.querySelectorAll('[data-workspace-filter]'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-workspace-filter');
      state.workspaceFilter = filter;
      filterBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      window.dispatchEvent(new CustomEvent('veta:workspace-filter-change', { detail: { filter } }));
    });
  });
}

function init() {
  setupA11yControls();
  setupCollapsiblePanel('harness-dock', 'btn-toggle-dock', 'Show', 'Hide');
  setupCollapsiblePanel('harness-inspector', 'btn-toggle-inspector', 'Show', 'Hide');
  setupDockSearch();
  setupOrbitalControls();
  setupTopNavHighlight();
  setupPipelineShellControls();

  const scrollArea = document.getElementById('dock-scroll-area');
  if (scrollArea) {
    scrollArea.addEventListener('scroll', syncDockScrollCue, { passive: true });
  }
  window.addEventListener('resize', syncDockScrollCue, { passive: true });

  renderHarnessDock();
  const initialHarness = HARNESS_PROVENANCE.find((h) => h.id === state.selectedHarnessId);
  renderInspector(initialHarness);

  window.VetaV3Shell = {
    getHarnesses: () => HARNESS_PROVENANCE.map((h) => ({ ...h })),
    selectHarness,
    syncViewpoint: syncViewpointButtons,
    setReducedMotion: (reduced) => {
      writeBoolPref(STORAGE_MOTION_KEY, Boolean(reduced));
      applyMotionState(Boolean(reduced));
    },
    getState: () => ({ ...state })
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
