import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FleetRoster } from '../fleet/parts/FleetRoster';
import { harnessRecords, liveHarnessNamesOf, UNAVAILABLE_ID_PREFIX } from '../../../data/engineProvenance';
import { resolveHarness } from '../../../data/engineMapStore';
import { UNAVAILABLE_HARNESS_LABEL } from '../../../data/harnesses';

// Recorded incoming payload (same shape as the live task feed): one task still attributed to Cursor.
const RECORDED_PAYLOAD = [{ task_id: 'live-7731', workspace_id: 'ws-live', harness: 'Cursor', status: 'running' }];

describe('Fleet roster with a recorded Unavailable harness payload (G5)', () => {
  it('shows the record as Unavailable harness, with no sprite and no filter option', () => {
    const harnesses = harnessRecords(liveHarnessNamesOf(RECORDED_PAYLOAD)).map((h) => resolveHarness(h.id, {}));
    const { container } = render(
      <FleetRoster
        harnesses={harnesses}
        selectedHarnessId=""
        fleetFilter="all"
        onFilterChange={() => {}}
        onSelectHarness={() => {}}
      />,
    );

    // The record is kept and labelled, not dropped or relabelled.
    expect(screen.getByText(UNAVAILABLE_HARNESS_LABEL)).toBeTruthy();
    const row = container.querySelector(`[data-harness="${UNAVAILABLE_ID_PREFIX}Cursor"]`);
    expect(row).not.toBeNull();
    expect(row!.querySelector('[data-harness-sprite]')).toBeNull();
    expect(container.querySelectorAll('[data-harness-sprite]').length).toBe(9);

    // Filter pills stay the four fixed options, with counts from the fixture.
    const group = screen.getByRole('group', { name: 'Filter fleet harnesses' });
    const pills = within(group).getAllByRole('button').map((b) => b.textContent);
    expect(pills).toEqual(['All · 9', 'Mapped · 6', 'Local · 3', 'Brand · 2']);
  });

  it('does not mention Cursor as a harness name on the roster', () => {
    const harnesses = harnessRecords(['Cursor']).map((h) => resolveHarness(h.id, {}));
    render(
      <FleetRoster harnesses={harnesses} selectedHarnessId="" fleetFilter="all" onFilterChange={() => {}} onSelectHarness={() => {}} />,
    );
    expect(screen.queryByText('Cursor')).toBeNull();
  });
});
