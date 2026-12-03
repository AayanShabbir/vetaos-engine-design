import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';

const FROZEN_NOW = new Date('2026-12-01T15:00:00.000Z');

describe('SettingsStation (R4.6 1:1 port)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(FROZEN_NOW);
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
    document.documentElement.removeAttribute('data-transparency');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('T1: renders default harnesses page, 8 nav rows across 3 sections, 10 orb rows, and exact ids/testids', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-settings');
    expect(panel).toBeInTheDocument();
    expect(panel).toHaveAttribute('aria-labelledby', 'domain-btn-settings');

    const root = panel?.querySelector('#settings-root');
    expect(root).toBeInTheDocument();
    expect(root?.querySelector('.settings-window')).toBeInTheDocument();

    const sections = panel?.querySelectorAll('.settings-nav-section') ?? [];
    expect(sections).toHaveLength(3);

    const navRows = panel?.querySelectorAll('.settings-nav-row') ?? [];
    expect(navRows).toHaveLength(8);

    const harnessesBtn = panel?.querySelector('.settings-nav-row[data-settings-page="harnesses"]');
    expect(harnessesBtn).toHaveAttribute('aria-current', 'page');

    const orbRows = panel?.querySelectorAll('.settings-row .harness-orb') ?? [];
    expect(orbRows).toHaveLength(10);

    const testIds = Array.from(panel?.querySelectorAll('[data-testid]') ?? []).map((el) =>
      el.getAttribute('data-testid'),
    );
    expect(testIds.sort()).toEqual([
      'menubar-word-appearance',
      'menubar-word-general',
      'menubar-word-harnesses',
      'menubar-word-stations',
    ]);
    const panelIds = Array.from(panel?.querySelectorAll('[id]') ?? []).map((el) => el.id);
    expect(panelIds).toEqual(['settings-root']);
  });

  it('T2: sidebar search filters nav rows and hides empty sections, clearing restores all 8', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-settings')!;
    const search = panel.querySelector<HTMLInputElement>('.settings-search')!;
    fireEvent.change(search, { target: { value: 'app' } });

    const visibleRows = Array.from(panel.querySelectorAll('.settings-nav-row')).filter(
      (el) => !el.hasAttribute('hidden'),
    );
    expect(visibleRows).toHaveLength(1);
    expect(visibleRows[0]).toHaveAttribute('data-settings-page', 'appearance');

    const hiddenSections = Array.from(panel.querySelectorAll('.settings-nav-section')).filter((el) =>
      el.hasAttribute('hidden'),
    );
    expect(hiddenSections).toHaveLength(2);

    fireEvent.change(search, { target: { value: '' } });
    const restoredRows = Array.from(panel.querySelectorAll('.settings-nav-row')).filter(
      (el) => !el.hasAttribute('hidden'),
    );
    expect(restoredRows).toHaveLength(8);
  });

  it('T3: category navigation updates URL ?settings= and moved MenuBar aria-pressed state', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-settings')!;
    fireEvent.click(panel.querySelector('.settings-nav-row[data-settings-page="appearance"]')!);

    expect(new URLSearchParams(window.location.search).get('settings')).toBe('appearance');
    expect(panel.querySelector('.settings-title')?.textContent).toBe('Appearance');
    expect(document.querySelector('[data-testid="menubar-word-appearance"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    fireEvent.click(panel.querySelector('.settings-nav-row[data-settings-page="wallpaper"]')!);
    expect(new URLSearchParams(window.location.search).get('settings')).toBe('wallpaper');
    for (const word of ['general', 'appearance', 'harnesses', 'stations']) {
      expect(document.querySelector(`[data-testid="menubar-word-${word}"]`)).toHaveAttribute(
        'aria-pressed',
        'false',
      );
    }
  });

  it('T4: Appearance switches toggle useOptics reducedMotion and reduceTransparency', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings&settings=appearance']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-settings')!;
    const motionSwitch = panel.querySelector<HTMLButtonElement>(
      'button[role="switch"][aria-label="Reduce motion"]',
    )!;
    const transparencySwitch = panel.querySelector<HTMLButtonElement>(
      'button[role="switch"][aria-label="Reduce transparency"]',
    )!;

    expect(motionSwitch).toHaveAttribute('aria-checked', 'false');
    expect(transparencySwitch).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(motionSwitch);
    expect(motionSwitch).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.getAttribute('data-motion')).toBe('reduced');
    expect(localStorage.getItem('vetaos.v3.reducedMotion')).toBe('true');

    fireEvent.click(transparencySwitch);
    expect(transparencySwitch).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.getAttribute('data-transparency')).toBe('reduced');
    expect(localStorage.getItem('vetaos.v4.reduceTransparency')).toBe('true');
  });

  it('T5: remaining 6 categories render exact group and row counts', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-settings')!;
    const expected: Record<string, { groups: number; rows: number }> = {
      general: { groups: 3, rows: 9 },
      stations: { groups: 1, rows: 7 },
      wallpaper: { groups: 1, rows: 1 },
      notifications: { groups: 2, rows: 6 },
      privacy: { groups: 2, rows: 6 },
      about: { groups: 3, rows: 9 },
    };

    for (const [id, counts] of Object.entries(expected)) {
      fireEvent.click(panel.querySelector(`.settings-nav-row[data-settings-page="${id}"]`)!);
      expect(panel.querySelectorAll('.settings-group')).toHaveLength(counts.groups);
      expect(panel.querySelectorAll('.settings-row')).toHaveLength(counts.rows);
      if (id === 'about') {
        const link = panel.querySelector<HTMLAnchorElement>('a.settings-link');
        expect(link).toBeInTheDocument();
        expect(link).toHaveAttribute('href', './LICENSES/THIRD_PARTY.md');
        expect(link?.textContent).toBe('View licenses  ›');
      }
    }
  });

  it('T6: MenuBar removal keeps Settings page and URL in sync from the HUD strip', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-settings')!;
    fireEvent.click(document.querySelector('[data-testid="menubar-word-stations"]')!);

    expect(panel.querySelector('.settings-nav-row[data-settings-page="stations"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(new URLSearchParams(window.location.search).get('settings')).toBe('stations');
  });

  it('T7: exportSnapshot contains no Settings keys', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const snap = (
      window.__vetaDomains as { exportSnapshot: () => Record<string, unknown> }
    ).exportSnapshot();
    const keys = Object.keys(snap).filter((k) => k.toLowerCase().includes('setting'));
    expect(keys).toEqual([]);
  });

  it('T8: clean unmount on station switch', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(document.getElementById('settings-root')).toBeInTheDocument();
    fireEvent.click(document.querySelector('[data-testid="dock-life"]')!);
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(document.getElementById('settings-root')).toBeNull();
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('T9: Settings files contain zero forbidden CSS/DOM patterns', () => {
    const dir = path.resolve(process.cwd(), 'src/stations/settings');
    const css = fs.readFileSync(path.join(dir, 'SettingsStation.module.css'), 'utf8');
    expect(css).not.toMatch(new RegExp(`!${'important'}`));
    expect(css).not.toMatch(/#[A-Za-z_-]/);
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/rgba?\(/);
    expect(css).not.toMatch(/https?:\/\//);

    const forbidden = [
      new RegExp(`dangerouslySet${'InnerHTML'}`),
      new RegExp(`inner${'HTML'}`),
      new RegExp(`insertAdjacent${'HTML'}`),
      new RegExp(`eval${'\\('}`),
    ];
    const tsxFiles = [
      path.join(dir, 'SettingsStation.tsx'),
      path.join(dir, 'parts/SettingsSidebar.tsx'),
      path.join(dir, 'parts/SettingsContent.tsx'),
    ];
    for (const file of tsxFiles) {
      const src = fs.readFileSync(file, 'utf8');
      for (const rx of forbidden) {
        expect(src).not.toMatch(rx);
      }
    }
  });
});
