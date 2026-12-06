import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';
import { settingsStyles } from '..';
import * as settingsSelection from '../settingsSelection';
import {
  clearSettingsAnchor,
  focusSettingsAnchor,
  selectSettings,
  useSettingsSelection,
} from '../settingsSelection';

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

  it('T1: renders default harnesses page, 8 nav rows across 3 sections, 9 orb rows, and exact ids/testids', () => {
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
    expect(orbRows).toHaveLength(9);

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
    expect(panelIds).toEqual([
      'settings-root',
      'settings-list',
      'settings-inspector',
      'settings-strip',
      'settings-mercury-caption',
      'settings-tether-svg',
      'settings-anchor-layer',
    ]);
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

  it('T9: Settings files contain zero forbidden CSS/DOM patterns and zero --apple-* tokens', () => {
    const dir = path.resolve(process.cwd(), 'src/stations/settings');
    const cssFiles = ['SettingsStation.module.css', 'SettingsPlanet.module.css'];
    for (const file of cssFiles) {
      const css = fs.readFileSync(path.join(dir, file), 'utf8');
      expect(css).not.toMatch(new RegExp(`!${'important'}`));
      expect(css).not.toMatch(/#[A-Za-z_-]/);
      expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(css).not.toMatch(/rgba?\(/);
      expect(css).not.toMatch(/https?:\/\//);
      expect(css).not.toMatch(/--apple-/);
    }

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
      path.join(dir, 'parts/SettingsStrip.tsx'),
    ];
    for (const file of tsxFiles) {
      const src = fs.readFileSync(file, 'utf8');
      expect(src).not.toMatch(/--apple-/);
      for (const rx of forbidden) {
        expect(src).not.toMatch(rx);
      }
    }
  });

  it('T10: renders Mercury planet HUD wiring, caption, strip, and anchor callout', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const win = document.querySelector('#panel-settings .veta-station-window');
    expect(win).toHaveAttribute('data-hud', 'on');
    expect(win).toHaveAttribute('data-planet', 'mercury');
    expect(win).toHaveAttribute('data-station', 'settings');

    const caption = document.getElementById('settings-mercury-caption');
    expect(caption).toBeInTheDocument();
    expect(caption?.textContent).toContain('MERCURY');
    expect(caption?.textContent).toContain('0.387 AU');

    const strip = document.getElementById('settings-strip');
    expect(strip).toBeInTheDocument();
    expect(strip?.textContent).toContain('ACTIVE CONFIGURATION');
    expect(strip?.textContent).toContain('OPTICS & MOTION');
    expect(document.getElementById('settings-anchor-layer')).toBeInTheDocument();
  });

  it('T11: sidebar supports ArrowDown, ArrowUp, Home, and End keyboard navigation', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const nav = document.querySelector('#panel-settings .settings-nav')!;
    const generalBtn = nav.querySelector<HTMLButtonElement>('[data-settings-page="general"]')!;
    const appearanceBtn = nav.querySelector<HTMLButtonElement>('[data-settings-page="appearance"]')!;
    const aboutBtn = nav.querySelector<HTMLButtonElement>('[data-settings-page="about"]')!;

    generalBtn.focus();
    fireEvent.keyDown(nav, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(appearanceBtn);
    expect(appearanceBtn).toHaveAttribute('aria-current', 'page');

    fireEvent.keyDown(nav, { key: 'End' });
    expect(document.activeElement).toBe(aboutBtn);
    expect(aboutBtn).toHaveAttribute('aria-current', 'page');

    fireEvent.keyDown(nav, { key: 'Home' });
    expect(document.activeElement).toBe(generalBtn);
    expect(generalBtn).toHaveAttribute('aria-current', 'page');

    fireEvent.keyDown(nav, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(aboutBtn);
    expect(aboutBtn).toHaveAttribute('aria-current', 'page');
  });

  it('T12: Crystal / Frosted / Solid glass mode buttons update data-glass, storage, and strip', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=settings&settings=appearance']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-settings')!;
    const crystalBtn = panel.querySelector<HTMLButtonElement>('[data-glass-mode="crystal"]')!;
    const frostedBtn = panel.querySelector<HTMLButtonElement>('[data-glass-mode="frosted"]')!;
    const solidBtn = panel.querySelector<HTMLButtonElement>('[data-glass-mode="solid"]')!;

    expect(crystalBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.getAttribute('data-glass')).toBe('crystal');

    fireEvent.click(frostedBtn);
    expect(frostedBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.getAttribute('data-glass')).toBe('frosted');
    expect(localStorage.getItem('vetaos.v5.glassMode')).toBe('frosted');
    expect(document.getElementById('settings-strip')?.textContent).toContain('FROSTED');

    fireEvent.click(solidBtn);
    expect(solidBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.getAttribute('data-glass')).toBe('solid');
    expect(localStorage.getItem('vetaos.v5.glassMode')).toBe('solid');
    expect(document.getElementById('settings-strip')?.textContent).toContain('SOLID');
  });

  it('T13 (D1: M01/M02/M04): syncs selection/focus on mount/navigation, clears on unmount, and exposes settingsStyles', () => {
    const selectSpy = vi.spyOn(settingsSelection, 'selectSettings');
    const focusSpy = vi.spyOn(settingsSelection, 'focusSettingsAnchor');
    const clearSpy = vi.spyOn(settingsSelection, 'clearSettingsAnchor');

    const { unmount } = render(
      <MemoryRouter initialEntries={['/?tab=settings']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(settingsStyles.settingsRoot).toBeTruthy();
    expect(document.getElementById('settings-root')).toHaveClass(settingsStyles.settingsRoot!);
    expect(selectSpy).toHaveBeenCalledWith('settings-page-harnesses');
    expect(focusSpy).toHaveBeenCalledWith('settings-page-harnesses');

    selectSpy.mockClear();
    focusSpy.mockClear();

    fireEvent.click(document.querySelector('.settings-nav-row[data-settings-page="appearance"]')!);
    expect(selectSpy).toHaveBeenCalledWith('settings-page-appearance');
    expect(focusSpy).toHaveBeenCalledWith('settings-page-appearance');

    unmount();
    expect(clearSpy).toHaveBeenCalledTimes(1);
  });

  it('T14 (D1): useSettingsSelection reflects selectSettings, focusSettingsAnchor, and clearSettingsAnchor', () => {
    function SelectionProbe() {
      const { selectedId } = useSettingsSelection();
      return <output data-testid="settings-selection-probe">{selectedId}</output>;
    }

    act(() => {
      selectSettings('settings-page-harnesses');
    });
    const { getByTestId } = render(<SelectionProbe />);
    expect(getByTestId('settings-selection-probe').textContent).toBe('settings-page-harnesses');

    act(() => {
      selectSettings('settings-page-about');
      focusSettingsAnchor('settings-page-about');
    });
    expect(getByTestId('settings-selection-probe').textContent).toBe('settings-page-about');

    act(() => {
      clearSettingsAnchor();
    });
    expect(getByTestId('settings-selection-probe').textContent).toBe('settings-page-about');
  });

  it('T15 (D1: M05): compactGapDiameter clamps Mercury pin above #settings-mercury-caption at 1024x600', () => {
    const origW = window.innerWidth;
    const origH = window.innerHeight;
    const origSolar = window.__vetaSolar;

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 600 });
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        if (this.id === 'settings-list') {
          return { left: 88, right: 368, top: 64, bottom: 556, width: 280, height: 492, x: 88, y: 64, toJSON: () => ({}) } as DOMRect;
        }
        if (this.id === 'settings-inspector') {
          return { left: 668, right: 1008, top: 64, bottom: 556, width: 340, height: 492, x: 668, y: 64, toJSON: () => ({}) } as DOMRect;
        }
        if (this.id === 'settings-strip') {
          return { left: 384, right: 652, top: 400, bottom: 556, width: 268, height: 156, x: 384, y: 400, toJSON: () => ({}) } as DOMRect;
        }
        if (this.id === 'settings-mercury-caption') {
          return { left: 384, right: 652, top: 260, bottom: 300, width: 268, height: 40, x: 384, y: 260, toJSON: () => ({}) } as DOMRect;
        }
        return { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;
      });
    try {
      render(
        <MemoryRouter initialEntries={['/?tab=settings&settings=about']}>
          <AppRoutes />
        </MemoryRouter>,
      );

      window.__vetaSolar = {
        getAnchor: () => ({
          yaw: 0,
          bearing: 0,
          restYaw: 0,
          anchor: { lat: -54, lon: 0 },
        }),
      } as unknown as typeof window.__vetaSolar;

      act(() => {
        vi.advanceTimersByTime(32);
      });

      const dot = document.querySelector<HTMLElement>('#settings-anchor-layer .earth-marker-dot');
      expect(dot).toBeInTheDocument();
      const topPx = Number.parseFloat(dot!.style.top);
      expect(topPx).toBeLessThanOrEqual(246);
    } finally {
      rectSpy.mockRestore();
      window.__vetaSolar = origSolar;
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: origW });
      Object.defineProperty(window, 'innerHeight', { configurable: true, value: origH });
    }
  });
});
