import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { fileURLToPath } from 'node:url';
import { AppRoutes } from '../../../App';
import { schoolFilterItems, SCHOOL_BOARD_EXTRAS, INITIAL_SCHOOL_DUE_ITEMS } from '../../../data/school';

const FROZEN_NOW = new Date('2026-12-01T15:00:00.000Z');

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

function panel(): HTMLElement {
  return document.getElementById('panel-school') as HTMLElement;
}

function rows(): Element[] {
  return Array.from(panel().querySelectorAll('.school-row'));
}

function colCounts(): (string | null | undefined)[] {
  return ['overdue', 'week', 'later', 'done'].map(
    (key) => panel().querySelector(`.school-col[data-column="${key}"] .school-col-count-num`)?.textContent,
  );
}

function footer(): string | null | undefined {
  return panel().querySelector('.school-footer')?.textContent;
}

function chip(testid: string): HTMLElement {
  return screen.getByTestId(testid);
}

function qlDialog(): Element | null {
  return document.querySelector('section[role="dialog"][aria-labelledby="school-ql-title"]');
}

function lifeOpenCount(): string | null | undefined {
  return document.querySelectorAll('#panel-life .life-glance-value')[1]?.textContent;
}

/** Select a board row without toggling it: Enter on the option selects. The Quick Look thumb lives in the inspector. */
function selectRow(id: string) {
  fireEvent.keyDown(panel().querySelector(`[data-row-id="${id}"]`) as HTMLElement, { key: 'Enter' });
}

function goTo(testid: string) {
  fireEvent.click(screen.getByTestId(testid));
  act(() => {
    vi.advanceTimersByTime(200);
  });
}

describe('SchoolStation (R4 1:1 port)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(FROZEN_NOW);
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  // T17-style open-then-unknown check first: deepLinkConsumed is module-level and only set on a real match.
  it('T15a unknown ?ql id opens nothing', () => {
    renderAt('/?tab=school&ql=sch-999');
    expect(qlDialog()).toBeNull();
  });

  it('T1 board default: 71 rows, column counts, footer', () => {
    renderAt('/?tab=school');
    expect(panel()).toHaveClass('is-active');
    expect(screen.getByTestId('school-tab-board')).toHaveAttribute('aria-selected', 'true');
    expect(panel().querySelector('.school-shell')).toHaveAttribute('data-pane', 'board');
    expect(rows()).toHaveLength(71);
    // Thumbnails are not per row any more: only the selected assignment's preview renders (in the inspector).
    expect(panel().querySelectorAll('[data-testid^="school-ql-thumb-"]')).toHaveLength(1);
    expect(colCounts()).toEqual(['18', '15', '22', '16']);
    expect(footer()).toBe('55 open · 15 due this week · 16 done');
  });

  it('T2 course chips filter rows, columns and footer; All restores', () => {
    renderAt('/?tab=school');
    fireEvent.click(chip('school-chip-chem-107'));
    expect(rows()).toHaveLength(19);
    expect(colCounts()).toEqual(['6', '5', '4', '4']);
    expect(footer()).toBe('15 open · 5 due this week · 4 done');
    expect(chip('school-chip-chem-107')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(chip('school-chip-all'));
    expect(rows()).toHaveLength(71);
  });

  it('T3 search filters by text and course, keeps focus', () => {
    renderAt('/?tab=school');
    const input = document.getElementById('school-search') as HTMLInputElement;
    input.focus();
    const expected = schoolFilterItems(
      [...INITIAL_SCHOOL_DUE_ITEMS, ...SCHOOL_BOARD_EXTRAS],
      'all',
      'Lab',
    ).length;
    fireEvent.change(input, { target: { value: 'Lab' } });
    expect(rows()).toHaveLength(expected);
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('Lab');
  });

  it('T4 add trims, prepends to School and shows in Life count', () => {
    renderAt('/?tab=school');
    const input = document.getElementById('school-add') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Harness review task' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(input.value).toBe('');
    expect(window.__vetaDomains?.getState).toBeDefined();
    const state = (window.__vetaDomains as { getState: () => { schoolDueItems: unknown[] } }).getState();
    expect(state.schoolDueItems).toHaveLength(8);
    const added = panel().querySelector('[data-row-id^="sch-add-"]');
    expect(added).not.toBeNull();
    expect(added?.closest('.school-col')).toHaveAttribute('data-column', 'week');
    goTo('dock-life');
    expect(lifeOpenCount()).toBe('8');
  });

  it('T5 whitespace add is a no-op', () => {
    renderAt('/?tab=school');
    const input = document.getElementById('school-add') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(rows()).toHaveLength(71);
    const state = (window.__vetaDomains as { getState: () => { schoolDueItems: unknown[] } }).getState();
    expect(state.schoolDueItems).toHaveLength(7);
  });

  it('T6 toggling core sch-1 updates counts, footer and Life (7 -> 6)', () => {
    renderAt('/?tab=school');
    fireEvent.click(panel().querySelector('[data-row-id="sch-1"] .school-row-action') as HTMLElement);
    // The row moves to the Done column, so re-query instead of holding the old node.
    const action = panel().querySelector('[data-row-id="sch-1"] .school-row-action') as HTMLElement;
    expect(action).toHaveAttribute('aria-pressed', 'true');
    expect(panel().querySelector('[data-row-id="sch-1"]')).toHaveClass('is-done');
    expect(colCounts()).toEqual(['17', '15', '22', '17']);
    expect(footer()).toBe('54 open · 15 due this week · 17 done');
    goTo('dock-life');
    expect(lifeOpenCount()).toBe('6');
  });

  it('T7 toggling extra sch-8 never changes Life count', () => {
    renderAt('/?tab=school');
    // sch-8 starts done (index < 4), so one click marks it incomplete.
    fireEvent.click(panel().querySelector('[data-row-id="sch-8"] .school-row-action') as HTMLElement);
    expect(panel().querySelector('[data-row-id="sch-8"] .school-row-action')).toHaveAttribute('aria-pressed', 'false');
    goTo('dock-life');
    expect(lifeOpenCount()).toBe('7');
  });

  it('T8 course chip survives a station round trip (store, not local state)', () => {
    renderAt('/?tab=school');
    fireEvent.click(chip('school-chip-phys-131'));
    goTo('dock-life');
    goTo('dock-school');
    expect(chip('school-chip-phys-131')).toHaveAttribute('aria-pressed', 'true');
  });

  it('T9 sub-tabs switch panes and keep hidden panes hidden', () => {
    renderAt('/?tab=school');
    fireEvent.click(screen.getByTestId('school-tab-calendar'));
    expect(panel().querySelector('.school-shell')).toHaveAttribute('data-pane', 'calendar');
    expect(panel().querySelector('[data-school-pane="calendar"]')).toBeVisible();
    expect(panel().querySelector('[data-school-pane="board"]')).not.toBeVisible();
    expect(panel().querySelector('#school-inspector [data-school-pane="calendar"]')).not.toBeNull();
    expect(screen.getByTestId('school-tab-calendar')).toHaveAttribute('aria-selected', 'true');
    expect(panel().querySelector('[data-school-pane="calendar"]')).toHaveTextContent(
      'No dates on the calendar yet.',
    );

    fireEvent.click(screen.getByTestId('school-tab-courses'));
    expect(panel().querySelector('[data-school-pane="courses"]')).toBeVisible();
    expect(panel().querySelector('[data-school-pane="calendar"]')).toBeNull();

    fireEvent.click(screen.getByTestId('school-tab-board'));
    expect(panel().querySelector('[data-school-pane="board"]')).toBeVisible();
  });

  it('T10 up next shows three dated cards with 0/1/2 days', () => {
    renderAt('/?tab=school');
    const titles = Array.from(panel().querySelectorAll('.school-next-title')).map((n) => n.textContent);
    expect(titles).toEqual([
      'Exam 1 Study Sheet · Kinematics & Vectors',
      'Lab-03 Quiz & Periodic Table Video Quiz',
      'HW07–08 Energy (WebAssign)',
    ]);
    expect(panel().querySelectorAll('.school-next')).toHaveLength(3);
    const dues = Array.from(panel().querySelectorAll('.school-next-due')).map((n) => n.textContent);
    expect(dues).toHaveLength(3);
    dues.forEach((text) => expect(text).toMatch(/^[A-Z][a-z]{2} \d{1,2}$/));
    expect(panel().querySelector('.school-footer')?.textContent).toBe('55 open · 15 due this week · 16 done');
  });

  it('T11 Quick Look opens from thumb with title, date, prompt and focus on close', () => {
    renderAt('/?tab=school');
    selectRow('sch-1');
    fireEvent.click(screen.getByTestId('school-ql-thumb-sch-1'));
    const dialog = qlDialog();
    expect(dialog).toHaveAttribute('aria-labelledby', 'school-ql-title');
    expect(document.getElementById('school-ql-title')).toHaveTextContent(
      'CQ9 Reactions & Stoichiometry check',
    );
    expect(document.querySelector('.school-ql-date')).toHaveTextContent('Due Nov 28, 2026');
    expect(document.querySelector('.school-ql-prompt')).toHaveTextContent(/^Review the reaction types/);
    expect(screen.getByTestId('school-ql-close')).toHaveFocus();
    expect(document.querySelector('.school-ql-scrim')?.parentElement).toBe(document.body);
  });

  it('T12 Escape restores focus to the thumb immediately and unmounts after 160 ms', () => {
    renderAt('/?tab=school');
    selectRow('sch-1');
    const thumb = screen.getByTestId('school-ql-thumb-sch-1');
    fireEvent.click(thumb);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.activeElement).toBe(thumb);
    act(() => {
      vi.advanceTimersByTime(160);
    });
    expect(qlDialog()).toBeNull();
  });

  it('T13 Tab keeps focus on the close button', () => {
    renderAt('/?tab=school');
    selectRow('sch-1');
    fireEvent.click(screen.getByTestId('school-ql-thumb-sch-1'));
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByTestId('school-ql-close')).toHaveFocus();
  });

  it('T14 scrim click closes; card click stays open', () => {
    renderAt('/?tab=school');
    selectRow('sch-1');
    fireEvent.click(screen.getByTestId('school-ql-thumb-sch-1'));
    fireEvent.click(document.querySelector('.school-ql-card') as Element);
    expect(qlDialog()).not.toBeNull();
    fireEvent.click(document.querySelector('.school-ql-scrim') as Element);
    act(() => {
      vi.advanceTimersByTime(160);
    });
    expect(qlDialog()).toBeNull();
  });

  it('T15 ?ql=sch-2 opens once per page load', () => {
    const first = renderAt('/?tab=school&ql=sch-2');
    expect(document.getElementById('school-ql-title')).toHaveTextContent(
      'Partial Lab Report 1 & 2 — Methods / Intro',
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    act(() => {
      vi.advanceTimersByTime(160);
    });
    expect(qlDialog()).toBeNull();
    first.unmount();
    renderAt('/?tab=school&ql=sch-2');
    expect(qlDialog()).toBeNull();
  });

  it('T16 exit copy never opens Quick Look: at most one card in body', () => {
    renderAt('/?tab=school');
    selectRow('sch-1');
    fireEvent.click(screen.getByTestId('school-ql-thumb-sch-1'));
    fireEvent.click(screen.getByTestId('dock-life'));
    fireEvent.click(screen.getByTestId('dock-school'));
    expect(document.querySelectorAll('.school-ql-card').length).toBeLessThanOrEqual(1);
  });

  it('T17 unmount removes Quick Look portal and listeners', () => {
    const { unmount } = renderAt('/?tab=school');
    selectRow('sch-1');
    const timersBefore = vi.getTimerCount();
    fireEvent.click(screen.getByTestId('school-ql-thumb-sch-1'));
    expect(document.querySelector('.school-ql-scrim')).not.toBeNull();
    unmount();
    expect(document.querySelector('.school-ql-scrim')).toBeNull();
    // Shell timers exist outside School; unmount must not leave any School timer behind.
    expect(vi.getTimerCount()).toBeLessThanOrEqual(timersBefore);
  });

  it('T18 reduced motion removes the school panel immediately on switch', () => {
    renderAt('/?tab=school');
    document.documentElement.setAttribute('data-motion', 'reduced');
    fireEvent.click(screen.getByTestId('dock-life'));
    expect(document.querySelectorAll('[data-v4-panel="school"]')).toHaveLength(0);
  });

  it('T19 snapshot carries schoolCourse, not schoolQuery; import sets the chip', () => {
    renderAt('/?tab=school');
    fireEvent.click(chip('school-chip-chem-107'));
    const snapshot = (window.__vetaDomains as {
      exportSnapshot: () => Record<string, unknown>;
    }).exportSnapshot();
    expect(snapshot.schoolCourse).toBe('CHEM-107');
    expect(snapshot).not.toHaveProperty('schoolQuery');
    act(() => {
      (window.__vetaDomains as { importSnapshot: (s: Record<string, unknown>) => void }).importSnapshot({
        schoolCourse: 'PHIL-150',
      });
    });
    expect(chip('school-chip-phil-150')).toHaveAttribute('aria-pressed', 'true');
  });

  it('T20 hygiene: no override flags, no #id selectors, no raw colour in School CSS or TSX', () => {
    const files = [
      'SchoolStation.module.css',
      'SchoolStation.tsx',
      'parts/SchoolBoardPane.tsx',
      'parts/SchoolColumn.tsx',
      'parts/SchoolRow.tsx',
      'parts/SchoolToolbar.tsx',
      'parts/SchoolUpNext.tsx',
      'parts/SchoolEmptyPane.tsx',
      'parts/SchoolGlyph.tsx',
      'parts/SchoolPlate.tsx',
    ];
    for (const file of files) {
      const text = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', file), 'utf8');
      expect(text, file).not.toMatch(new RegExp('!' + 'import' + 'ant'));
      expect(text, file).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(text, file).not.toMatch(/\brgba?\(|\bhsla?\(/);
      expect(text, file).not.toMatch(new RegExp(['inner', 'HTML'].join('') + '|' + ['dangerously', 'SetInner', 'HTML'].join('') + '|eval\\('));
      expect(text, file).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/);
    }
  });

  it('T23 default selection is the first Overdue row; arrow keys move through every group', () => {
    renderAt('/?tab=school');
    // The selection store outlives a mount; Board picks the default again.
    fireEvent.click(screen.getByTestId('school-tab-board'));
    const options = Array.from(panel().querySelectorAll<HTMLElement>('[role="option"]'));
    const selected = options.findIndex((option) => option.getAttribute('aria-selected') === 'true');
    expect(selected).toBe(0);
    expect(options[0]?.closest('.school-col')).toHaveAttribute('data-column', 'overdue');
    options[selected]!.focus();
    fireEvent.keyDown(options[selected]!, { key: 'ArrowDown' });
    expect(options[selected + 1]).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(options[selected + 1]);
    fireEvent.keyDown(options[selected + 1]!, { key: 'End' });
    expect(options[options.length - 1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(options[options.length - 1]!, { key: 'Home' });
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('T24 inspector shows the selected assignment with a done toggle and a Quick Look button', () => {
    renderAt('/?tab=school');
    selectRow('sch-1');
    const body = panel().querySelector('[data-school-inspector="item"]') as HTMLElement;
    expect(body).not.toBeNull();
    expect(body.querySelector('h2')).toHaveTextContent('CQ9 Reactions & Stoichiometry check');
    expect(body.querySelector('.school-preview [data-testid="school-ql-thumb-sch-1"]')).not.toBeNull();
    const done = body.querySelector('.school-inspector-done') as HTMLElement;
    expect(done).toHaveAttribute('aria-pressed', 'false');
    expect(done).toHaveTextContent('Mark done');
    expect(done).toHaveAccessibleName('Mark CQ9 Reactions & Stoichiometry check done');
    fireEvent.click(done);
    expect(panel().querySelector('[data-row-id="sch-1"]')).toHaveClass('is-done');
    expect(done).toHaveAttribute('aria-pressed', 'true');
    expect(done).toHaveTextContent('Done ✓');
    expect(done).toHaveAccessibleName('Mark CQ9 Reactions & Stoichiometry check not done');
    expect(colCounts()).toEqual(['17', '15', '22', '17']);
    fireEvent.click(body.querySelector('.school-inspector-ql') as HTMLElement);
    expect(qlDialog()).not.toBeNull();
  });

  it('T22 station-scoped data-testid count is 12 with Quick Look closed', () => {
    renderAt('/?tab=school');
    expect(panel().querySelectorAll('[data-testid]')).toHaveLength(12);
    selectRow('sch-1');
    fireEvent.click(screen.getByTestId('school-ql-thumb-sch-1'));
    expect(document.querySelectorAll('[data-testid="school-ql-close"]')).toHaveLength(1);
  });
});
