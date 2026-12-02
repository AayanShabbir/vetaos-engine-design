export type HoloStatus = 'working' | 'idle' | 'attention' | 'offline';

export interface HarnessSpec {
  id: string;
  name: string;
  model: string;
  src: string;
  holoStatus: HoloStatus;
  disc?: boolean;
  gap?: boolean;
}

export const HARNESS_SPECS: readonly HarnessSpec[] = [
  { id: 'claude', name: 'Claude', model: 'Claude Opus', src: '/assets/harness-logos/claude.svg', holoStatus: 'working' },
  { id: 'codex', name: 'Codex', model: 'GPT-6.1 Terra', src: '/assets/harness-logos/codex.svg', holoStatus: 'working', disc: true },
  { id: 'cursor', name: 'Cursor', model: 'Composer', src: '/assets/harness-logos/cursor.svg', holoStatus: 'idle', disc: true },
  { id: 'perplexity', name: 'Perplexity', model: 'Sonar Pro', src: '/assets/harness-logos/perplexity.svg', holoStatus: 'idle' },
  { id: 'gemini', name: 'Gemini', model: 'Gemini 3 Pro', src: '/assets/harness-logos/gemini.svg', holoStatus: 'working' },
  { id: 'antigravity', name: 'Antigravity', model: 'Gemini 3 Pro', src: '/assets/harness-logos/antigravity.svg', holoStatus: 'working' },
  { id: 'deepseek', name: 'DeepSeek', model: 'DeepSeek V4', src: '/assets/harness-logos/deepseek.svg', holoStatus: 'attention' },
  { id: 'grok', name: 'Grok', model: 'Grok 4.7', src: '/assets/harness-logos/grok.svg', holoStatus: 'working', disc: true },
  { id: 'opencode', name: 'OpenCode', model: 'Local', src: '/assets/harness-logos/opencode.svg', holoStatus: 'offline', disc: true },
  { id: 'hermes', name: 'Hermes', model: 'Hermes Agent', src: '/assets/harness-logos/hermes.png', holoStatus: 'attention' },
] as const;

const ALIASES: Record<string, string> = {
  'claude code': 'Claude',
  'gemini cli': 'Gemini',
  'local ollama': 'OpenCode',
  'codex cli': 'Codex',
};

export function canonicalHarnessName(raw: string | null | undefined): string {
  const name = String(raw ?? '').trim();
  const alias = ALIASES[name.toLowerCase()];
  if (alias) return alias;
  const match = HARNESS_SPECS.find((h) => h.name.toLowerCase() === name.toLowerCase());
  return match?.name ?? name;
}
