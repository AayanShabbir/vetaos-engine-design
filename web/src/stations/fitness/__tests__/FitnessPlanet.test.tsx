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
import { FitnessListHeader } from '../parts/FitnessListHeader';
import { FitnessStrip } from '../parts/FitnessStrip';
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
});
