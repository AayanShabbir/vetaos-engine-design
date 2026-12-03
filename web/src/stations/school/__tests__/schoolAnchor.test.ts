import { describe, expect, it } from 'vitest';
import { schoolAnchorForId, schoolChipId, schoolRowId } from '../schoolAnchor';
import { SCHOOL_TAB_LABELS } from '../schoolAnchor';
import { createPlanetSelection } from '../../../shell/planetSelection';
import { anchorForId } from '../../../shell/planetAnchor';

describe('school anchors', () => {
  it('gives each tab its own lon so a tab change turns the planet (D1)', () => {
    const lons = ['school-tab-board', 'school-tab-calendar', 'school-tab-courses'].map((id) => schoolAnchorForId(id).lon);
    expect(new Set(lons).size).toBe(3);
  });

  it('keeps board rows and course chips in the board band (SPEC §6 tab 0)', () => {
    for (const id of [schoolRowId('sch-1'), schoolChipId('CHEM-107')]) {
      const { lat } = schoolAnchorForId(id);
      expect(lat).toBeGreaterThanOrEqual(18);
      expect(lat).toBeLessThanOrEqual(48);
    }
  });

  it('hashes an id to the same point every time', () => {
    expect(schoolAnchorForId(schoolRowId('sch-1'))).toEqual(schoolAnchorForId(schoolRowId('sch-1')));
  });

  it('labels the three tabs', () => {
    expect(Object.values(SCHOOL_TAB_LABELS)).toEqual(['Board', 'Calendar', 'Courses']);
  });
});

describe('planet selection pin ownership', () => {
  it('an exiting station cannot clear the pin another station set', () => {
    const a = createPlanetSelection('a', anchorForId);
    const b = createPlanetSelection('b', schoolAnchorForId);
    a.focusAnchor('a');
    b.focusAnchor('b');
    expect(window.__planetPendingAnchor).toEqual(schoolAnchorForId('b'));
    a.clearAnchor();
    expect(window.__planetPendingAnchor).toEqual(schoolAnchorForId('b'));
    b.clearAnchor();
    expect(window.__planetPendingAnchor).toBeNull();
  });
});
