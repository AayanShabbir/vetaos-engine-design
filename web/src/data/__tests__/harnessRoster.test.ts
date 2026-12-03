import { describe, expect, it } from 'vitest';
import { HARNESS_PROVENANCE, UNMAPPED_CLUSTER_IDS } from '../engineProvenance';
import { HARNESS_SPECS, UNAVAILABLE_HARNESS_LABEL, resolveHarnessRecord } from '../harnesses';

describe('harness roster and provenance (E2)', () => {
  it('has 9 harnesses with no Cursor, and the 9 ids match the provenance table', () => {
    const roster = HARNESS_SPECS.map((h) => h.id).sort();
    expect(roster).toEqual(['antigravity', 'claude', 'codex', 'deepseek', 'gemini', 'grok', 'hermes', 'opencode', 'perplexity']);
    expect(HARNESS_PROVENANCE.map((h) => h.id).sort()).toEqual(roster);
    expect(roster).not.toContain('cursor');
  });

  it('has 6 mapped harnesses and the unmapped cluster is antigravity, opencode, hermes', () => {
    const mapped = HARNESS_PROVENANCE.filter((h) => h.mapped).map((h) => h.id).sort();
    expect(mapped).toEqual(['claude', 'codex', 'deepseek', 'gemini', 'grok', 'perplexity']);
    expect([...UNMAPPED_CLUSTER_IDS].sort()).toEqual(['antigravity', 'hermes', 'opencode']);
    expect(HARNESS_PROVENANCE.filter((h) => !h.mapped).map((h) => h.id).sort()).toEqual([...UNMAPPED_CLUSTER_IDS].sort());
  });

  it('shows Unavailable harness for a recorded incoming Cursor payload, without a sprite or relabel', () => {
    // Recorded incoming payload: one live task still assigned to the retired Cursor harness.
    const incoming = { task_id: 'live-7731', workspace_id: 'ws-live', harness: 'Cursor', status: 'running' };
    const before = JSON.stringify(incoming);
    const resolved = resolveHarnessRecord(incoming.harness);
    expect(resolved.spec).toBeNull();
    expect(resolved.label).toBe(UNAVAILABLE_HARNESS_LABEL);
    expect(JSON.stringify(incoming)).toBe(before);
    expect(incoming.harness).toBe('Cursor');
  });

  it('resolves a known harness and its alias to the roster entry', () => {
    expect(resolveHarnessRecord('Claude Code')).toEqual({ spec: expect.objectContaining({ id: 'claude' }), label: 'Claude' });
  });
});
