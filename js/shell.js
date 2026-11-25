/**
 * VetaOS Engine · Shell, Holographic Optics, Prism Dock & Provenance Controller
 * Manages Crystal / Frosted / Solid Liquid Glass presets, Vivid / Subtle / Off
 * chromatic fringe, 3D ±2.5deg / Flat wing tilt, Hubble / Aurora / Void sky,
 * Dark / Light theme, Earth backdrop visibility, accessibility modes, Prism Dock
 * sliding lens/fan choreography, pointer spotlight sheen, Orbital cluster filters,
 * activity ticker, and the truthful local harness provenance manifest.
 */

const HARNESS_PROVENANCE = [
  {
    id: 'claude',
    name: 'Claude',
    shortRole: 'Synthesis & engineering',
    role: 'Primary synthesis & engineering harness',
    roleClass: 'root',
    cluster: 'cloud',
    location: 'San Francisco, CA',
    locationChip: 'San Francisco · HQ',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 37.7749,
    lon: -122.4194,
    locationType: 'Public corporate HQ (inference region unverified)',
    precision: 'Illustrative city anchor; office and execution locations unverified',
    source: 'Anthropic public HQ',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'blue',
    statusGlyph: '●',
    statusLabel: 'Active',
    holoStatus: 'working',
    holoGlyph: '●',
    holoLabel: 'Working',
    sampleLoadPct: 68,
    sampleLatency: '14 ms',
    sampleQueue: 2,
    sampleContextPct: '42%',
    sampleHeartbeat: '14s ago',
    sampleTask: 'h2-spatial-shell implementation',
    sampleRoute: 'Synthesis lane · h2-spatial-shell',
    sampleQueueSummary: '2 queued · 1 active (Design Sample)',
    sampleTools: 'read_file · write_file · patch · terminal',
    sampleRules: 'Strict TDD · safe textContent DOM · zero Savant APIs',
    sampleTrace: [
      '11:04:12 Verified tokens.json 1:1 sync',
      '11:04:28 Wired 6-tab pure-design handlers',
      '11:04:41 Running shell verification suite'
    ],
    orb: './assets/sprites/orbs/dark-shaping-64.png',
    brandSvg: './assets/sprites/brands/anthropic.svg',
    modelAsset: './assets/models/claude.glb',
    mapped: true
  },
  {
    id: 'codex',
    name: 'Codex',
    shortRole: 'Architecture & execution',
    role: 'Architect & deterministic execution harness',
    roleClass: 'architect',
    cluster: 'cloud',
    location: 'San Francisco, CA',
    locationChip: 'San Francisco · HQ',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 37.764,
    lon: -122.411,
    locationType: 'Public corporate HQ (compute region unverified)',
    precision: 'Illustrative city anchor; office and execution locations unverified',
    source: 'OpenAI public HQ',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'green',
    statusGlyph: '✓',
    statusLabel: 'Healthy',
    holoStatus: 'working',
    holoGlyph: '●',
    holoLabel: 'Working',
    sampleLoadPct: 44,
    sampleLatency: '22 ms',
    sampleQueue: 1,
    sampleContextPct: '28%',
    sampleHeartbeat: '22s ago',
    sampleTask: 'Token contract check',
    sampleRoute: 'Architecture lane · contract-verify',
    sampleQueueSummary: '1 queued · 0 active (Design Sample)',
    sampleTools: 'search_files · read_file · terminal',
    sampleRules: 'Contract-first · preserve pointer-capture guard',
    sampleTrace: [
      '10:58:04 Checked HARNESS_PROVENANCE mapping',
      '10:58:19 Verified WCAG AA contrast pairs'
    ],
    orb: './assets/sprites/orbs/dark-solving-64.png',
    brandSvg: null,
    modelAsset: './assets/models/codex.glb',
    mapped: true
  },
  {
    id: 'gemini',
    name: 'Gemini',
    shortRole: 'Multimodal design & research',
    role: 'Multimodal design & research harness',
    roleClass: 'designer',
    cluster: 'cloud',
    location: 'London, UK',
    locationChip: 'London · HQ',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 51.5349,
    lon: -0.1257,
    locationType: 'Public research HQ (inference region unverified)',
    precision: 'Illustrative city anchor; office and execution locations unverified',
    source: 'Google DeepMind HQ in London',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'blue',
    statusGlyph: '●',
    statusLabel: 'Running',
    holoStatus: 'working',
    holoGlyph: '●',
    holoLabel: 'Working',
    sampleLoadPct: 76,
    sampleLatency: '18 ms',
    sampleQueue: 3,
    sampleContextPct: '56%',
    sampleHeartbeat: '8s ago',
    sampleTask: 'Crystal Liquid Glass shell CSS',
    sampleRoute: 'Design lane · glass-optics',
    sampleQueueSummary: '3 queued · 1 active (Design Sample)',
    sampleTools: 'read_file · write_file · vision_analyze',
    sampleRules: 'Zero raw hex in engine.css · 45-deg chamfers',
    sampleTrace: [
      '11:02:09 Synced Crystal/Frosted/Solid optical tokens',
      '11:02:44 Validated Prism Dock lens & tilted wings'
    ],
    orb: './assets/sprites/orbs/dark-weaving-64.png',
    brandSvg: './assets/sprites/brands/googlegemini.svg',
    modelAsset: './assets/models/gemini.glb',
    mapped: true
  },
  {
    id: 'xai',
    name: 'xAI',
    shortRole: 'Cluster inference & verify',
    role: 'Cluster inference & verification harness',
    roleClass: 'verifier',
    cluster: 'cloud',
    location: 'Memphis, TN',
    locationChip: 'Memphis · Facility',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 35.1495,
    lon: -90.049,
    locationType: 'Publicly announced data center (Colossus); active inference routing unverified',
    precision: 'Illustrative city anchor; facility and execution locations unverified',
    source: 'Public Colossus cluster',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'green',
    statusGlyph: '✓',
    statusLabel: 'Connected',
    holoStatus: 'working',
    holoGlyph: '●',
    holoLabel: 'Working',
    sampleLoadPct: 32,
    sampleLatency: '41 ms',
    sampleQueue: 0,
    sampleContextPct: '18%',
    sampleHeartbeat: '41s ago',
    sampleTask: 'Rig capture queue',
    sampleRoute: 'Verification lane · rig-capture',
    sampleQueueSummary: '0 queued · ready (Design Sample)',
    sampleTools: 'terminal · read_file',
    sampleRules: 'Read-only evidence capture · zero console errors',
    sampleTrace: [
      '10:49:30 Prepared 1440x900 & 1280x800 audit matrix',
      '10:49:52 Verified Vetaos.pen preservation SHA-256'
    ],
    orb: './assets/sprites/orbs/dark-working-64.png',
    brandSvg: './assets/sprites/brands/x.svg',
    modelAsset: './assets/models/xai.glb',
    mapped: true
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    shortRole: 'Web grounding & citations',
    role: 'Web grounding & citation harness',
    roleClass: 'designer',
    cluster: 'cloud',
    location: 'San Francisco, CA',
    locationChip: 'San Francisco · HQ',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 37.791,
    lon: -122.402,
    locationType: 'Public corporate HQ (inference region unverified)',
    precision: 'Illustrative city anchor; office and execution locations unverified',
    source: 'Perplexity AI HQ',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'green',
    statusGlyph: '✓',
    statusLabel: 'Healthy',
    holoStatus: 'idle',
    holoGlyph: '○',
    holoLabel: 'Idle',
    sampleLoadPct: 24,
    sampleLatency: '29 ms',
    sampleQueue: 0,
    sampleContextPct: '12%',
    sampleHeartbeat: '1m ago',
    sampleTask: 'HIG reference sync',
    sampleRoute: 'Research lane · hig-grounding',
    sampleQueueSummary: '0 queued · standby (Design Sample)',
    sampleTools: 'web_search · web_extract · read_file',
    sampleRules: 'Cite primary sources · zero unverified claims',
    sampleTrace: [
      '10:35:11 Indexed Apple HIG Tahoe / Golden Gate notes',
      '10:35:40 Synced Machado-2009 colorblind matrix'
    ],
    orb: './assets/sprites/orbs/dark-searching-64.png',
    brandSvg: './assets/sprites/brands/perplexity.svg',
    modelAsset: './assets/models/perplexity.glb',
    mapped: true
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    shortRole: 'Reasoning & code analysis',
    role: 'Reasoning & code analysis harness',
    roleClass: 'verifier',
    cluster: 'cloud',
    location: 'Hangzhou, China',
    locationChip: 'Hangzhou · HQ',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 30.2741,
    lon: 120.1551,
    locationType: 'Public corporate HQ (inference region unverified)',
    precision: 'Illustrative city anchor; office and execution locations unverified',
    source: 'Hangzhou DeepSeek AI Research Co.',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'amber',
    statusGlyph: '▲',
    statusLabel: 'Stale · 4m',
    holoStatus: 'attention',
    holoGlyph: '▲',
    holoLabel: 'Attention',
    sampleLoadPct: 52,
    sampleLatency: '88 ms',
    sampleQueue: 1,
    sampleContextPct: '64%',
    sampleHeartbeat: '4m ago',
    sampleTask: 'Shader pass audit',
    sampleRoute: 'Analysis lane · dead-code-audit',
    sampleQueueSummary: '1 queued · stale heartbeat (Design Sample)',
    sampleTools: 'search_files · read_file',
    sampleRules: 'Prove zero live refs before cleanup',
    sampleTrace: [
      '10:15:02 Scanned legacy GLSL shader references',
      '10:15:48 Awaiting h4-verify capture signoff'
    ],
    orb: './assets/sprites/orbs/dark-composing-64.png',
    brandSvg: null,
    modelAsset: './assets/models/deepseek.glb',
    mapped: true
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    shortRole: 'Local open-source coding',
    role: 'Local open-source coding agent',
    roleClass: 'engineer',
    cluster: 'local',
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
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'neutral',
    statusGlyph: '○',
    statusLabel: 'Queued',
    holoStatus: 'idle',
    holoGlyph: '○',
    holoLabel: 'Idle',
    sampleLoadPct: 0,
    sampleLatency: 'Local',
    sampleQueue: 0,
    sampleContextPct: '0%',
    sampleHeartbeat: '—',
    sampleTask: 'Local lint runner',
    sampleRoute: 'Local host · unmapped runtime',
    sampleQueueSummary: '0 queued · idle (Design Sample)',
    sampleTools: 'terminal · read_file',
    sampleRules: 'Host-scoped only · never geo-pinned',
    sampleTrace: [
      '09:40:00 Registered local open-source operator',
      '09:40:05 Waiting for user-selected provider'
    ],
    orb: './assets/sprites/orbs/dark-connecting-64.png',
    brandSvg: null,
    modelAsset: './assets/models/opencode.glb',
    mapped: false
  },
  {
    id: 'grokbot',
    name: 'GrokBot',
    shortRole: 'Private local operator',
    role: 'Private local operator harness',
    roleClass: 'engineer',
    cluster: 'local',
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
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'neutral',
    statusGlyph: '○',
    statusLabel: 'Unavailable',
    holoStatus: 'offline',
    holoGlyph: '⊘',
    holoLabel: 'Offline',
    sampleLoadPct: 0,
    sampleLatency: 'Private',
    sampleQueue: 0,
    sampleContextPct: '0%',
    sampleHeartbeat: '—',
    sampleTask: 'Withheld local lane',
    sampleRoute: 'Private local host · coordinates withheld',
    sampleQueueSummary: '0 queued · offline (Design Sample)',
    sampleTools: 'Local sandboxed tools only',
    sampleRules: 'Privacy safeguard · coordinates never plotted',
    sampleTrace: [
      '09:12:00 Enforced private coordinate safeguard'
    ],
    orb: './assets/sprites/orbs/dark-breathing-64.png',
    brandSvg: null,
    modelAsset: './assets/models/grokbot.glb',
    mapped: false
  }
];

const SVG_NS_SHELL = 'http://www.w3.org/2000/svg';

function buildSvgNode(spec) {
  const svg = document.createElementNS(SVG_NS_SHELL, 'svg');
  Object.entries(spec.attrs || {}).forEach(([k, v]) => svg.setAttribute(k, String(v)));
  (spec.shapes || []).forEach((item) => {
    const child = document.createElementNS(SVG_NS_SHELL, item.tag);
    Object.entries(item.attrs || {}).forEach(([k, v]) => child.setAttribute(k, String(v)));
    svg.appendChild(child);
  });
  return svg;
}

const MONOGRAM_SPECS = {
  codex: {
    attrs: { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    shapes: [
      { tag: 'polygon', attrs: { points: '8,1.5 13.5,4.7 13.5,11.3 8,14.5 2.5,11.3 2.5,4.7', stroke: 'currentColor', 'stroke-width': '1.5' } },
      { tag: 'circle', attrs: { cx: '8', cy: '8', r: '2.2', fill: 'currentColor' } }
    ]
  },
  deepseek: {
    attrs: { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    shapes: [
      { tag: 'path', attrs: { d: 'M8 1.5L13.5 8L8 14.5L2.5 8L8 1.5Z', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linejoin': 'round' } },
      { tag: 'path', attrs: { d: 'M5.5 8H10.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' } }
    ]
  },
  opencode: {
    attrs: { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    shapes: [
      { tag: 'path', attrs: { d: 'M5.5 4.5L2 8L5.5 11.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } },
      { tag: 'path', attrs: { d: 'M10.5 4.5L14 8L10.5 11.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } },
      { tag: 'path', attrs: { d: 'M9 3.5L7 12.5', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round' } }
    ]
  },
  grokbot: {
    attrs: { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    shapes: [
      { tag: 'rect', attrs: { x: '2.5', y: '3', width: '11', height: '10', rx: '2.5', stroke: 'currentColor', 'stroke-width': '1.5' } },
      { tag: 'path', attrs: { d: 'M5 7L7 8.5L5 10', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } },
      { tag: 'path', attrs: { d: 'M8.5 10H11', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round' } }
    ]
  }
};

const FALLBACK_ORB_SPEC = {
  attrs: { class: 'harness-orb-fallback sprite-fallback', viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' },
  shapes: [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '8', stroke: 'currentColor', 'stroke-width': '1.5' } },
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '3', fill: 'currentColor' } }
  ]
};

const FALLBACK_BRAND_SPEC = {
  attrs: { class: 'sprite-fallback', width: '16', height: '16', viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
  shapes: [
    { tag: 'rect', attrs: { x: '2.5', y: '2.5', width: '11', height: '11', rx: '3', stroke: 'currentColor', 'stroke-width': '1.5' } },
    { tag: 'circle', attrs: { cx: '8', cy: '8', r: '2', fill: 'currentColor' } }
  ]
};

const STORAGE_MOTION_KEY = 'vetaos.v3.reducedMotion';
const STORAGE_CONTRAST_KEY = 'vetaos.v3.highContrast';
const STORAGE_TRANSPARENCY_KEY = 'vetaos.v4.reduceTransparency';
const STORAGE_GLASS_KEY = 'vetaos.v5.glassMode';
const STORAGE_FRINGE_KEY = 'vetaos.v5.fringeMode';
const STORAGE_TILT_KEY = 'vetaos.v5.tiltMode';
const STORAGE_SKY_KEY = 'vetaos.v5.skyMode';
const STORAGE_THEME_KEY = 'vetaos.v4.theme';
const STORAGE_BACKDROP_KEY = 'vetaos.v4.earthBackdrop';

const GLASS_CYCLE = ['crystal', 'frosted', 'solid'];
const GLASS_LEGACY_MAP = {
  clear: 'crystal',
  liquid: 'frosted',
  tinted: 'solid'
};
const GLASS_META = {
  crystal: { label: 'Crystal', pct: '16%' },
  frosted: { label: 'Frosted', pct: '48%' },
  solid: { label: 'Solid', pct: '86%' }
};

const FRINGE_CYCLE = ['vivid', 'subtle', 'off'];
const FRINGE_META = {
  vivid: { label: 'Vivid' },
  subtle: { label: 'Subtle' },
  off: { label: 'Off' }
};

const TILT_CYCLE = ['3d', 'flat'];
const TILT_META = {
  '3d': { label: '3D' },
  flat: { label: 'Flat' }
};

const SKY_CYCLE = ['hubble', 'aurora', 'void'];
const SKY_META = {
  hubble: { label: 'Hubble' },
  aurora: { label: 'Aurora' },
  void: { label: 'Void' }
};

const DOCK_TAB_TITLES = {
  orbital: 'Orbital',
  pipelines: 'Pipelines',
  fleet: 'Fleet',
  overview: 'Overview',
  knowledge: 'Knowledge',
  system: 'System'
};

const state = {
  selectedHarnessId: 'claude',
  filterText: '',
  clusterFilter: 'all',
  viewpoint: 'americas',
  unmappedCycleIndex: 0,
  reducedMotion: false,
  highContrast: false,
  reduceTransparency: false,
  glassMode: 'crystal',
  fringeMode: 'vivid',
  tiltMode: '3d',
  skyMode: 'hubble',
  theme: 'dark',
  earthBackdrop: true,
  globeSpin: true,
  globeArcs: true,
  globeLabels: true,
  glassTier: 'Tier 1 · CSS Crystal + Fresnel'
};

function readPref(key, fallback = null) {
  try {
    const val = window.localStorage.getItem(key);
    return val === null ? fallback : val;
  } catch {
    return fallback;
  }
}

function writePref(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Ignore storage restriction errors
  }
}

function readBoolPref(key) {
  return readPref(key) === 'true';
}

function writeBoolPref(key, value) {
  writePref(key, Boolean(value));
}

function isChromiumDesktop() {
  const uad = navigator.userAgentData;
  if (uad && Array.isArray(uad.brands)) {
    const isChrom = uad.brands.some((b) => /chrom(e|ium)|edge/i.test(b.brand));
    return isChrom && !uad.mobile;
  }
  const ua = navigator.userAgent || '';
  return /Chrome\//.test(ua) && !/Mobile|Android|EdgA|CriOS/.test(ua);
}

function syncLiquidGlassTier() {
  const disabledByA11y = state.highContrast || state.reduceTransparency || state.reducedMotion;
  const useRefract = !disabledByA11y && isChromiumDesktop();

  document.querySelectorAll('.v4-liquid-glass').forEach((el) => {
    el.classList.toggle('is-refracting', useRefract);
  });

  if (state.highContrast || state.reduceTransparency) {
    state.glassTier = 'Tier 0 · Solid Accessible';
  } else if (useRefract) {
    state.glassTier = 'Tier 2 · Chromium Crystal Refraction';
  } else {
    state.glassTier = 'Tier 1 · CSS Crystal + Fresnel';
  }

  window.dispatchEvent(
    new CustomEvent('veta:glass-tier-change', {
      detail: { tier: state.glassTier, refracting: useRefract }
    })
  );
}

function emitOpticsChange() {
  window.dispatchEvent(
    new CustomEvent('veta:optics-change', {
      detail: {
        glassMode: state.glassMode,
        fringeMode: state.fringeMode,
        tiltMode: state.tiltMode,
        skyMode: state.skyMode,
        theme: state.theme,
        earthBackdrop: state.earthBackdrop
      }
    })
  );
}

function normalizeGlassMode(mode) {
  const mapped = GLASS_LEGACY_MAP[mode] || mode;
  return GLASS_CYCLE.includes(mapped) ? mapped : 'crystal';
}

function applyGlassMode(mode) {
  const next = normalizeGlassMode(mode);
  state.glassMode = next;
  const meta = GLASS_META[next];
  const root = document.documentElement;
  root.setAttribute('data-glass', next);

  const topBtn = document.getElementById('btn-glass-mode');
  if (topBtn) topBtn.setAttribute('data-glass-mode', next);
  const topLabel = document.getElementById('topbar-glass-label');
  if (topLabel) topLabel.textContent = `Glass: ${meta.label}`;
  const legacyLabel = document.getElementById('rail-glass-mode-label');
  if (legacyLabel) legacyLabel.textContent = meta.label;

  const tmGlass = document.getElementById('tm-glass');
  if (tmGlass) {
    tmGlass.textContent = meta.label;
    const sub = tmGlass.parentNode && tmGlass.parentNode.querySelector('.topbar-metric-sub');
    if (sub) sub.textContent = meta.pct;
  }

  const tierBadge = document.getElementById('system-tier-badge');
  if (tierBadge) tierBadge.textContent = `${meta.label} · ${meta.pct} Glass`;
  const surfaceReadout = document.getElementById('system-glass-surface-readout');
  if (surfaceReadout) {
    surfaceReadout.textContent = `${meta.label} · ${meta.pct} · ${state.theme === 'light' ? 'Light' : 'Dark'}`;
  }

  document.querySelectorAll('[data-glass-preset]').forEach((btn) => {
    const active = btn.getAttribute('data-glass-preset') === next;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  writePref(STORAGE_GLASS_KEY, next);
  emitOpticsChange();
  return next;
}

function cycleGlassMode() {
  const idx = GLASS_CYCLE.indexOf(state.glassMode);
  const next = GLASS_CYCLE[(idx + 1) % GLASS_CYCLE.length];
  return applyGlassMode(next);
}

function applyFringeMode(mode) {
  const next = FRINGE_CYCLE.includes(mode) ? mode : 'vivid';
  state.fringeMode = next;
  const meta = FRINGE_META[next];
  document.documentElement.setAttribute('data-fringe', next);

  const btn = document.getElementById('btn-fringe-mode');
  if (btn) btn.setAttribute('data-fringe-mode', next);
  const label = document.getElementById('topbar-fringe-label');
  if (label) label.textContent = `Fringe: ${meta.label}`;

  document.querySelectorAll('[data-fringe-preset]').forEach((el) => {
    const active = el.getAttribute('data-fringe-preset') === next;
    el.classList.toggle('is-active', active);
    el.setAttribute('aria-pressed', String(active));
  });

  writePref(STORAGE_FRINGE_KEY, next);
  emitOpticsChange();
  return next;
}

function cycleFringeMode() {
  const idx = FRINGE_CYCLE.indexOf(state.fringeMode);
  const next = FRINGE_CYCLE[(idx + 1) % FRINGE_CYCLE.length];
  return applyFringeMode(next);
}

function applyTiltMode(mode) {
  const normalized = mode === 'cant' ? '3d' : mode;
  const next = TILT_CYCLE.includes(normalized) ? normalized : '3d';
  state.tiltMode = next;
  const meta = TILT_META[next];
  document.documentElement.setAttribute('data-tilt', next);

  const btn = document.getElementById('btn-tilt-mode');
  if (btn) btn.setAttribute('data-tilt-mode', next);
  const label = document.getElementById('topbar-tilt-label');
  if (label) label.textContent = `Tilt: ${meta.label}`;

  document.querySelectorAll('[data-tilt-preset]').forEach((el) => {
    const active = el.getAttribute('data-tilt-preset') === next;
    el.classList.toggle('is-active', active);
    el.setAttribute('aria-pressed', String(active));
  });

  writePref(STORAGE_TILT_KEY, next);
  emitOpticsChange();
  return next;
}

function cycleTiltMode() {
  const idx = TILT_CYCLE.indexOf(state.tiltMode);
  const next = TILT_CYCLE[(idx + 1) % TILT_CYCLE.length];
  return applyTiltMode(next);
}

function applySkyMode(mode) {
  const next = SKY_CYCLE.includes(mode) ? mode : 'hubble';
  state.skyMode = next;
  const meta = SKY_META[next];
  document.documentElement.setAttribute('data-sky', next);

  const btn = document.getElementById('btn-sky-mode');
  if (btn) btn.setAttribute('data-sky-mode', next);
  const label = document.getElementById('topbar-sky-label');
  if (label) label.textContent = `Sky: ${meta.label}`;

  const tmEarth = document.getElementById('tm-earth');
  if (tmEarth) {
    tmEarth.textContent = state.earthBackdrop ? meta.label : 'Off';
  }

  document.querySelectorAll('[data-sky-preset]').forEach((el) => {
    const active = el.getAttribute('data-sky-preset') === next;
    el.classList.toggle('is-active', active);
    el.setAttribute('aria-pressed', String(active));
  });

  writePref(STORAGE_SKY_KEY, next);
  emitOpticsChange();
  return next;
}

function cycleSkyMode() {
  const idx = SKY_CYCLE.indexOf(state.skyMode);
  const next = SKY_CYCLE[(idx + 1) % SKY_CYCLE.length];
  return applySkyMode(next);
}

function applyTheme(theme) {
  const next = theme === 'light' ? 'light' : 'dark';
  state.theme = next;
  const label = next === 'light' ? 'Light' : 'Dark';
  const root = document.documentElement;
  root.setAttribute('data-theme', next);

  const toggleBtn = document.getElementById('btn-theme-toggle');
  if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(next === 'light'));
  const topLabel = document.getElementById('topbar-theme-label');
  if (topLabel) topLabel.textContent = label;
  const legacyLabel = document.getElementById('rail-theme-label');
  if (legacyLabel) legacyLabel.textContent = label;

  const tmEarth = document.getElementById('tm-earth');
  if (tmEarth) {
    const sub = tmEarth.parentNode && tmEarth.parentNode.querySelector('.topbar-metric-sub');
    if (sub) sub.textContent = label;
  }

  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    const active = btn.getAttribute('data-theme-choice') === next;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  writePref(STORAGE_THEME_KEY, next);
  emitOpticsChange();
}

function applyEarthBackdrop(enabled) {
  const on = Boolean(enabled);
  state.earthBackdrop = on;
  const root = document.documentElement;
  root.setAttribute('data-earth-backdrop', on ? 'on' : 'off');

  const sw = document.getElementById('sys-switch-earth-backdrop');
  if (sw) sw.setAttribute('aria-checked', String(on));

  const tmEarth = document.getElementById('tm-earth');
  if (tmEarth) tmEarth.textContent = on ? SKY_META[state.skyMode].label : 'Off';

  writeBoolPref(STORAGE_BACKDROP_KEY, on);
  emitOpticsChange();
}

function applyMotionState(reduced) {
  state.reducedMotion = Boolean(reduced);
  const root = document.documentElement;
  const btn = document.getElementById('btn-reduced-motion');
  const sysBtn = document.getElementById('sys-switch-motion');

  if (state.reducedMotion) {
    root.setAttribute('data-motion', 'reduced');
  } else {
    root.removeAttribute('data-motion');
  }
  if (btn) btn.setAttribute('aria-pressed', String(state.reducedMotion));
  if (sysBtn) sysBtn.setAttribute('aria-checked', String(state.reducedMotion));

  syncLiquidGlassTier();
  window.dispatchEvent(new CustomEvent('veta:motion-change', { detail: { reduced: state.reducedMotion } }));
}

function applyContrastState(highContrast) {
  state.highContrast = Boolean(highContrast);
  const root = document.documentElement;
  const btn = document.getElementById('btn-high-contrast');
  const sysBtn = document.getElementById('sys-switch-contrast');

  if (state.highContrast) {
    root.setAttribute('data-contrast', 'more');
  } else {
    root.removeAttribute('data-contrast');
  }
  if (btn) btn.setAttribute('aria-pressed', String(state.highContrast));
  if (sysBtn) sysBtn.setAttribute('aria-checked', String(state.highContrast));

  syncLiquidGlassTier();
  window.dispatchEvent(new CustomEvent('veta:contrast-change', { detail: { highContrast: state.highContrast } }));
}

function applyTransparencyState(reduceTransparency) {
  state.reduceTransparency = Boolean(reduceTransparency);
  const root = document.documentElement;
  const sysBtn = document.getElementById('sys-switch-transparency');

  if (state.reduceTransparency) {
    root.setAttribute('data-transparency', 'reduced');
  } else {
    root.removeAttribute('data-transparency');
  }
  if (sysBtn) sysBtn.setAttribute('aria-checked', String(state.reduceTransparency));

  syncLiquidGlassTier();
  window.dispatchEvent(
    new CustomEvent('veta:transparency-change', { detail: { reduceTransparency: state.reduceTransparency } })
  );
}

function syncPrismDockLens(tabName) {
  const dock = document.getElementById('prism-dock');
  if (!dock) return;

  const buttons = Array.from(dock.querySelectorAll('[data-v4-tab]'));
  const target =
    (tabName && dock.querySelector(`[data-v4-tab="${tabName}"]`)) ||
    dock.querySelector('[aria-selected="true"]') ||
    buttons[0];

  if (!target) return;

  const activeName = target.getAttribute('data-v4-tab');
  buttons.forEach((btn) => {
    const isSelected = btn.getAttribute('data-v4-tab') === activeName;
    btn.classList.toggle('is-active', isSelected);
    btn.setAttribute('aria-selected', String(isSelected));
    btn.setAttribute('tabindex', isSelected ? '0' : '-1');
  });

  const lens = document.getElementById('dock-lens');
  const fan = document.getElementById('dock-fan');
  const left = Number(target.offsetLeft || 0);
  const width = Number(target.offsetWidth || 0);
  if (lens && width > 0) {
    lens.style.left = `${left}px`;
    lens.style.width = `${width}px`;
  }
  if (fan && width > 0) {
    fan.style.left = `${Math.round(left + width / 2 - 75)}px`;
  }
}

function activateSpatialTabFallback(tabId) {
  const shell = document.getElementById('v4-viewport-shell');
  if (shell) shell.setAttribute('data-active-tab', tabId);

  document.querySelectorAll('#v4-stage-viewport [data-v4-panel]').forEach((panel) => {
    const active = panel.getAttribute('data-v4-panel') === tabId;
    panel.classList.toggle('is-active', active);
    panel.setAttribute('aria-hidden', String(!active));
    if (active) {
      panel.removeAttribute('inert');
    } else {
      panel.setAttribute('inert', '');
    }
  });

  const titleEl = document.getElementById('v4-active-tab-name');
  if (titleEl) titleEl.textContent = DOCK_TAB_TITLES[tabId] || tabId;

  syncPrismDockLens(tabId);
  window.dispatchEvent(new CustomEvent('veta:tab-change', { detail: { activeTab: tabId } }));
}

function createNotchMeterElement(pctInput, holoStatus = 'idle', roleClass = 'root') {
  const pct = Math.max(0, Math.min(100, parseInt(String(pctInput || '0'), 10) || 0));
  let litCount = Math.round((pct / 100) * 12);
  if (pct > 0 && litCount === 0) litCount = 1;

  const meter = document.createElement('span');
  meter.className = 'hv-notch-meter';
  meter.setAttribute('role', 'img');
  meter.setAttribute('data-role', roleClass || 'root');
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

function setupPrismDockLensSync() {
  window.addEventListener('resize', () => {
    const shell = document.getElementById('v4-viewport-shell');
    const activeTab = (shell && shell.getAttribute('data-active-tab')) || 'orbital';
    syncPrismDockLens(activeTab);
  }, { passive: true });

  syncPrismDockLens('orbital');
}

function setupGlassSpotlight() {
  document.addEventListener(
    'pointermove',
    (e) => {
      if (state.reducedMotion) return;
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      const card = target.closest('.v4-liquid-glass');
      if (!card || typeof card.getBoundingClientRect !== 'function') return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const mx = `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`;
      const my = `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`;
      card.style.setProperty('--mx', mx);
      card.style.setProperty('--my', my);
    },
    { passive: true }
  );
}

function setupA11yControls() {
  const osReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionReduced = readBoolPref(STORAGE_MOTION_KEY) || osReduced;
  const highContrast = readBoolPref(STORAGE_CONTRAST_KEY);
  const reduceTransparency = readBoolPref(STORAGE_TRANSPARENCY_KEY);

  const initialGlass = readPref(STORAGE_GLASS_KEY, document.documentElement.getAttribute('data-glass') || 'crystal');
  const initialFringe = readPref(STORAGE_FRINGE_KEY, document.documentElement.getAttribute('data-fringe') || 'vivid');
  const initialTilt = readPref(STORAGE_TILT_KEY, document.documentElement.getAttribute('data-tilt') || '3d');
  const initialSky = readPref(STORAGE_SKY_KEY, document.documentElement.getAttribute('data-sky') || 'hubble');
  const initialTheme = readPref(STORAGE_THEME_KEY, document.documentElement.getAttribute('data-theme') || 'dark');
  const savedBackdrop = readPref(STORAGE_BACKDROP_KEY, null);
  const initialBackdrop = savedBackdrop === null
    ? (document.documentElement.getAttribute('data-earth-backdrop') !== 'off')
    : savedBackdrop === 'true';

  applyGlassMode(initialGlass);
  applyFringeMode(initialFringe);
  applyTiltMode(initialTilt);
  applySkyMode(initialSky);
  applyTheme(initialTheme);
  applyEarthBackdrop(initialBackdrop);
  applyMotionState(motionReduced);
  applyContrastState(highContrast);
  applyTransparencyState(reduceTransparency);

  const toggleMotion = () => {
    const next = !state.reducedMotion;
    writeBoolPref(STORAGE_MOTION_KEY, next);
    applyMotionState(next);
  };

  const toggleContrast = () => {
    const next = !state.highContrast;
    writeBoolPref(STORAGE_CONTRAST_KEY, next);
    applyContrastState(next);
  };

  const toggleTransparency = () => {
    const next = !state.reduceTransparency;
    writeBoolPref(STORAGE_TRANSPARENCY_KEY, next);
    applyTransparencyState(next);
  };

  const btnGlass = document.getElementById('btn-glass-mode');
  if (btnGlass) btnGlass.addEventListener('click', cycleGlassMode);

  const btnFringe = document.getElementById('btn-fringe-mode');
  if (btnFringe) btnFringe.addEventListener('click', cycleFringeMode);

  const btnTilt = document.getElementById('btn-tilt-mode');
  if (btnTilt) btnTilt.addEventListener('click', cycleTiltMode);

  const btnSky = document.getElementById('btn-sky-mode');
  if (btnSky) btnSky.addEventListener('click', cycleSkyMode);

  document.querySelectorAll('[data-glass-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyGlassMode(btn.getAttribute('data-glass-preset'));
    });
  });

  document.querySelectorAll('[data-fringe-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFringeMode(btn.getAttribute('data-fringe-preset'));
    });
  });

  document.querySelectorAll('[data-tilt-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTiltMode(btn.getAttribute('data-tilt-preset'));
    });
  });

  document.querySelectorAll('[data-sky-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applySkyMode(btn.getAttribute('data-sky-preset'));
    });
  });

  const btnTheme = document.getElementById('btn-theme-toggle');
  if (btnTheme) {
    btnTheme.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });
  }

  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.getAttribute('data-theme-choice'));
    });
  });

  const sysBackdrop = document.getElementById('sys-switch-earth-backdrop');
  if (sysBackdrop) {
    sysBackdrop.addEventListener('click', () => {
      applyEarthBackdrop(!state.earthBackdrop);
    });
  }

  const btnMotion = document.getElementById('btn-reduced-motion');
  if (btnMotion) btnMotion.addEventListener('click', toggleMotion);
  const sysMotion = document.getElementById('sys-switch-motion');
  if (sysMotion) sysMotion.addEventListener('click', toggleMotion);

  const btnContrast = document.getElementById('btn-high-contrast');
  if (btnContrast) btnContrast.addEventListener('click', toggleContrast);
  const sysContrast = document.getElementById('sys-switch-contrast');
  if (sysContrast) sysContrast.addEventListener('click', toggleContrast);

  const sysTransparency = document.getElementById('sys-switch-transparency');
  if (sysTransparency) sysTransparency.addEventListener('click', toggleTransparency);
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
    btn.setAttribute('title', nextCollapsed ? 'Expand panel' : 'Collapse panel');
    window.dispatchEvent(new CustomEvent('veta:inspector-toggle', { detail: { panelId, collapsed: nextCollapsed } }));
  });
}

function attachOrbFallback(imgEl, containerEl) {
  imgEl.addEventListener('error', () => {
    imgEl.remove();
    if (!containerEl.querySelector('.harness-orb-fallback')) {
      const svg = buildSvgNode(FALLBACK_ORB_SPEC);
      if (containerEl.firstChild) containerEl.insertBefore(svg, containerEl.firstChild);
      else containerEl.appendChild(svg);
    }
  });
}

function getBrandSvgElement(harnessId) {
  return buildSvgNode(MONOGRAM_SPECS[harnessId] || FALLBACK_BRAND_SPEC);
}

function renderBrandBadgeContent(harness, badgeEl) {
  badgeEl.replaceChildren();
  if (harness.brandSvg) {
    const brandImg = document.createElement('img');
    brandImg.src = harness.brandSvg;
    brandImg.alt = '';
    brandImg.width = 10;
    brandImg.height = 10;
    brandImg.addEventListener('error', () => {
      badgeEl.replaceChildren(getBrandSvgElement(harness.id));
    });
    badgeEl.appendChild(brandImg);
  } else {
    badgeEl.appendChild(getBrandSvgElement(harness.id));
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

function matchesClusterFilter(harness, cluster) {
  if (!cluster || cluster === 'all') return true;
  if (cluster === 'cloud' || cluster === 'mapped') return Boolean(harness.mapped);
  if (cluster === 'local') return !harness.mapped;
  return true;
}

function renderOrbitalTicker() {
  const ticker = document.getElementById('orbital-ticker');
  if (!ticker) return;

  const selected = HARNESS_PROVENANCE.find((h) => h.id === state.selectedHarnessId) || HARNESS_PROVENANCE[0];
  const others = HARNESS_PROVENANCE.filter((h) => h.id !== selected.id).slice(0, 2);
  const feed = [selected, ...others];

  const nodes = [];
  const badge = document.createElement('span');
  badge.className = 'v4-badge is-amber';
  badge.textContent = 'Design Sample';
  nodes.push(badge);

  feed.forEach((h) => {
    const item = document.createElement('span');
    item.className = 'orbital-ticker-item';

    const glyph = document.createElement('span');
    glyph.className = `status-glyph is-${h.statusKey}`;
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = h.statusGlyph;

    const text = document.createElement('span');
    text.textContent = ` ${h.name} · ${h.sampleLoadPct}% · ${h.sampleLatency}`;

    item.append(glyph, text);
    nodes.push(item);

    const div = document.createElement('span');
    div.className = 'orbital-divider';
    div.setAttribute('aria-hidden', 'true');
    nodes.push(div);
  });

  if (nodes.length > 1 && nodes[nodes.length - 1].className === 'orbital-divider') {
    nodes.pop();
  }
  ticker.replaceChildren(...nodes);
}

function renderHarnessDock() {
  const listEl = document.getElementById('harness-dock-list');
  const emptyEl = document.getElementById('dock-empty');
  const countEl = document.getElementById('dock-count');
  if (!listEl) return;

  const query = state.filterText.trim().toLowerCase();
  const filtered = HARNESS_PROVENANCE.filter((h) => {
    if (!matchesClusterFilter(h, state.clusterFilter)) return false;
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

  listEl.replaceChildren();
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
    if (harness.roleClass) btn.setAttribute('data-role', harness.roleClass);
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

    const statusBadge = document.createElement('span');
    statusBadge.className = `status-glyph is-${harness.holoStatus || harness.statusKey}`;
    statusBadge.title = `Design Sample: ${harness.holoLabel || harness.statusLabel}`;
    statusBadge.setAttribute('aria-label', `${harness.holoLabel || harness.statusLabel} (Design Sample)`);
    statusBadge.textContent = `${harness.holoGlyph || harness.statusGlyph} ${harness.sampleLatency}`;
    top.append(name, statusBadge);

    const role = document.createElement('span');
    role.className = 'harness-row-role';
    role.textContent = harness.shortRole || harness.role;

    const locRow = document.createElement('span');
    locRow.className = 'harness-row-meta-row';
    const loc = document.createElement('span');
    loc.className = 'harness-row-location';
    if (harness.mapped) {
      const city = harness.locationChip.split('·')[0].trim();
      loc.textContent = `${city} · ${harness.sampleLoadPct}%`;
    } else {
      loc.textContent = harness.locationChip;
    }
    const notchMeter = createNotchMeterElement(harness.sampleContextPct, harness.holoStatus, harness.roleClass);
    locRow.append(loc, notchMeter);

    content.append(top, role, locRow);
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
  const routesEl = document.getElementById('inspector-routes');
  const queueEl = document.getElementById('inspector-queue-summary');
  const telemetryEl = document.getElementById('inspector-telemetry');
  const tasksEl = document.getElementById('inspector-tasks');
  const disclosureEl = document.getElementById('inspector-disclosure-badge');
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
  if (routesEl) routesEl.textContent = harness.sampleRoute;
  if (queueEl) queueEl.textContent = harness.sampleQueueSummary;
  if (telemetryEl) telemetryEl.textContent = harness.telemetryDetail;
  if (tasksEl) tasksEl.textContent = `${harness.sampleTask} (Design Sample)`;
  if (disclosureEl) {
    disclosureEl.textContent = harness.mapped
      ? 'Design Sample · Illustrative anchor'
      : 'Design Sample · Local unmapped';
  }

  if (orbWrap) {
    const img = document.createElement('img');
    img.id = 'inspector-orb-img';
    img.src = harness.orb;
    img.alt = `${harness.name} thinking orb`;
    orbWrap.replaceChildren(img);
    attachOrbFallback(img, orbWrap);
  }

  if (brandWrap) {
    if (harness.brandSvg) {
      const img = document.createElement('img');
      img.id = 'inspector-brand-img';
      img.src = harness.brandSvg;
      img.alt = '';
      img.addEventListener('error', () => {
        brandWrap.replaceChildren(getBrandSvgElement(harness.id));
      });
      brandWrap.replaceChildren(img);
    } else {
      brandWrap.replaceChildren(getBrandSvgElement(harness.id));
    }
  }

  const routesSection = routesEl ? routesEl.closest('.inspector-well') : null;
  if (routesSection) {
    let ctxRow = document.getElementById('inspector-context-row');
    if (!ctxRow) {
      const dl = routesSection.querySelector('.inspector-dl');
      if (dl) {
        ctxRow = document.createElement('div');
        ctxRow.id = 'inspector-context-row';
        ctxRow.className = 'inspector-dl-row';
        const dt = document.createElement('dt');
        dt.className = 'inspector-dt';
        dt.textContent = 'Context window (Sample)';
        const dd = document.createElement('dd');
        dd.id = 'inspector-context-meter-dd';
        dd.className = 'inspector-dd hv-meter-dd';
        ctxRow.append(dt, dd);
        dl.appendChild(ctxRow);
      }
    }
    const dd = document.getElementById('inspector-context-meter-dd');
    if (dd) {
      const meter = createNotchMeterElement(harness.sampleContextPct, harness.holoStatus, harness.roleClass);
      const val = document.createElement('span');
      val.className = 'dense-mono';
      val.textContent = harness.sampleContextPct || '0%';
      dd.replaceChildren(meter, val);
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
  renderOrbitalTicker();

  const inspector = document.getElementById('harness-inspector');
  const toggleBtn = document.getElementById('btn-toggle-inspector');
  if (inspector && inspector.getAttribute('data-collapsed') === 'true') {
    inspector.setAttribute('data-collapsed', 'false');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.textContent = 'Hide';
      toggleBtn.setAttribute('title', 'Collapse inspector');
    }
    window.dispatchEvent(new CustomEvent('veta:inspector-toggle', { detail: { panelId: 'harness-inspector', collapsed: false } }));
  }

  window.dispatchEvent(new CustomEvent('veta:harness-select', { detail: { harness } }));
}

function setupDockSearch() {
  const input = document.getElementById('harness-search');
  const clearBtn = document.getElementById('dock-clear-filter');

  const clearSearchFilter = (focusInput = true) => {
    state.filterText = '';
    state.clusterFilter = 'all';
    if (input) input.value = '';
    document.querySelectorAll('[data-orbital-cluster]').forEach((btn) => {
      const active = btn.getAttribute('data-orbital-cluster') === 'all';
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    renderHarnessDock();
    if (input && focusInput) input.focus();
  };

  document.querySelectorAll('[data-orbital-cluster]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.clusterFilter = btn.getAttribute('data-orbital-cluster') || 'all';
      document.querySelectorAll('[data-orbital-cluster]').forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      renderHarnessDock();
    });
  });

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

  const wireToggle = (id, stateKey, eventName) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      state[stateKey] = !state[stateKey];
      btn.classList.toggle('is-active', state[stateKey]);
      btn.setAttribute('aria-pressed', String(state[stateKey]));
      window.dispatchEvent(new CustomEvent(eventName, { detail: { enabled: state[stateKey] } }));
    });
  };
  wireToggle('btn-globe-spin', 'globeSpin', 'veta:globe-spin-change');
  wireToggle('btn-globe-arcs', 'globeArcs', 'veta:globe-arcs-change');
  wireToggle('btn-globe-labels', 'globeLabels', 'veta:globe-labels-change');

  const unmappedBtn = document.getElementById('btn-focus-unmapped');
  if (unmappedBtn) {
    unmappedBtn.addEventListener('click', () => {
      const unmapped = HARNESS_PROVENANCE.filter((h) => !h.mapped);
      if (unmapped.length === 0) return;
      const target = unmapped[state.unmappedCycleIndex % unmapped.length];
      state.unmappedCycleIndex += 1;
      state.filterText = '';
      state.clusterFilter = 'all';
      const searchInput = document.getElementById('harness-search');
      if (searchInput) searchInput.value = '';
      document.querySelectorAll('[data-orbital-cluster]').forEach((btn) => {
        const active = btn.getAttribute('data-orbital-cluster') === 'all';
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      renderHarnessDock();
      selectHarness(target.id);
    });
  }

  const toFleetBtn = document.getElementById('btn-orbital-to-fleet');
  if (toFleetBtn) {
    toFleetBtn.addEventListener('click', () => {
      if (window.__vetaTabs && typeof window.__vetaTabs.selectTab === 'function') {
        window.__vetaTabs.selectTab('fleet');
      } else {
        activateSpatialTabFallback('fleet');
      }
    });
  }

  const toPipelinesBtn = document.getElementById('btn-orbital-to-pipelines');
  if (toPipelinesBtn) {
    toPipelinesBtn.addEventListener('click', () => {
      if (window.__vetaTabs && typeof window.__vetaTabs.selectTab === 'function') {
        window.__vetaTabs.selectTab('pipelines');
      } else {
        activateSpatialTabFallback('pipelines');
      }
    });
  }
}

function init() {
  setupA11yControls();
  setupPrismDockLensSync();
  setupGlassSpotlight();
  setupCollapsiblePanel('harness-dock', 'btn-toggle-dock', 'Show', 'Hide');
  setupCollapsiblePanel('harness-inspector', 'btn-toggle-inspector', 'Show', 'Hide');
  setupDockSearch();
  setupOrbitalControls();

  const scrollArea = document.getElementById('dock-scroll-area');
  if (scrollArea) {
    scrollArea.addEventListener('scroll', syncDockScrollCue, { passive: true });
  }
  window.addEventListener('resize', syncDockScrollCue, { passive: true });

  renderHarnessDock();
  const initialHarness = HARNESS_PROVENANCE.find((h) => h.id === state.selectedHarnessId);
  renderInspector(initialHarness);
  renderOrbitalTicker();

  window.VetaV3Shell = {
    getHarnesses: () => HARNESS_PROVENANCE.map((h) => ({ ...h })),
    getBrandSvgFallback: (id) => getBrandSvgElement(id),
    buildNotchMeter: createNotchMeterElement,
    selectHarness,
    syncViewpoint: syncViewpointButtons,
    setGlassMode: applyGlassMode,
    cycleGlassMode,
    setFringeMode: applyFringeMode,
    cycleFringeMode,
    setTiltMode: applyTiltMode,
    cycleTiltMode,
    setSkyMode: applySkyMode,
    cycleSkyMode,
    syncPrismDockLens,
    setTheme: applyTheme,
    setEarthBackdrop: applyEarthBackdrop,
    setReducedMotion: (reduced) => {
      writeBoolPref(STORAGE_MOTION_KEY, Boolean(reduced));
      applyMotionState(Boolean(reduced));
    },
    setHighContrast: (hc) => {
      writeBoolPref(STORAGE_CONTRAST_KEY, Boolean(hc));
      applyContrastState(Boolean(hc));
    },
    setReduceTransparency: (rt) => {
      writeBoolPref(STORAGE_TRANSPARENCY_KEY, Boolean(rt));
      applyTransparencyState(Boolean(rt));
    },
    getState: () => ({ ...state })
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
