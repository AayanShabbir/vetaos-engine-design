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
    shortRole: 'Synthesis & core',
    role: 'Synthesis & core engineering harness',
    roleClass: 'engineer',
    cluster: 'cloud',
    earthAnchorId: 'claude',
    location: 'San Francisco, CA',
    locationChip: 'SF · HQ',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 37.7749,
    lon: -122.4194,
    locationType: 'Public corporate HQ (inference region unverified)',
    precision: 'Illustrative city anchor; office and execution locations unverified',
    source: 'Anthropic public HQ',
    harnessToken: '--hv-harness-claude',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'blue',
    statusGlyph: '●',
    statusLabel: 'Active',
    holoStatus: 'working',
    holoGlyph: '●',
    holoLabel: 'Working',
    gateState: 'AWAITING APPROVAL',
    workspaceMode: 'branch',
    repairCount: '1/3',
    verifierName: 'Codex',
    sampleLoadPct: 68,
    sampleLatency: '14 ms',
    sampleQueue: 2,
    sampleContextPct: '42%',
    sampleHeartbeat: '14s ago',
    sampleTask: 'pipeline: Worker Execution (Core)',
    sampleRoute: 'Core engineering lane · branch isolation',
    sampleQueueSummary: '2 queued · 1 active',
    sampleTools: 'read_file · write_file · edit_file · run_command',
    sampleRules: 'Branch isolation · safe textContent DOM · zero Savant APIs',
    sampleTrace: [
      '11:04:12 Verified tokens.json 1:1 sync',
      '11:04:28 Wired 6-tab pure-design handlers',
      '11:04:41 Awaiting Codex independent gate approval'
    ],
    orb: './assets/sprites/orbs/dark-shaping-64.png',
    mascot: './assets/sprites/mascots/clawd-idle.png',
    mascotActive: './assets/sprites/mascots/clawd-typing.png',
    brandSvg: './assets/sprites/brands/anthropic.svg',
    modelAsset: './assets/models/claude.glb',
    mapped: true
  },
  {
    id: 'codex',
    name: 'Codex',
    shortRole: 'Architecture & verify',
    role: 'Architecture & independent verification',
    roleClass: 'architect',
    cluster: 'cloud',
    earthAnchorId: 'codex',
    location: 'San Francisco, CA',
    locationChip: 'SF · HQ',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 37.764,
    lon: -122.411,
    locationType: 'Public corporate HQ (compute region unverified)',
    precision: 'Illustrative city anchor; office and execution locations unverified',
    source: 'OpenAI public HQ',
    harnessToken: '--hv-harness-codex',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'green',
    statusGlyph: '✓',
    statusLabel: 'Verified',
    holoStatus: 'working',
    holoGlyph: '●',
    holoLabel: 'Working',
    gateState: 'BLOCKED',
    workspaceMode: 'share',
    repairCount: '0/3',
    verifierName: 'Gemini',
    sampleLoadPct: 44,
    sampleLatency: '22 ms',
    sampleQueue: 1,
    sampleContextPct: '28%',
    sampleHeartbeat: '22s ago',
    sampleTask: 'phase: Independent Verify',
    sampleRoute: 'Architecture & verify lane · share isolation',
    sampleQueueSummary: '1 queued · 0 active',
    sampleTools: 'read_file · run_command · verify_gate',
    sampleRules: 'Independent verification · preserve js/earth.js',
    sampleTrace: [
      '10:58:04 Checked HARNESS_PROVENANCE 10-harness contract',
      '10:58:19 Verified WCAG AA contrast pairs'
    ],
    orb: './assets/sprites/orbs/dark-solving-64.png',
    mascot: './assets/sprites/mascots/lh-codex.svg',
    brandSvg: null,
    modelAsset: './assets/models/codex.glb',
    mapped: true
  },
  {
    id: 'cursor',
    name: 'Cursor',
    shortRole: 'Interactive IDE',
    role: 'Interactive IDE & UI polish harness',
    roleClass: 'engineer',
    cluster: 'cloud',
    earthAnchorId: null,
    location: 'Location unavailable',
    locationChip: 'Unmapped',
    coords: 'Withheld / Unmapped',
    lat: null,
    lon: null,
    locationType: 'Location unavailable',
    precision: 'Unmapped',
    source: 'Location unavailable',
    harnessToken: '--hv-harness-cursor',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'neutral',
    statusGlyph: '○',
    statusLabel: 'Idle',
    holoStatus: 'idle',
    holoGlyph: '○',
    holoLabel: 'Idle',
    gateState: 'UNVERIFIED',
    workspaceMode: 'share',
    repairCount: '0/3',
    verifierName: 'Antigravity',
    sampleLoadPct: 24,
    sampleLatency: '29 ms',
    sampleQueue: 0,
    sampleContextPct: '12%',
    sampleHeartbeat: '1m ago',
    sampleTask: 'parallel: UI Polish & Local Lint',
    sampleRoute: 'Interactive IDE lane · share isolation',
    sampleQueueSummary: '0 queued · standby',
    sampleTools: 'edit_file · read_file · lint_check',
    sampleRules: 'Zero raw hex in engine.css · 1440x900 typography',
    sampleTrace: [
      '10:35:11 Aligned Prism Dock & control bar centerlines',
      '10:35:40 Waiting on Antigravity gate check'
    ],
    orb: './assets/sprites/orbs/dark-searching-64.png',
    mascot: './assets/sprites/mascots/cursor.svg',
    brandSvg: null,
    modelAsset: null,
    mapped: false
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    shortRole: 'Search & research',
    role: 'Search & research harness',
    roleClass: 'engineer',
    cluster: 'cloud',
    earthAnchorId: 'perplexity',
    location: 'San Francisco, CA',
    locationChip: 'SF · HQ',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 37.791,
    lon: -122.402,
    locationType: 'Public corporate HQ (inference region unverified)',
    precision: 'Illustrative city anchor; office and execution locations unverified',
    source: 'Cursor IDE Public HQ',
    harnessToken: '--hv-harness-cursor',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'neutral',
    statusGlyph: '○',
    statusLabel: 'Idle',
    holoStatus: 'idle',
    holoGlyph: '○',
    holoLabel: 'Idle',
    gateState: 'UNVERIFIED',
    workspaceMode: 'share',
    repairCount: '0/3',
    verifierName: 'Antigravity',
    sampleLoadPct: 24,
    sampleLatency: '37 ms',
    sampleQueue: 0,
    sampleContextPct: '19%',
    sampleHeartbeat: '2m ago',
    sampleTask: 'Research and source review',
    sampleRoute: 'Interactive IDE lane · share isolation',
    sampleQueueSummary: '0 queued · standby',
    sampleTools: 'edit_file · read_file · lint_check',
    sampleRules: 'Zero raw hex in engine.css · 1440x900 typography',
    sampleTrace: [
      '10:35:11 Aligned Prism Dock & control bar centerlines',
      '10:35:40 Waiting on Antigravity gate check'
    ],
    orb: './assets/sprites/orbs/dark-searching-64.png',
    mascot: './assets/sprites/mascots/cursor.svg',
    brandSvg: null,
    modelAsset: null,
    mapped: true
  },
  {
    id: 'gemini',
    name: 'Gemini',
    shortRole: 'Multimodal & design',
    role: 'Multimodal design & research harness',
    roleClass: 'designer',
    cluster: 'cloud',
    earthAnchorId: 'gemini',
    location: 'London, UK',
    locationChip: 'London · HQ',
    coords: 'Illustrative city anchor; not an office or execution location',
    lat: 51.5349,
    lon: -0.1257,
    locationType: 'Public research HQ (inference region unverified)',
    precision: 'Illustrative city anchor; office and execution locations unverified',
    source: 'Google DeepMind HQ in London',
    harnessToken: '--hv-harness-gemini',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'green',
    statusGlyph: '✓',
    statusLabel: 'Verified',
    holoStatus: 'working',
    holoGlyph: '●',
    holoLabel: 'Working',
    gateState: 'VERIFIED',
    workspaceMode: 'inherit',
    repairCount: '0/3',
    verifierName: 'Claude',
    sampleLoadPct: 76,
    sampleLatency: '18 ms',
    sampleQueue: 3,
    sampleContextPct: '56%',
    sampleHeartbeat: '8s ago',
    sampleTask: 'parallel: Tokens + Shell UI',
    sampleRoute: 'Design & research lane · inherit workspace',
    sampleQueueSummary: '3 queued · 1 active',
    sampleTools: 'read_file · write_file · vision_analyze',
    sampleRules: 'Zero raw hex in engine.css · 45-deg chamfers',
    sampleTrace: [
      '11:02:09 Synced 7 --hv-harness-* spectral tokens',
      '11:02:44 Validated Prism Dock lens & tilted wings'
    ],
    orb: './assets/sprites/orbs/dark-weaving-64.png',
    mascot: './assets/sprites/brands/googlegemini.svg',
    brandSvg: './assets/sprites/brands/googlegemini.svg',
    modelAsset: './assets/models/gemini.glb',
    mapped: true
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    shortRole: 'Orchestrator kernel',
    role: 'Orchestrator & workflow kernel',
    roleClass: 'root',
    cluster: 'cloud',
    earthAnchorId: null,
    location: 'Location unavailable',
    locationChip: 'Unmapped',
    coords: 'Withheld / Unmapped',
    lat: null,
    lon: null,
    locationType: 'Location unavailable',
    precision: 'Unmapped',
    source: 'Location unavailable',
    harnessToken: '--hv-harness-antigravity',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'green',
    statusGlyph: '✓',
    statusLabel: 'Verified',
    holoStatus: 'working',
    holoGlyph: '●',
    holoLabel: 'Working',
    gateState: 'VERIFIED',
    workspaceMode: 'inherit',
    repairCount: '0/3',
    verifierName: 'Codex',
    sampleLoadPct: 72,
    sampleLatency: '11 ms',
    sampleQueue: 2,
    sampleContextPct: '38%',
    sampleHeartbeat: '6s ago',
    sampleTask: 'phase: Intake & Lock',
    sampleRoute: 'Orchestrator kernel · run_workflow',
    sampleQueueSummary: '2 queued · 1 active',
    sampleTools: 'run_workflow · invoke_subagent · send_message',
    sampleRules: 'Epistemic gate enforcement · zero Savant APIs',
    sampleTrace: [
      '11:04:02 Dispatched parallel Tokens + Shell UI phase',
      '11:04:18 Verified 10-harness control plane lock',
      '11:04:36 Awaiting Worker Execution signoff'
    ],
    orb: './assets/sprites/orbs/dark-working-64.png',
    mascot: './assets/sprites/mascots/grokbot-blob-orange.svg',
    brandSvg: null,
    modelAsset: './assets/models/engine-core.glb',
    mapped: false
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    shortRole: 'Deep reasoning',
    role: 'Reasoning & research harness',
    roleClass: 'verifier',
    cluster: 'cloud',
    earthAnchorId: 'deepseek',
    location: 'Hangzhou, China',
    locationChip: 'Hangzhou · HQ',
    coords: 'Illustrative cloud relay anchor; not an office or execution location',
    lat: 30.2741,
    lon: 120.1551,
    locationType: 'APAC Cloud Relay (approximate location)',
    precision: 'Illustrative cloud relay anchor; execution host unverified',
    source: 'Illustrative Hangzhou anchor',
    harnessToken: '--hv-harness-hermes',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'amber',
    statusGlyph: '▲',
    statusLabel: 'Blocked',
    holoStatus: 'attention',
    holoGlyph: '▲',
    holoLabel: 'Attention',
    gateState: 'BLOCKED',
    workspaceMode: 'branch',
    repairCount: '2/3',
    verifierName: 'Codex',
    sampleLoadPct: 52,
    sampleLatency: '88 ms',
    sampleQueue: 1,
    sampleContextPct: '64%',
    sampleHeartbeat: '4m ago',
    sampleTask: 'Model evaluation and reasoning review',
    sampleRoute: 'Worker & test runner · branch isolation',
    sampleQueueSummary: '1 queued · blocked gate',
    sampleTools: 'run_command · read_file · test_runner',
    sampleRules: 'Repair budget capped at 3 attempts · red-green SHA',
    sampleTrace: [
      '10:15:02 Executed test_design_system.py & test_engine_ui.cjs',
      '10:15:48 Gate BLOCKED — awaiting Codex re-verify (2/3)'
    ],
    orb: './assets/sprites/orbs/dark-composing-64.png',
    mascot: './assets/sprites/mascots/grokbot-icon.svg',
    brandSvg: null,
    modelAsset: null,
    mapped: true
  },
  {
    id: 'grok',
    name: 'Grok',
    shortRole: 'Reasoning & search',
    role: 'Reasoning & search harness',
    roleClass: 'root',
    cluster: 'cloud',
    earthAnchorId: 'xai',
    location: 'US Cloud Relay',
    locationChip: 'US · Relay',
    coords: 'Illustrative cloud relay anchor; not an office or execution location',
    lat: 35.1495,
    lon: -90.049,
    locationType: 'US Cloud Relay (approximate location)',
    precision: 'Illustrative cloud relay anchor; execution host unverified',
    source: 'Illustrative Memphis anchor',
    harnessToken: '--hv-harness-antigravity',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'green',
    statusGlyph: '✓',
    statusLabel: 'Verified',
    holoStatus: 'working',
    holoGlyph: '●',
    holoLabel: 'Working',
    gateState: 'VERIFIED',
    workspaceMode: 'inherit',
    repairCount: '0/3',
    verifierName: 'Codex',
    sampleLoadPct: 72,
    sampleLatency: '33 ms',
    sampleQueue: 2,
    sampleContextPct: '47%',
    sampleHeartbeat: '19s ago',
    sampleTask: 'Cross-model risk assessment',
    sampleRoute: 'Orchestrator kernel · run_workflow',
    sampleQueueSummary: '2 queued · 1 active',
    sampleTools: 'run_workflow · invoke_subagent · send_message',
    sampleRules: 'Epistemic gate enforcement · zero Savant APIs',
    sampleTrace: [
      '11:04:02 Dispatched parallel Tokens + Shell UI phase',
      '11:04:18 Verified 10-harness control plane lock',
      '11:04:36 Awaiting Worker Execution signoff'
    ],
    orb: './assets/sprites/orbs/dark-working-64.png',
    mascot: './assets/sprites/mascots/grokbot-blob-orange.svg',
    brandSvg: null,
    modelAsset: './assets/models/engine-core.glb',
    mapped: true
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    shortRole: 'Coding agent',
    role: 'Coding agent harness',
    roleClass: 'engineer',
    cluster: 'local',
    earthAnchorId: null,
    location: 'Location unavailable',
    locationChip: 'Unmapped',
    coords: 'Withheld / Unmapped',
    lat: null,
    lon: null,
    locationType: 'Location unavailable',
    precision: 'Private / Unmapped',
    source: 'Location unavailable',
    harnessToken: '--hv-harness-ollama',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — local runtime offline',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'neutral',
    statusGlyph: '⊘',
    statusLabel: 'Offline',
    holoStatus: 'offline',
    holoGlyph: '⊘',
    holoLabel: 'Offline',
    gateState: 'UNVERIFIED',
    workspaceMode: 'inherit',
    repairCount: '0/3',
    verifierName: 'Codex',
    sampleLoadPct: 0,
    sampleLatency: '—',
    sampleQueue: 0,
    sampleContextPct: '0%',
    sampleHeartbeat: '—',
    sampleTask: 'phase: Release Signoff',
    sampleRoute: 'Private local host · coordinates withheld',
    sampleQueueSummary: '0 queued · offline',
    sampleTools: 'local_infer · read_file',
    sampleRules: 'Privacy safeguard · coordinates never plotted on Earth',
    sampleTrace: [
      '09:12:00 Enforced private coordinate safeguard (unmapped)',
      '09:14:10 Local model runtime standing by'
    ],
    orb: './assets/sprites/orbs/dark-breathing-64.png',
    mascot: './assets/sprites/mascots/deepseek.svg',
    brandSvg: null,
    modelAsset: null,
    mapped: false
  },
  {
    id: 'hermes',
    name: 'Hermes',
    shortRole: 'Autonomous worker',
    role: 'Autonomous worker & test runner',
    roleClass: 'verifier',
    cluster: 'cloud',
    earthAnchorId: null,
    location: 'Location unavailable',
    locationChip: 'Unmapped',
    coords: 'Withheld / Unmapped',
    lat: null,
    lon: null,
    locationType: 'Location unavailable',
    precision: 'Unmapped',
    source: 'Location unavailable',
    harnessToken: '--hv-harness-hermes',
    telemetryState: 'Unavailable',
    telemetryDetail: 'Unavailable — no live collector wired',
    tasksDetail: 'Design sample only — no live backend',
    statusKey: 'amber',
    statusGlyph: '▲',
    statusLabel: 'Blocked',
    holoStatus: 'attention',
    holoGlyph: '▲',
    holoLabel: 'Attention',
    gateState: 'AWAITING APPROVAL',
    workspaceMode: 'branch',
    repairCount: '2/3',
    verifierName: 'Codex',
    sampleLoadPct: 52,
    sampleLatency: '103 ms',
    sampleQueue: 1,
    sampleContextPct: '71%',
    sampleHeartbeat: '7m ago',
    sampleTask: 'phase: Red-Green SHA Gate',
    sampleRoute: 'Worker & test runner · branch isolation',
    sampleQueueSummary: '1 queued · blocked gate',
    sampleTools: 'run_command · read_file · test_runner',
    sampleRules: 'Repair budget capped at 3 attempts · red-green SHA',
    sampleTrace: [
      '10:15:02 Executed test_design_system.py & test_engine_ui.cjs',
      '10:15:48 Gate BLOCKED — awaiting Codex re-verify (2/3)'
    ],
    orb: './assets/sprites/orbs/dark-composing-64.png',
    mascot: './assets/sprites/mascots/grokbot-icon.svg',
    brandSvg: null,
    modelAsset: null,
    mapped: false
  }
];
// Models are illustrative fixtures shared with Settings, not live telemetry.
HARNESS_PROVENANCE.forEach((h, i) => { h.sampleSpend = [0.88, 0.53, 0.22, 0.12, 0.61, 0.40, 0.29, 0.38, 0, 0.69][i]; h.model = window.VetaOrbs?.harnesses.find(spec => spec.id === h.id)?.model || ''; });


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
  antigravity: {
    attrs: { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    shapes: [
      { tag: 'polygon', attrs: { points: '8,1.5 14,13 8,10.2 2,13', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linejoin': 'round' } },
      { tag: 'circle', attrs: { cx: '8', cy: '6.8', r: '1.4', fill: 'currentColor' } }
    ]
  },
  codex: {
    attrs: { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    shapes: [
      { tag: 'polygon', attrs: { points: '8,1.5 13.5,4.7 13.5,11.3 8,14.5 2.5,11.3 2.5,4.7', stroke: 'currentColor', 'stroke-width': '1.5' } },
      { tag: 'circle', attrs: { cx: '8', cy: '8', r: '2.2', fill: 'currentColor' } }
    ]
  },
  hermes: {
    attrs: { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    shapes: [
      { tag: 'path', attrs: { d: 'M8 1.5L13.5 8L8 14.5L2.5 8L8 1.5Z', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linejoin': 'round' } },
      { tag: 'path', attrs: { d: 'M5.5 8H10.5', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' } }
    ]
  },
  cursor: {
    attrs: { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    shapes: [
      { tag: 'path', attrs: { d: 'M3.5 2.5L13 7.5L8.2 9L6.5 13.5L3.5 2.5Z', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linejoin': 'round' } }
    ]
  },
  ollama: {
    attrs: { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
    shapes: [
      { tag: 'rect', attrs: { x: '2.5', y: '3', width: '11', height: '10', rx: '3', stroke: 'currentColor', 'stroke-width': '1.5' } },
      { tag: 'circle', attrs: { cx: '6', cy: '8', r: '1.1', fill: 'currentColor' } },
      { tag: 'circle', attrs: { cx: '10', cy: '8', r: '1.1', fill: 'currentColor' } }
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
const STORAGE_FRINGE_KEY = 'vetaos.h8.fringeMode';
const STORAGE_TILT_KEY = 'vetaos.h7.tiltMode';
const STORAGE_SKY_KEY = 'vetaos.h8.skyMode';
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

const SKY_CYCLE = ['studio', 'hubble', 'void'];
const SKY_META = {
  studio: { label: 'Studio' },
  hubble: { label: 'Hubble' },
  void: { label: 'Void' }
};

const DOCK_TAB_TITLES = {
  orbital: 'Map',
  pipelines: 'Pipelines',
  fleet: 'Fleet',
  overview: 'Overview',
  knowledge: 'Vault',
  system: 'System'
};

const state = {
  selectedHarnessId: 'antigravity',
  activeMessagedHarnessId: null,
  filterText: '',
  clusterFilter: 'all',
  viewpoint: 'reset',
  unmappedCycleIndex: 0,
  reducedMotion: false,
  highContrast: false,
  reduceTransparency: false,
  glassMode: 'crystal',
  fringeMode: 'subtle',
  tiltMode: 'flat',
  skyMode: 'studio',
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
  const next = FRINGE_CYCLE.includes(mode) ? mode : 'subtle';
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
  const next = TILT_CYCLE.includes(normalized) ? normalized : 'flat';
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
  const requested = mode === 'aurora' ? 'hubble' : mode;
  const next = SKY_CYCLE.includes(requested) ? requested : 'studio';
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
    if (isSelected) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
    btn.setAttribute('tabindex', isSelected ? '0' : '-1');
  });

  const lens = document.getElementById('dock-lens');
  const fan = document.getElementById('dock-fan');
  if (lens || fan) {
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

function createNotchMeterElement(pctInput, holoStatus = 'idle', roleClass = 'root', harnessId = null) {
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

function setupPrismDockLensSync() {
  window.addEventListener('resize', () => {
    const shell = document.getElementById('v4-viewport-shell');
    const activeTab = (shell && shell.getAttribute('data-active-tab')) || 'orbital';
    syncPrismDockLens(activeTab);
  }, { passive: true });

  syncPrismDockLens('orbital');
}

function setupCyberHover() {
  /* Intentionally disabled: CSS 140ms restrained silver glass hover transitions replace JS character decode animation for 0-glitch performance. */
}

function setupA11yControls() {
  const osReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionReduced = readBoolPref(STORAGE_MOTION_KEY) || osReduced;
  const highContrast = readBoolPref(STORAGE_CONTRAST_KEY);
  const reduceTransparency = readBoolPref(STORAGE_TRANSPARENCY_KEY);

  const initialGlass = readPref(STORAGE_GLASS_KEY, document.documentElement.getAttribute('data-glass') || 'crystal');
  const initialFringe = readPref(STORAGE_FRINGE_KEY, document.documentElement.getAttribute('data-fringe') || 'subtle');
  const initialTilt = readPref(STORAGE_TILT_KEY, document.documentElement.getAttribute('data-tilt') || 'flat');
  const initialSky = readPref(STORAGE_SKY_KEY, document.documentElement.getAttribute('data-sky') || 'studio');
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
  if (cluster === 'local') return harness.cluster === 'local';
  return true;
}

function getGateBadgeMeta(gateState) {
  const normalized = String(gateState || 'UNVERIFIED').toUpperCase();
  if (normalized === 'VERIFIED') return { cls: 'is-green', glyph: '✓', label: 'VERIFIED' };
  if (normalized === 'AWAITING APPROVAL') return { cls: 'is-amber', glyph: '◆', label: 'AWAITING APPROVAL' };
  if (normalized === 'BLOCKED') return { cls: 'is-red', glyph: '▲', label: 'BLOCKED' };
  return { cls: 'is-neutral', glyph: '○', label: 'UNVERIFIED' };
}

function syncEarthMarkerLabels() {
  const mappedByAnchor = new Map();
  HARNESS_PROVENANCE.forEach((h) => {
    if (h.mapped && h.earthAnchorId) mappedByAnchor.set(h.earthAnchorId, h);
  });

  const markersLayer = document.getElementById('earth-markers-layer');
  if (markersLayer) {
    markersLayer.querySelectorAll('.earth-marker-btn[data-marker-id]').forEach((btn) => {
      const anchorId = btn.getAttribute('data-marker-id');
      const h = mappedByAnchor.get(anchorId);
      if (!h) return;
      btn.setAttribute('data-harness', h.id);
      const displayName = window.VetaOrbs.canonicalHarnessName(h.name);
      btn.setAttribute('aria-label', `${displayName} — ${h.locationChip}`);
      const nameSpan = btn.querySelector('.earth-marker-name');
      if (nameSpan && nameSpan.textContent !== displayName) nameSpan.textContent = displayName;
      const citySpan = btn.querySelector('.earth-marker-city');
      if (citySpan && citySpan.textContent !== h.locationChip) citySpan.textContent = h.locationChip;
    });
  }

  const fallbackPins = document.getElementById('earth-fallback-pins');
  if (fallbackPins) {
    fallbackPins.querySelectorAll('[data-fallback-pin]').forEach((pinEl) => {
      const anchorId = pinEl.getAttribute('data-fallback-pin');
      const h = mappedByAnchor.get(anchorId);
      if (!h) return;
      pinEl.setAttribute('aria-label', `Select ${h.name} in ${h.location}`);
      const labelEl = pinEl.querySelector('.earth-fallback-pin-label');
      const nextText = h.name;
      if (labelEl && labelEl.textContent !== nextText) labelEl.textContent = nextText;
    });
  }
}

function setupEngineGlobeAnnotations() {
  const layer = document.getElementById('earth-markers-layer');
  if (!layer) return;
  const unmapped = HARNESS_PROVENANCE.filter((h) => !h.mapped);
  const cluster = document.createElement('div');
  cluster.className = 'engine-unmapped-cluster';
  cluster.setAttribute('aria-label', `Unmapped: ${unmapped.map((h) => window.VetaOrbs.canonicalHarnessName(h.name)).join(', ')}`);
  const label = document.createElement('span');
  label.textContent = `Unmapped · ${unmapped.length}`;
  cluster.appendChild(label);
  unmapped.forEach((h) => {
    const spec = window.VetaOrbs.harnesses.find((orb) => orb.id === h.id);
    const orb = window.VetaOrbs.createOrb(spec, h.holoStatus, 16);
    orb.title = window.VetaOrbs.canonicalHarnessName(h.name);
    cluster.appendChild(orb);
  });
  (layer.parentElement || layer).appendChild(cluster);
  function layoutLabels() {
    if (document.documentElement.getAttribute('data-domain') !== 'engine') return;
    var orbPanel = document.getElementById('panel-orbital');
    if (orbPanel && orbPanel.classList.contains('is-entering')) return;
    const btns = Array.from(layer.querySelectorAll('.earth-marker-btn'));
    const rects = [];
    for (let i = 0; i < btns.length; i++) {
      const btn = btns[i];
      if (btn.style.display === 'none') continue;
      if (btn.style.translate) {
        btn.style.translate = '';
        btn.style.removeProperty('--label-offset');
      }
      rects.push({ btn, rect: btn.getBoundingClientRect() });
    }
    const boxes = [];
    for (let i = 0; i < rects.length; i++) {
      const { btn, rect } = rects[i];
      let offset = 0;
      for (let attempts = 0; attempts < boxes.length + 1; attempts++) {
        const collision = boxes.find((b) => rect.left < b.right && rect.right > b.left && rect.top + offset < b.bottom + 4 && rect.bottom + offset > b.top - 4);
        if (!collision) break;
        offset = collision.bottom + 4 - rect.top;
      }
      if (offset) {
        btn.style.translate = `0 ${offset}px`;
        btn.style.setProperty('--label-offset', `${offset}px`);
      }
      boxes.push({ left: rect.left, right: rect.right, top: rect.top + offset, bottom: rect.bottom + offset });
    }
  }
  if (typeof MutationObserver === 'function') {
    const previous = new WeakMap();
    let pending = false;
    const observer = new MutationObserver((records) => {
      if (document.documentElement.getAttribute('data-domain') !== 'engine') return;
      const changed = records.some((record) => {
        if (record.type === 'childList') return true;
        const btn = record.target;
        if (!btn.classList.contains('earth-marker-btn')) return false;
        const projection = `${btn.style.transform}|${btn.style.display}`;
        if (previous.get(btn) === projection) return false;
        previous.set(btn, projection);
        return true;
      });
      if (changed && !pending) {
        pending = true;
        requestAnimationFrame(() => { pending = false; layoutLabels(); });
      }
    });
    observer.observe(layer, {childList: true, subtree: true, attributes: true, attributeFilter: ['style']});
  }
  requestAnimationFrame(layoutLabels);
}

function setupEarthMarkerObserver() {
  if (typeof MutationObserver !== 'function') return;
  const markersLayer = document.getElementById('earth-markers-layer');
  const fallbackPins = document.getElementById('earth-fallback-pins');
  let scheduled = false;
  const scheduleSync = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      syncEarthMarkerLabels();
    });
  };
  const obs = new MutationObserver(scheduleSync);
  if (markersLayer) obs.observe(markersLayer, { childList: true });
  if (fallbackPins) obs.observe(fallbackPins, { childList: true });
}

function renderOrbitalTicker() {
  const ticker = document.getElementById('orbital-ticker');
  if (!ticker) return;

  const selected = HARNESS_PROVENANCE.find((h) => h.id === state.selectedHarnessId) || HARNESS_PROVENANCE[0];
  const others = HARNESS_PROVENANCE.filter((h) => h.id !== selected.id).slice(0, 2);
  const feed = [selected, ...others];

  const nodes = [];

  feed.forEach((h) => {
    const item = document.createElement('span');
    item.className = 'orbital-ticker-item';

    const glyph = document.createElement('span');
    glyph.className = `status-glyph is-${h.holoStatus || h.statusKey}`;
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = h.holoGlyph || h.statusGlyph;

    const text = document.createElement('span');
    text.textContent = ` ${window.VetaOrbs.canonicalHarnessName(h.name)} · ${h.sampleLoadPct}% · ${h.sampleLatency}`;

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
  const tmHarnessesEl = document.getElementById('tm-harnesses');
  if (tmHarnessesEl) tmHarnessesEl.textContent = String(HARNESS_PROVENANCE.length);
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
      h.locationChip.toLowerCase().includes(query) ||
      (h.gateState && h.gateState.toLowerCase().includes(query))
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
    btn.setAttribute('data-harness', harness.id);
    if (harness.roleClass) btn.setAttribute('data-role', harness.roleClass);
    const isSelected = harness.id === state.selectedHarnessId;
    btn.setAttribute('aria-selected', String(isSelected));

    const orbSpec = window.VetaOrbs.harnesses.find((item) => item.id === harness.id);
    const orbFrame = window.VetaOrbs.createOrb(orbSpec, harness.holoStatus, 32);

    const content = document.createElement('span');
    content.className = 'harness-row-content';

    const top = document.createElement('span');
    top.className = 'harness-row-top';
    const name = document.createElement('span');
    name.className = 'harness-row-name';
    name.textContent = window.VetaOrbs.canonicalHarnessName(harness.name);

    const statusBadge = document.createElement('span');
    statusBadge.className = `status-glyph is-${harness.holoStatus || harness.statusKey}`;
    statusBadge.title = `${window.VetaOrbs.canonicalHarnessName(harness.name)}: ${harness.holoLabel || harness.statusLabel}`;
    statusBadge.setAttribute('aria-label', `${harness.holoLabel || harness.statusLabel}`);
    statusBadge.textContent = `● ${harness.sampleLatency}`;
    top.append(name, statusBadge);

    const role = document.createElement('span');
    role.className = 'harness-row-role';
    role.textContent = harness.shortRole || harness.role;

    role.textContent = `${harness.shortRole || harness.role} · ${harness.locationChip}`;
    content.append(top, role);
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

function renderInspector(container, harnessId) {
  const harness = HARNESS_PROVENANCE.find((item) => item.id === harnessId || item.earthAnchorId === harnessId);
  if (!container || !harness) return;
  const prefix = container.id === 'fleet-inspector' ? 'fleet-insp-' : 'inspector-';
  const get = (id) => container.querySelector(`#${prefix}${id.slice('inspector-'.length)}`);
  const nameEl = get('inspector-name');
  const roleEl = get('inspector-role');
  const locEl = get('inspector-location');
  const coordsEl = get('inspector-coords');
  const typeEl = get('inspector-loc-type');
  const sourceEl = get('inspector-source');
  const orbitalNoteEl = get('inspector-orbital-note');
  const routesEl = get('inspector-routes');
  const queueEl = get('inspector-queue-summary');
  const telemetryEl = get('inspector-telemetry');
  const tasksEl = get('inspector-tasks');
  const disclosureEl = get('inspector-disclosure-badge');
  const gateBadgeEl = get('inspector-gate-badge');
  const wsModeEl = get('inspector-workspace-mode');
  const repairEl = get('inspector-repair-count');
  const verifierEl = get('inspector-verifier');
  const orbWrap = get('inspector-orb-wrap');
  const brandWrap = get('inspector-brand-wrap');

  if (!harness) return;

  if (nameEl) nameEl.textContent = window.VetaOrbs.canonicalHarnessName(harness.name);
  if (roleEl) roleEl.textContent = harness.role;
  if (locEl) {
    const location = harness.location || '';
    locEl.textContent = /unavail/i.test(location) || !location ? '—' : location;
    locEl.classList.toggle('is-empty', locEl.textContent === '—');
  }
  if (coordsEl) coordsEl.textContent = harness.coords;
  if (typeEl) typeEl.textContent = harness.locationType;
  if (sourceEl) sourceEl.textContent = `${harness.precision} · ${harness.source}`;
  if (orbitalNoteEl) {
    orbitalNoteEl.textContent = harness.mapped
      ? 'Illustrative orbital arc (anchor only — no live traffic)'
      : 'Unmapped — no geographic pin';
  }
  if (routesEl) routesEl.textContent = harness.sampleRoute;
  if (queueEl) queueEl.textContent = harness.sampleQueueSummary;
  if (telemetryEl) telemetryEl.textContent = harness.telemetryDetail;
  if (tasksEl) tasksEl.textContent = harness.sampleTask;
  if (disclosureEl) {
    disclosureEl.textContent = harness.mapped
      ? 'Cloud Relay · Connected'
      : 'Location · Unmapped';
  }
  if (gateBadgeEl) {
    const g = getGateBadgeMeta(harness.gateState);
    gateBadgeEl.className = `engine-status ${g.cls}`;
    gateBadgeEl.textContent = `${g.glyph} ${g.label}`;
  }
  if (wsModeEl) wsModeEl.textContent = harness.workspaceMode || 'inherit';
  if (repairEl) repairEl.textContent = harness.repairCount || '0/3';
  if (verifierEl) verifierEl.textContent = harness.verifierName || 'Codex';

  const modelEl = get('inspector-model');
  const latencyEl = get('inspector-latency');
  const contextValue = get('inspector-context-value');
  const contextFill = get('inspector-context-fill');
  if (modelEl) {
    const model = harness.model || '';
    modelEl.textContent = /unavail/i.test(model) || !model ? '—' : model;
    modelEl.classList.toggle('is-empty', modelEl.textContent === '—');
  }
  if (latencyEl) latencyEl.textContent = harness.sampleLatency || '—';
  // Demo limit: fixture provides a sample percentage, not token counts.
  const contextPct = Math.max(0, Math.min(100, parseInt(harness.sampleContextPct, 10) || 0));
  if (contextValue) contextValue.textContent = `${contextPct}k / 100k tokens · ${contextPct}%`;
  if (contextFill) contextFill.style.width = `${contextPct}%`;
  if (orbWrap) {
    const spec = window.VetaOrbs.harnesses.find((item) => item.id === harness.id);
    if (spec) orbWrap.replaceChildren(window.VetaOrbs.createOrb(spec, harness.holoStatus, 64));
  }
}

function applyHarnessAction(id, action) {
  const harness = HARNESS_PROVENANCE.find((h) => h.id === id || h.earthAnchorId === id);
  if (!harness) return null;

  const normalized = String(action || '').toLowerCase();
  if (normalized === 'approve') {
    harness.gateState = 'VERIFIED';
    harness.holoStatus = 'working';
    harness.holoGlyph = '●';
    harness.holoLabel = 'Working';
    harness.statusKey = 'green';
    harness.statusGlyph = '✓';
    harness.statusLabel = 'Verified';
  } else if (normalized === 'reject') {
    harness.gateState = 'BLOCKED';
    harness.holoStatus = 'attention';
    harness.holoGlyph = '▲';
    harness.holoLabel = 'Attention';
    harness.statusKey = 'amber';
    harness.statusGlyph = '▲';
    harness.statusLabel = 'Blocked';
  } else if (normalized === 'pause') {
    harness.holoStatus = 'idle';
    harness.holoGlyph = '○';
    harness.holoLabel = 'Idle';
    harness.statusKey = 'neutral';
    harness.statusGlyph = '○';
    harness.statusLabel = 'Paused';
  } else if (normalized === 'dispatch') {
    harness.gateState = 'AWAITING APPROVAL';
    harness.holoStatus = 'working';
    harness.holoGlyph = '●';
    harness.holoLabel = 'Working';
    harness.statusKey = 'blue';
    harness.statusGlyph = '●';
    harness.statusLabel = 'Running';
  } else {
    return null;
  }

  const stamp = new Date().toISOString().slice(11, 19);
  if (!Array.isArray(harness.sampleTrace)) harness.sampleTrace = [];
  harness.sampleTrace.push(`${stamp} [sim:${normalized}] ${harness.name} -> ${harness.gateState} (${harness.holoLabel})`);
  if (harness.sampleTrace.length > 8) {
    harness.sampleTrace = harness.sampleTrace.slice(-8);
  }
  harness.sampleHeartbeat = 'just now';

  renderHarnessDock();
  if (harness.id === state.selectedHarnessId) {
    renderInspector(document.getElementById('harness-inspector'), harness.id);
  }
  renderOrbitalTicker();

  window.dispatchEvent(
    new CustomEvent('veta:harness-update', {
      detail: { harness: { ...harness }, action: normalized }
    })
  );
  return { ...harness };
}

function selectHarness(harnessId) {
  const harness = HARNESS_PROVENANCE.find((h) => h.id === harnessId || h.earthAnchorId === harnessId);
  if (!harness) return;

  state.selectedHarnessId = harness.id;
  document.querySelectorAll('#harness-dock-list .harness-row-btn').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.getAttribute('data-harness-id') === harness.id));
  });

  renderInspector(document.getElementById('harness-inspector'), harness.id);
  renderOrbitalTicker();
  renderHarnessComm(harness);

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

  syncEarthMarkerLabels();
  window.dispatchEvent(
    new CustomEvent('veta:harness-select', {
      detail: {
        harness: { ...harness, id: harness.earthAnchorId || harness.id },
        harnessId: harness.id,
        canonicalHarness: harness
      }
    })
  );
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

const HARNESS_COMM_SEED = {
  antigravity: [
    { sender: 'Antigravity', text: 'phase: Intake & Lock verified — ' + HARNESS_PROVENANCE.filter(h => h.mapped && h.cluster === 'cloud').length + ' mapped cloud harnesses tethered, ' + HARNESS_PROVENANCE.filter(h => h.cluster === 'local').length + ' local runtime standby.', time: '11:02', role: 'harness' },
    { sender: 'Operator', text: 'Verify builder != verifier pairing across all 7 lanes before release signoff.', time: '11:03', role: 'user' },
    { sender: 'Antigravity', text: 'Confirmed: Claude -> Codex, Hermes -> Codex, Cursor -> Antigravity. Ready for next dispatch.', time: '11:04', role: 'harness' }
  ],
  claude: [
    { sender: 'Claude', text: 'branch worktree active for core pipeline execution and DOM safety audit.', time: '10:55', role: 'harness' },
    { sender: 'Operator', text: 'Hold merge until Codex finishes the independent verification pass.', time: '10:57', role: 'user' },
    { sender: 'Claude', text: 'Acknowledged — gate set to AWAITING APPROVAL with 1/3 repair budget.', time: '10:58', role: 'harness' }
  ],
  codex: [
    { sender: 'Codex', text: '1:1 token contract and WCAG AA luminance matrix verified across Dark and Light.', time: '10:40', role: 'harness' },
    { sender: 'Codex', text: 'Share worktree idle on standby for independent Red-Green SHA-256 verification.', time: '10:42', role: 'harness' }
  ],
  hermes: [
    { sender: 'Hermes', text: 'Repair loop 2/3 flagged on Red-Green SHA gate — awaiting upstream DAG core lock.', time: '10:24', role: 'harness' },
    { sender: 'Operator', text: 'Keep branch isolated until verification dependencies resolve.', time: '10:26', role: 'user' },
    { sender: 'Hermes', text: 'Holding in BLOCKED state; ready to re-run suite on approval.', time: '10:28', role: 'harness' }
  ],
  cursor: [
    { sender: 'Cursor', text: 'Interactive IDE polish complete — chamfered liquid-glass alignment locked at 0px offset.', time: '10:12', role: 'harness' },
    { sender: 'Cursor', text: 'Standing by in share worktree for follow-up UI deltas.', time: '10:15', role: 'harness' }
  ],
  gemini: [
    { sender: 'Gemini', text: 'Multimodal inspection passed across 1440x900 and 1920x1080 with 0 console errors.', time: '09:48', role: 'harness' },
    { sender: 'Gemini', text: 'All 7 --hv-harness-* spectral tokens calibrated against #0A141C.', time: '09:50', role: 'harness' }
  ],
  ollama: [
    { sender: 'OpenCode', text: 'Private local runtime unmapped from Earth overlay per coordinate safeguard.', time: '09:30', role: 'harness' },
    { sender: 'OpenCode', text: 'Offline standby — ready for air-gapped local inference when toggled.', time: '09:34', role: 'harness' }
  ]
};

const harnessCommLog = new Map();

function getHarnessCommMessages(harnessId) {
  if (!harnessCommLog.has(harnessId)) {
    const seed = HARNESS_COMM_SEED[harnessId] || [
      { sender: harnessId, text: 'Channel ready on local Engine control plane.', time: '11:00', role: 'harness' }
    ];
    harnessCommLog.set(harnessId, seed.map((m) => ({ ...m })));
  }
  return harnessCommLog.get(harnessId);
}

function renderHarnessComm(harness) {
  const dock = document.getElementById('harness-comm-dock');
  const stream = document.getElementById('harness-comm-stream');
  const targetName = document.getElementById('harness-comm-target-name');
  const targetMode = document.getElementById('harness-comm-target-mode');
  const targetOrb = document.getElementById('harness-comm-orb');
  const input = document.getElementById('harness-comm-input');
  if (!harness) return;

  const displayName = window.VetaOrbs.canonicalHarnessName(harness.name);
  if (dock) dock.setAttribute('data-harness', harness.id);
  if (targetName) targetName.textContent = displayName;
  if (targetMode) targetMode.textContent = harness.cluster === 'local' ? 'Local' : 'Direct';
  if (targetOrb) {
    targetOrb.src = harness.orb;
    targetOrb.alt = `${displayName} thinking orb`;
  }
  if (input) input.placeholder = `Message ${displayName}…`;

  if (!stream) return;
  const msgs = getHarnessCommMessages(harness.id);
  stream.replaceChildren();
  const lastHarnessIdx = msgs.reduce((acc, m, idx) => (m.role === 'harness' ? idx : acc), -1);
  msgs.forEach((msg, idx) => {
    const row = document.createElement('div');
    row.className = msg.role === 'user' ? 'harness-comm-line is-user' : 'harness-comm-line is-harness';

    const sender = document.createElement('span');
    sender.className = 'harness-comm-sender';
    if (msg.role === 'harness' && idx === lastHarnessIdx) {
      const replyOrb = document.createElement('img');
      replyOrb.className = 'harness-active-orb is-animated';
      replyOrb.src = harness.orb;
      replyOrb.alt = '';
      replyOrb.width = 14;
      replyOrb.height = 14;
      const nameSpan = document.createElement('span');
      nameSpan.textContent = ` ${window.VetaOrbs.canonicalHarnessName(msg.sender)}`;
      sender.append(replyOrb, nameSpan);
    } else {
      sender.textContent = msg.role === 'harness' ? window.VetaOrbs.canonicalHarnessName(msg.sender) : msg.sender;
    }

    const text = document.createElement('span');
    text.className = 'harness-comm-text';
    text.textContent = msg.text;

    const time = document.createElement('span');
    time.className = 'harness-comm-time';
    time.textContent = msg.time;

    row.append(sender, text, time);
    stream.appendChild(row);
  });
  stream.scrollTop = stream.scrollHeight;
}

function sendHarnessCommMessage(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return null;
  const harness = HARNESS_PROVENANCE.find((h) => h.id === state.selectedHarnessId) || HARNESS_PROVENANCE[0];
  if (!harness) return null;

  state.activeMessagedHarnessId = harness.id;

  const stamp = new Date().toISOString().slice(11, 16);
  const msgs = getHarnessCommMessages(harness.id);
  msgs.push({ sender: 'Operator', text, time: stamp, role: 'user' });
  msgs.push({
    sender: harness.name,
    text: `Queued on ${harness.workspaceMode || 'inherit'} lane (${harness.gateState || 'UNVERIFIED'}): "${text.slice(0, 68)}"`,
    time: stamp,
    role: 'harness'
  });
  if (msgs.length > 14) {
    harnessCommLog.set(harness.id, msgs.slice(-14));
  }

  if (!Array.isArray(harness.sampleTrace)) harness.sampleTrace = [];
  harness.sampleTrace.push(`${stamp}:00 [comm] Operator -> ${harness.name}: ${text.slice(0, 44)}`);
  if (harness.sampleTrace.length > 8) harness.sampleTrace = harness.sampleTrace.slice(-8);

  renderHarnessDock();
  renderHarnessComm(harness);
  window.dispatchEvent(new CustomEvent('veta:comm-send', { detail: { harnessId: harness.id, text } }));
  return { harnessId: harness.id, count: getHarnessCommMessages(harness.id).length };
}

function setupHarnessComm() {
  const form = document.getElementById('harness-comm-bar');
  const input = document.getElementById('harness-comm-input');
  if (!form || !input) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    if (!val.trim()) return;
    input.value = '';
    sendHarnessCommMessage(val);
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

  const orbitalActions = [
    ['btn-orbital-approve', 'approve'],
    ['btn-orbital-reject', 'reject'],
    ['btn-orbital-pause', 'pause'],
    ['btn-orbital-dispatch', 'dispatch']
  ];
  orbitalActions.forEach(([btnId, action]) => {
    const btn = document.getElementById(btnId);
    if (btn) {
      btn.addEventListener('click', () => applyHarnessAction(state.selectedHarnessId, action));
    }
  });
}

function init() {
  const counts = { total: HARNESS_PROVENANCE.length, mapped: HARNESS_PROVENANCE.filter(h => h.mapped).length, local: HARNESS_PROVENANCE.filter(h => h.cluster === 'local').length, active: HARNESS_PROVENANCE.filter(h => h.holoStatus === 'working').length, queue: HARNESS_PROVENANCE.reduce((sum, h) => sum + h.sampleQueue, 0), spend: HARNESS_PROVENANCE.reduce((sum, h) => sum + h.sampleSpend, 0) };
  const text = (selector, value) => { const node = document.querySelector(selector); if (node) node.textContent = value; };
  text('[data-orbital-cluster="all"]', 'All · ' + counts.total);
  text('[data-orbital-cluster="mapped"]', 'Mapped · ' + counts.mapped);
  text('[data-orbital-cluster="local"]', 'Local · ' + counts.local);
  text('#dock-count', counts.total);
  text('#harness-dock .panel-meta', counts.mapped + ' mapped · ' + (counts.total - counts.mapped) + ' unmapped');
  text('#status-active', counts.active + ' active runs');
  text('#status-queue', 'Queue ' + counts.queue);
  text('#status-spend', 'Spend today $' + counts.spend.toFixed(2));
  text('#status-harnesses', 'Harnesses ' + counts.total + ' · ' + counts.mapped + ' mapped');
  setupA11yControls();
  setupPrismDockLensSync();
  setupCyberHover();
  setupCollapsiblePanel('harness-dock', 'btn-toggle-dock', 'Show', 'Hide');
  setupCollapsiblePanel('harness-inspector', 'btn-toggle-inspector', 'Show', 'Hide');
  setupDockSearch();
  setupOrbitalControls();
  setupHarnessComm();
  setupEarthMarkerObserver();
  setupEngineGlobeAnnotations();

  const scrollArea = document.getElementById('dock-scroll-area');
  if (scrollArea) {
    scrollArea.addEventListener('scroll', syncDockScrollCue, { passive: true });
  }
  window.addEventListener('resize', syncDockScrollCue, { passive: true });

  const mapScroll = document.querySelector('#harness-inspector-body .v4-inspector-scroll');
  const fleetScroll = document.querySelector('#fleet-inspector-body .v4-inspector-scroll');
  if (mapScroll && fleetScroll) {
    const copy = mapScroll.cloneNode(true);
    copy.querySelectorAll('[id]').forEach((el) => { el.id = el.id.replace(/^inspector-/, 'fleet-insp-'); });
    fleetScroll.replaceWith(copy);
  }
  renderHarnessDock();
  const initialHarness = HARNESS_PROVENANCE.find((h) => h.id === state.selectedHarnessId);
  renderInspector(document.getElementById('harness-inspector'), initialHarness && initialHarness.id);
  renderOrbitalTicker();
  renderHarnessComm(initialHarness);
  syncEarthMarkerLabels();

  requestAnimationFrame(() => {
    syncEarthMarkerLabels();
    if (initialHarness) {
      window.dispatchEvent(
        new CustomEvent('veta:harness-select', {
          detail: {
            harness: { ...initialHarness, id: initialHarness.earthAnchorId || initialHarness.id },
            harnessId: initialHarness.id,
            canonicalHarness: initialHarness
          }
        })
      );
    }
  });

  window.VetaV3Shell = {
    getHarnesses: () => HARNESS_PROVENANCE.map((h) => ({ ...h })),
    getBrandSvgFallback: (id) => getBrandSvgElement(id),
    getGateBadgeMeta,
    renderInspector,
    buildNotchMeter: createNotchMeterElement,
    selectHarness,
    applyHarnessAction,
    syncEarthMarkerLabels,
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

// The Engine clock uses the viewer's local time.
function updateEngineStatusClock() {
  const clock = document.getElementById('engine-status-clock');
  if (clock) clock.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false });
}
updateEngineStatusClock();
if (window.setInterval) window.setInterval(updateEngineStatusClock, 1000);
