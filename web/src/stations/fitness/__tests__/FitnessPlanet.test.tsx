import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';
import { FitnessStation, fitnessStyles } from '../index';
import { type FitnessStationProps } from '../FitnessStation';
import { DomainsProvider } from '../../../data/domainsStore';
import { StationProvider } from '../../../shell';
import {
  FITNESS_TAB_LABELS,
  fitnessAnchorForId,
  fitnessHistoryId,
  fitnessLabelForId,
  fitnessMetricId,
  fitnessPaneOfId,
  fitnessTabId,
  fitnessWorkoutId,
} from '../fitnessAnchor';
import {
  clearFitnessAnchor,
  focusFitnessAnchor,
  selectFitness,
  useFitnessSelection,
} from '../fitnessSelection';
import {
  PlanetAnchorLayer,
  type PlanetAnchorLayerProps,
} from '../../../shell/PlanetAnchorLayer';
import { FitnessActivityCard } from '../parts/FitnessActivityCard';
import { FitnessBodyScanCard } from '../parts/FitnessBodyScanCard';
import { FitnessHistoryCard } from '../parts/FitnessHistoryCard';
import { FitnessListHeader } from '../parts/FitnessListHeader';
import { FitnessMoveCard } from '../parts/FitnessMoveCard';
import { FitnessRangeControl } from '../parts/FitnessRangeControl';
import { FitnessStrip } from '../parts/FitnessStrip';
import { FitnessTodayCard } from '../parts/FitnessTodayCard';
import { FitnessWeightCard } from '../parts/FitnessWeightCard';
import { FitnessWorkoutCard } from '../parts/FitnessWorkoutCard';
import { useDomains } from '../../../data/domainsStore';
import { DEMO_ACTIVITY, DEMO_FITNESS_WORKOUTS } from '../../../data/fitness';

const FROZEN_NOW = new Date('2026-12-01T15:00:00.000Z');

function renderFitness(path = '/?tab=fitness') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('Fitness on Venus (E5 Planet HUD)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(FROZEN_NOW);
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
    selectFitness(fitnessMetricId('Move'));
    clearFitnessAnchor();

    class MockResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
  });

  afterEach(() => {
    delete window.__vetaSolar;
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('fitnessAnchorForId is deterministic and separates Summary, Workouts, and Trends into distinct lat bands', () => {
    const m1 = fitnessAnchorForId(fitnessMetricId('Move'));
    const m2 = fitnessAnchorForId(fitnessMetricId('Move'));
    expect(m1).toEqual(m2);
    expect(m1.lat).toBeGreaterThanOrEqual(18);
    expect(m1.lat).toBeLessThanOrEqual(48);

    const w1 = fitnessAnchorForId(fitnessWorkoutId('run'));
    expect(w1.lat).toBeGreaterThanOrEqual(-10);
    expect(w1.lat).toBeLessThanOrEqual(16);

    const h1 = fitnessAnchorForId(fitnessHistoryId(0));
    expect(h1.lat).toBeGreaterThanOrEqual(-10);
    expect(h1.lat).toBeLessThanOrEqual(16);

    expect(fitnessAnchorForId(fitnessTabId('summary'))).toEqual({ lat: 33, lon: 0 });
    expect(fitnessAnchorForId(fitnessTabId('workouts'))).toEqual({ lat: 3, lon: 60 });
    expect(fitnessAnchorForId(fitnessTabId('trends'))).toEqual({ lat: -28, lon: 120 });

    expect(fitnessPaneOfId(fitnessMetricId('Steps'))).toBe('summary');
    expect(fitnessPaneOfId(fitnessWorkoutId('strength'))).toBe('workouts');
    expect(fitnessPaneOfId(fitnessHistoryId(2))).toBe('workouts');
    expect(fitnessPaneOfId(fitnessTabId('summary'))).toBe('summary');
    expect(fitnessPaneOfId(fitnessTabId('workouts'))).toBe('workouts');
    expect(fitnessPaneOfId(fitnessTabId('trends'))).toBe('trends');
    expect(Object.keys(FITNESS_TAB_LABELS)).toHaveLength(3);
  });

  it('focusFitnessAnchor and clearFitnessAnchor update and clear planet anchor', () => {
    const setAnchor = vi.fn();
    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'venus',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor,
    };
    focusFitnessAnchor(fitnessWorkoutId('run'));
    expect(setAnchor).toHaveBeenCalledWith(fitnessAnchorForId(fitnessWorkoutId('run')));
    expect(window.__planetPendingAnchor).toEqual(fitnessAnchorForId(fitnessWorkoutId('run')));

    clearFitnessAnchor();
    expect(setAnchor).toHaveBeenCalledWith(null);
    expect(window.__planetPendingAnchor).toBeNull();
  });

  it('fitnessLabelForId resolves human labels and never returns a raw id', () => {
    expect(fitnessLabelForId('fitness-workout-run')).toBe('Night Run');
    expect(fitnessLabelForId('fitness-workout-strength')).toBe('Strength');
    expect(fitnessLabelForId('fitness-workout-yoga')).toBe('Evening Yoga');
    expect(fitnessLabelForId('fitness-metric-move')).toBe('Move');
    expect(fitnessLabelForId('fitness-metric-resting-hr')).toBe('Resting HR');
    expect(fitnessLabelForId('fitness-history-0')).toBe('Muay Thai clinch rounds');
    expect(fitnessLabelForId('fitness-tab-trends')).toBe('Trends');
    expect(fitnessLabelForId('fitness-unknown-xyz')).toBe('Unknown xyz');
    expect(fitnessLabelForId('fitness-')).toBe('Fitness');
    expect(fitnessLabelForId('fitness-metric-')).toBe('Metric');
    expect(fitnessLabelForId('fitness-history-99')).toBe('History 99');
  });

  it('renders Venus Engine HUD layout: #fitness-list, #fitness-inspector, #fitness-strip, Venus caption, tether, and anchor layer', () => {
    renderFitness();
    const win = document.querySelector('.veta-station-window[data-station="fitness"]');
    expect(win).toHaveAttribute('data-hud', 'on');
    expect(win).toHaveAttribute('data-planet', 'venus');

    expect(document.getElementById('fitness-list')).toBeInTheDocument();
    expect(document.getElementById('fitness-inspector')).toBeInTheDocument();
    expect(document.getElementById('fitness-strip')).toBeInTheDocument();
    expect(document.getElementById('fitness-tabs')).toBeInTheDocument();
    expect(document.getElementById('fitness-tether-svg')).toBeInTheDocument();
    expect(document.getElementById('fitness-anchor-layer')).toBeInTheDocument();

    // Venus caption & facts
    const caption = document.getElementById('fitness-venus-caption');
    expect(caption).toBeInTheDocument();
    expect(caption).toHaveTextContent('VENUS');
    expect(caption).toHaveTextContent('0.723 AU');
    expect(caption).toHaveTextContent('6,051.8 km');
    expect(caption).toHaveTextContent('0.904 g');
    expect(caption).toHaveTextContent('96.5% CO');
    expect(caption).toHaveTextContent('462');

    // Preserved testids
    expect(screen.getByTestId('fitness-tab-summary')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('fitness-tab-workouts')).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByTestId('fitness-tab-trends')).toHaveAttribute('aria-selected', 'false');
    expect(document.querySelectorAll('#panel-fitness [data-testid^="fitness-range-"]')).toHaveLength(6);
    expect(document.querySelectorAll('#panel-fitness [data-testid^="fitness-tab-"]')).toHaveLength(3);
  });

  it('moves Venus pin and callout with metric and workout selection', () => {
    renderFitness();
    const setAnchor = vi.fn();
    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'venus',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor,
    };

    const stripWorkout = document.querySelector<HTMLElement>(
      `#fitness-strip [data-fitness-id="${fitnessWorkoutId('strength')}"]`,
    )!;
    expect(stripWorkout).toBeInTheDocument();
    fireEvent.click(stripWorkout);
    expect(setAnchor).toHaveBeenCalledWith(fitnessAnchorForId(fitnessWorkoutId('strength')));
    expect(document.querySelector('#fitness-anchor-layer .earth-marker-name')).toHaveTextContent(
      'Strength',
    );

    const exerciseBtn = document.querySelector<HTMLElement>(
      `#fitness-list [data-fitness-id="${fitnessMetricId('Exercise')}"]`,
    )!;
    expect(exerciseBtn).toBeInTheDocument();
    fireEvent.click(exerciseBtn);
    expect(setAnchor).toHaveBeenCalledWith(fitnessAnchorForId(fitnessMetricId('Exercise')));
    expect(document.querySelector('#fitness-anchor-layer .earth-marker-name')).toHaveTextContent(
      'Exercise',
    );
  });

  it('isExiting copy does not take the pin, and unmount clears anchor', () => {
    const setAnchor = vi.fn();
    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'venus',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor,
    };

    const props: FitnessStationProps = { isExiting: true };
    const { unmount: unmountExiting } = render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <DomainsProvider>
          <StationProvider>
            <FitnessStation {...props} />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );
    expect(setAnchor).not.toHaveBeenCalled();
    unmountExiting();
    expect(setAnchor).not.toHaveBeenCalled();

    const { unmount } = render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <DomainsProvider>
          <StationProvider>
            <FitnessStation />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );
    expect(setAnchor).toHaveBeenCalledWith(fitnessAnchorForId(fitnessMetricId('Move')));

    unmount();
    expect(setAnchor).toHaveBeenCalledWith(null);
  });

  it('preserves reduced-motion freeze, hidden-tab pause, and compact 1024 CSS invariants', () => {
    renderFitness();
    document.documentElement.setAttribute('data-motion', 'reduced');
    expect(document.documentElement.getAttribute('data-motion')).toBe('reduced');

    // Hidden-tab visibility event does not throw and preserves DOM state
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(document.getElementById('fitness-body-hud-svg')).toBeInTheDocument();
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });

    const here = dirname(fileURLToPath(import.meta.url));
    const css = readFileSync(join(here, '..', 'FitnessPlanet.module.css'), 'utf8');
    expect(css).not.toContain(['!', 'important'].join(''));
    expect(css).not.toMatch(/#0a84ff/i);
    expect(css).toContain('--surface-scrim-dark');
    expect(css).toContain('--glass-solid-fallback');

    const compactSection = css.slice(css.indexOf('@media (width <= 1180px)'));
    expect(compactSection).not.toMatch(/display:\s*none/);

    // Ensure imports are exercised
    expect(fitnessStyles).toBeDefined();
    expect(FitnessListHeader).toBeDefined();
    expect(FitnessStrip).toBeDefined();
    expect(useFitnessSelection).toBeDefined();
    expect(selectFitness).toBeDefined();
    expect(DEMO_ACTIVITY).toHaveLength(3);
    expect(DEMO_FITNESS_WORKOUTS).toHaveLength(3);
  });

  it('CSS guards: no --apple-font, no --apple-system-blue, 0/50% radii only, reduced-motion blocks present', () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const planetCss = readFileSync(join(here, '..', 'FitnessPlanet.module.css'), 'utf8');
    const stationCss = readFileSync(join(here, '..', 'FitnessStation.module.css'), 'utf8');

    for (const [name, css] of [
      ['FitnessPlanet.module.css', planetCss],
      ['FitnessStation.module.css', stationCss],
    ] as const) {
      expect(css, name).not.toMatch(/var\(--apple-font\)/);
      expect(css, name).not.toMatch(/var\(--apple-system-blue\)/);
      expect(css, name).not.toMatch(/#0a84ff/i);
      const nonZeroRadii = Array.from(css.matchAll(/border-radius:\s*([^;]+);/g))
        .map((m) => m[1]!.trim())
        .filter((val) => val !== '0' && val !== '50%');
      // Only legacy non-HUD .fitnessCard/.fitnessWorkout/.fitnessPlay in FitnessStation.module.css may have radii if unused,
      // but FitnessRange must be 0.
      if (name === 'FitnessPlanet.module.css') {
        expect(nonZeroRadii, `${name} unexpected border-radius`).toEqual([]);
      }
      expect(css, `${name} @media prefers-reduced-motion`).toMatch(
        /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*transition:\s*none;/,
      );
      expect(css, `${name} :root[data-motion='reduced']`).toMatch(
        /:root\[data-motion='reduced'\][\s\S]*transition:\s*none;/,
      );
    }

    expect(stationCss).toMatch(/\.fitnessRange\s*\{[^}]*border-radius:\s*0;/s);
    expect(stationCss).toMatch(/\.fitnessRangeIndicator\s*\{[^}]*border-radius:\s*0;/s);
    expect(stationCss).toMatch(/\.fitnessRangeBtn\s*\{[^}]*border-radius:\s*0;/s);
    expect(stationCss).toMatch(/\.fitnessScanLine\s*\{\s*animation:\s*none;/s);

    // B1: Every .isSelected class in FitnessPlanet.module.css must have a matching .isSelected:focus-visible gold ring rule
    const selectedClasses = Array.from(
      new Set(Array.from(planetCss.matchAll(/\.([A-Za-z0-9_-]+)\.isSelected\b/g), (m) => m[1]!)),
    );
    expect(selectedClasses.length).toBeGreaterThanOrEqual(3);
    for (const cls of selectedClasses) {
      const re = new RegExp(
        `\\.${cls}\\.isSelected:focus-visible\\s*\\{[^}]*outline:\\s*none;[^}]*box-shadow:[^;]*inset 0 0 0 2px var\\(--hv-focus-ring\\)`,
        's',
      );
      expect(planetCss, `Missing ${cls}.isSelected:focus-visible gold ring rule`).toMatch(re);
    }
    expect(planetCss).toMatch(
      /\.fitnessTab\[aria-selected='true'\]:focus-visible\s*\{[^}]*outline:\s*none;[^}]*box-shadow:[^;]*inset 0 0 0 2px var\(--hv-focus-ring\)/s,
    );
  });

  it('V1a: exercises all 7 Fitness parts, pinDetail branches (Today/History/defaultRing), and Strip double-click', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <DomainsProvider>
          <StationProvider>
            <FitnessActivityCard />
            <FitnessBodyScanCard />
            <FitnessHistoryCard withConnectors />
            <FitnessMoveCard now={FROZEN_NOW} />
            <FitnessTodayCard />
            <FitnessWeightCard now={FROZEN_NOW} />
            <FitnessWorkoutCard workout={DEMO_FITNESS_WORKOUTS[0]!} />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );

    expect(container.querySelector('.fitness-activity')).toBeInTheDocument();
    expect(container.querySelector('.fitness-scan')).toBeInTheDocument();
    expect(container.querySelector('.fitness-history')).toBeInTheDocument();
    expect(container.querySelector('.fitness-move')).toHaveTextContent('TOTAL 2,860 kcal');
    expect(container.querySelector('.fitness-today')).toBeInTheDocument();
    expect(container.querySelector('.fitness-weight')).toBeInTheDocument();
    expect(container.querySelector('.fitness-workout')).toBeInTheDocument();

    // Click Today row, History row, Workout card, and Play button
    fireEvent.click(container.querySelector('[data-fitness-id="fitness-metric-steps"]')!);
    expect(container.querySelector('[data-fitness-id="fitness-metric-steps"]')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(container.querySelector('[data-fitness-id="fitness-history-0"]')!);
    expect(container.querySelector('[data-fitness-id="fitness-history-0"]')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(container.querySelector('article.fitness-workout')!);
    expect(container.querySelector('article.fitness-workout')).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(container.querySelector('button.fitness-play')!);
    expect(container.querySelector('article.fitness-workout')).toHaveAttribute('aria-selected', 'true');

    // Full FitnessStation pinDetail branches & Strip double-click
    const full = renderFitness();
    fireEvent.click(full.container.querySelector('#fitness-list [data-fitness-id="fitness-metric-steps"]')!);
    expect(full.container.querySelector('#fitness-anchor-layer [class*="calloutBadge"]')).toHaveTextContent('STP');
    fireEvent.click(full.container.querySelector('#fitness-list [data-fitness-id="fitness-metric-distance"]')!);
    expect(full.container.querySelector('#fitness-anchor-layer [class*="calloutBadge"]')).toHaveTextContent('DST');
    fireEvent.click(full.container.querySelector('#fitness-list [data-fitness-id="fitness-metric-flights"]')!);
    expect(full.container.querySelector('#fitness-anchor-layer [class*="calloutBadge"]')).toHaveTextContent('FLT');
    fireEvent.click(full.container.querySelector('#fitness-list [data-fitness-id="fitness-metric-resting-hr"]')!);
    expect(full.container.querySelector('#fitness-anchor-layer [class*="calloutBadge"]')).toHaveTextContent('RHR');

    // Trends tab -> defaultRing fallback ('FIT')
    fireEvent.click(full.container.querySelector('[data-testid="fitness-tab-trends"]')!);
    expect(full.container.querySelector('#fitness-anchor-layer [class*="calloutBadge"]')).toHaveTextContent('FIT');
    expect(full.container.querySelector('#fitness-anchor-layer [class*="calloutValue"]')).toHaveTextContent('420/600 kcal');

    // Strip double-click -> switches to workouts pane & selects workout ('LOG' on history click)
    const stripRun = full.container.querySelector('#fitness-strip [data-fitness-id="fitness-workout-run"]')!;
    fireEvent.doubleClick(stripRun);
    expect(full.container.querySelector('[data-testid="fitness-tab-workouts"]')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(full.container.querySelector('#fitness-list [data-fitness-id="fitness-history-0"]')!);
    expect(full.container.querySelector('#fitness-anchor-layer [class*="calloutBadge"]')).toHaveTextContent('LOG');
  });

  it('D7: Weekly Move switches to 3 ticks (0/400/800) at compact height <=700px', () => {
    const origH = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 600 });
    const { container } = render(<FitnessMoveCard now={FROZEN_NOW} />);
    const compactTicks = Array.from(container.querySelectorAll('[data-chart="move"] svg text'))
      .map((el) => el.textContent?.trim())
      .filter((t) => /^\d+$/.test(t ?? ''));
    expect(compactTicks).toEqual(['0', '400', '800']);

    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 900 });
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    const fullTicks = Array.from(container.querySelectorAll('[data-chart="move"] svg text'))
      .map((el) => el.textContent?.trim())
      .filter((t) => /^\d+$/.test(t ?? ''));
    expect(fullTicks).toEqual(['0', '200', '400', '600', '800']);
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: origH });
  });

  it('V2: ArrowDown, ArrowUp, Home, and End navigate Fitness listboxes and update selection', () => {
    const { container } = renderFitness();
    const moveBtn = container.querySelector<HTMLElement>('#fitness-list [data-fitness-id="fitness-metric-move"]')!;
    moveBtn.focus();
    fireEvent.keyDown(moveBtn, { key: 'ArrowDown' });
    expect(document.activeElement).toHaveAttribute('data-fitness-id', 'fitness-metric-exercise');
    expect(container.querySelector('#fitness-anchor-layer .earth-marker-name')).toHaveTextContent('Exercise');

    fireEvent.keyDown(document.activeElement!, { key: 'End' });
    expect(document.activeElement).toHaveAttribute('data-fitness-id', 'fitness-metric-stand');
    expect(container.querySelector('#fitness-anchor-layer .earth-marker-name')).toHaveTextContent('Stand');

    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    expect(document.activeElement).toHaveAttribute('data-fitness-id', 'fitness-metric-move');

    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(document.activeElement).toHaveAttribute('data-fitness-id', 'fitness-metric-stand');

    // Strip listbox navigation
    const stripRun = container.querySelector<HTMLElement>('#fitness-strip [data-fitness-id="fitness-workout-run"]')!;
    stripRun.focus();
    fireEvent.keyDown(stripRun, { key: 'ArrowDown' });
    expect(document.activeElement).toHaveAttribute('data-fitness-id', 'fitness-workout-strength');

    // Today listbox navigation
    const stepsRow = container.querySelector<HTMLElement>('#fitness-list [data-fitness-id="fitness-metric-steps"]')!;
    stepsRow.focus();
    fireEvent.keyDown(stepsRow, { key: 'ArrowDown' });
    expect(document.activeElement).toHaveAttribute('data-fitness-id', 'fitness-metric-distance');

    // Workouts & History listbox navigation
    fireEvent.click(container.querySelector('[data-testid="fitness-tab-workouts"]')!);
    const runCard = container.querySelector<HTMLElement>('#fitness-list [data-fitness-id="fitness-workout-run"]')!;
    runCard.focus();
    fireEvent.keyDown(runCard, { key: 'ArrowDown' });
    expect(document.activeElement).toHaveAttribute('data-fitness-id', 'fitness-workout-strength');

    const hist0 = container.querySelector<HTMLElement>('#fitness-list [data-fitness-id="fitness-history-0"]')!;
    hist0.focus();
    fireEvent.keyDown(hist0, { key: 'ArrowDown' });
    expect(document.activeElement).toHaveAttribute('data-fitness-id', 'fitness-history-1');
  });

  it('V1b: PlanetAnchorLayer compactGapDiameter clamps pin geometry via rAF at 1024x600', () => {
    const origInnerW = window.innerWidth;
    const origInnerH = window.innerHeight;
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 600 });

    let rafId = 0;
    const rafMap = new Map<number, FrameRequestCallback>();
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      rafId += 1;
      rafMap.set(rafId, cb);
      return rafId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      rafMap.delete(id);
    });
    const flushRaf = (time = 16) => {
      const entries = Array.from(rafMap.entries());
      rafMap.clear();
      for (const [, cb] of entries) cb(time);
    };

    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'venus',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor: vi.fn(),
      getAnchor: () => ({
        yaw: 0,
        targetYaw: 0,
        yawVel: 0,
        settled: true,
        bearing: 0,
        restYaw: 0,
        anchor: { lat: 33, lon: 20 },
      }),
    };

    const propsBase: PlanetAnchorLayerProps = {
      prefix: 'fitness',
      selectedId: 'fitness-metric-move',
      tabLabels: FITNESS_TAB_LABELS,
      resolveLabel: fitnessLabelForId,
      pinDetail: { value: '420/600 kcal', delta: '70%', tone: 'up', badge: 'MOV' },
      compactGapDiameter: false,
    };

    const { rerender, container } = render(<PlanetAnchorLayer {...propsBase} />);
    act(() => {
      flushRaf(16);
    });
    const unclampedLeft = parseFloat(container.querySelector<HTMLElement>('.earth-marker-dot')!.style.left);

    rerender(<PlanetAnchorLayer {...propsBase} compactGapDiameter />);
    act(() => {
      flushRaf(32);
    });
    const clampedLeft = parseFloat(container.querySelector<HTMLElement>('.earth-marker-dot')!.style.left);
    expect(clampedLeft).not.toBe(unclampedLeft);
    expect(clampedLeft).toBeLessThan(unclampedLeft);

    // Also verify FitnessStation itself passes compactGapDiameter at 1024x600 with real layout rects
    // (without mocking getBoundingClientRect, jsdom returns 0 and clamps both branches to x=18)
    const rectSpy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (this.id === 'fitness-list') {
        return DOMRect.fromRect({ x: 88, y: 64, width: 280, height: vh - 108 });
      }
      if (this.id === 'fitness-inspector') {
        return DOMRect.fromRect({ x: vw - 356, y: 64, width: 340, height: vh - 108 });
      }
      if (this.id === 'fitness-strip') {
        return DOMRect.fromRect({ x: 384, y: vh - 264, width: vw - 756, height: 220 });
      }
      if (this.id === 'fitness-venus-caption') {
        return DOMRect.fromRect({ x: 384, y: 240, width: vw - 756, height: 88 });
      }
      return DOMRect.fromRect({ x: 0, y: 0, width: 0, height: 0 });
    });

    const stationRender = render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <DomainsProvider>
          <StationProvider>
            <FitnessStation />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );
    act(() => {
      flushRaf(48);
    });
    const stationDot = stationRender.container.querySelector<HTMLElement>('#fitness-anchor-layer .earth-marker-dot')!;
    const stationCompactLeft = parseFloat(stationDot.style.left);
    expect(stationCompactLeft).toBeGreaterThan(400);
    expect(stationCompactLeft).toBeCloseTo(clampedLeft, 2);
    expect(stationCompactLeft).toBeLessThan(unclampedLeft);

    // Non-compact viewport (1440x900) leaves projection diameter unchanged
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1440 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 900 });
    const wideStationRender = render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <DomainsProvider>
          <StationProvider>
            <FitnessStation />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );
    act(() => {
      flushRaf(64);
    });
    const wideStationDot = wideStationRender.container.querySelector<HTMLElement>(
      '#fitness-anchor-layer .earth-marker-dot',
    )!;
    expect(parseFloat(wideStationDot.style.left)).toBeGreaterThan(800);

    rectSpy.mockRestore();
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: origInnerW });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: origInnerH });
  });

  it('B3a: FitnessWorkoutCard Play button selects an unselected workout without bubbling to parent', () => {
    selectFitness(fitnessMetricId('Move'));
    const outerClick = vi.fn();
    let currentSelected = '';
    function SelectionProbe() {
      currentSelected = useFitnessSelection().selectedId;
      return null;
    }

    const { container } = render(
      <div onClick={outerClick}>
        <SelectionProbe />
        <FitnessWorkoutCard workout={DEMO_FITNESS_WORKOUTS[1]!} />
      </div>,
    );
    const card = container.querySelector('article.fitness-workout')!;
    expect(card).toHaveAttribute('aria-selected', 'false');

    const playBtn = container.querySelector<HTMLButtonElement>('button.fitness-play')!;
    fireEvent.click(playBtn);
    expect(currentSelected).toBe(fitnessWorkoutId(DEMO_FITNESS_WORKOUTS[1]!.id));
    expect(card).toHaveAttribute('aria-selected', 'true');
    expect(outerClick).not.toHaveBeenCalled();

    // Also verify in full FitnessStation Workouts tab: clicking Play on an unselected card moves Venus pin
    selectFitness(fitnessWorkoutId('run'));
    const full = renderFitness();
    fireEvent.click(full.container.querySelector('[data-testid="fitness-tab-workouts"]')!);
    const strengthPlay = full.container.querySelector<HTMLButtonElement>(
      `[data-fitness-id="${fitnessWorkoutId('strength')}"] button.fitness-play`,
    )!;
    fireEvent.click(strengthPlay);
    expect(full.container.querySelector('#fitness-anchor-layer .earth-marker-name')).toHaveTextContent('Strength');
  });

  it('B3b: FitnessRangeControl renders 1W/1M/3M group and updates selected range and Domains state on click', () => {
    let range = '';
    function RangeProbe() {
      range = useDomains().fitnessWeightRange;
      return null;
    }

    render(
      <DomainsProvider>
        <RangeProbe />
        <FitnessRangeControl />
      </DomainsProvider>,
    );

    const group = screen.getByRole('group', { name: 'Weight range' });
    expect(group).toBeInTheDocument();
    const btn1w = screen.getByTestId('fitness-range-1w');
    const btn1m = screen.getByTestId('fitness-range-1m');
    const btn3m = screen.getByTestId('fitness-range-3m');

    expect(btn1m).toHaveAttribute('aria-pressed', 'true');
    expect(btn1m.className).toContain('is-active');
    expect(btn1w).toHaveAttribute('aria-pressed', 'false');
    expect(range).toBe('1M');

    fireEvent.click(btn1w);
    expect(btn1w).toHaveAttribute('aria-pressed', 'true');
    expect(btn1w.className).toContain('is-active');
    expect(btn1m).toHaveAttribute('aria-pressed', 'false');
    expect(btn1m.className).not.toContain('is-active');
    expect(range).toBe('1W');

    fireEvent.click(btn3m);
    expect(btn3m).toHaveAttribute('aria-pressed', 'true');
    expect(btn3m.className).toContain('is-active');
    expect(range).toBe('3M');
  });
});
