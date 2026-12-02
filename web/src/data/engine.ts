export {
  HARNESS_COMM_SEED,
  HARNESS_PROVENANCE,
  RECENT_RUNS,
  UNMAPPED_CLUSTER_IDS,
  buildSystemLoadSeries,
  gateBadge,
  type CommMessage,
  type HarnessProvenance,
} from './engineProvenance';

export const RIG_SNAPSHOT = {
  host: 'thedon',
  os: 'Omarchy (Arch Linux)',
  uptime: '6 d 14 h',
  link: 'Linked · SSH tunnel',
  usage: {
    CPU: [34, '16 cores · 34%'] as const,
    GPU: [58, 'RTX 4090 · 58%'] as const,
    RAM: [47, '30 / 64 GB'] as const,
  },
};

export const SYSTEM_SECURITY_ITEMS = [
  '✓ Local only on 127.0.0.1',
  '✓ Read-only HTTP',
  '✓ No remote calls',
  '✓ Safe DOM rendering',
  '✓ Loopback host guard and same-origin assets',
] as const;

export const SYSTEM_STORAGE = {
  snapshotDate: '2026-11-27',
  cacheSize: '214 MB',
  knowledgeNotes: '14 notes',
  savantSync: 'Not connected',
  nextSync: 'When the rig link is live',
} as const;

export const ENGINE_STATUSBAR_METRICS = {
  activeRuns: 5,
  queue: 12,
  spendToday: 4.12,
  totalHarnesses: 10,
  mappedHarnesses: 6,
  rigName: 'Rig thedon · linked',
} as const;
