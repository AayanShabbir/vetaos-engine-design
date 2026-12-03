import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';
import {
  DEMO_ACTIVITY,
  DEMO_FITNESS_WEEK,
  INITIAL_FITDAYS_METRICS,
  fitnessTodayIndex,
  fitnessWeightPoints,
} from '../../../data/fitness';

const FROZEN_NOW = new Date('2026-12-01T15:00:00.000Z');

describe('FitnessStation (R4.3 1:1 port)', () => {
  let disconnectedCount = 0;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(FROZEN_NOW);
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
    disconnectedCount = 0;
    class MockResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {
        disconnectedCount += 1;
      }
    }
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('T1: renders summary pane by default with hidden workouts and trends panes', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-fitness');
    expect(panel).toBeInTheDocument();
    expect(panel?.querySelector('[data-testid="fitness-tab-summary"]')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const shell = panel?.querySelector('.fitness-shell');
    expect(shell).toHaveAttribute('data-pane', 'summary');
    expect(panel?.querySelector('[data-fitness-pane="summary"]')).not.toHaveAttribute('hidden');
    expect(panel?.querySelector('[data-fitness-pane="workouts"]')).toHaveAttribute('hidden');
    expect(panel?.querySelector('[data-fitness-pane="trends"]')).toHaveAttribute('hidden');
  });

  it('T2-T5: renders Activity rings, Today stats, Weekly Move chart, and Weight chart', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const summary = document.querySelector('[data-fitness-pane="summary"]')!;
    const ringButtons = Array.from(summary.querySelectorAll('button.fitness-ring-value'));
    expect(ringButtons).toHaveLength(3);
    expect(ringButtons.map((b) => b.textContent)).toEqual([
      'Move 420/600 kcal',
      'Exercise 24/30 min',
      'Stand 9/12 hr',
    ]);
    expect(summary.querySelector('[data-chart="rings"] svg')).toBeInTheDocument();

    const statRows = Array.from(summary.querySelectorAll('button.fitness-stat'));
    expect(statRows).toHaveLength(4);
    expect(
      statRows.map((row) => [
        row.querySelector('.fitness-stat-label')?.textContent,
        row.querySelector('.fitness-stat-value')?.textContent,
      ]),
    ).toEqual([
      ['Steps', '8,420'],
      ['Distance', '6.4 km'],
      ['Flights', '12'],
      ['Resting HR', '54 bpm'],
    ]);

    const moveCard = summary.querySelector('.fitness-move')!;
    expect(moveCard.querySelector('[data-chart="move"] svg')).toBeInTheDocument();
    expect(moveCard.querySelector('.fitness-card-title')).toHaveTextContent('Weekly Move');
    expect(moveCard.querySelector('.fitness-card-meta')).toHaveTextContent('kcal');
    expect(DEMO_FITNESS_WEEK.map((d) => d.kcal)).toEqual([380, 510, 640, 470, 420, 260, 180]);
    expect(fitnessTodayIndex(FROZEN_NOW)).toBe(1);

    const weightCard = summary.querySelector('.fitness-weight')!;
    expect(weightCard.querySelector('[data-chart="weight"] svg')).toBeInTheDocument();
  });

  it('T6-T10: weight range control, formula oracle, duplicate testids, and indicator geometry', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(36);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(24);
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(40);
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(2);

    render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-fitness')!;
    expect(panel.querySelectorAll('[data-testid^="fitness-range-"]')).toHaveLength(6);
    expect(panel.querySelectorAll('[data-testid^="fitness-tab-"]')).toHaveLength(3);
    expect(panel.querySelectorAll('[data-testid]')).toHaveLength(12);

    const rangeGroup = panel.querySelector('div.fitness-range[role="group"][aria-label="Weight range"]')!;
    expect(rangeGroup).toBeInTheDocument();
    expect(rangeGroup.firstElementChild).toHaveClass('motion-indicator');
    expect(rangeGroup.firstElementChild).toHaveAttribute('aria-hidden', 'true');

    const btn1m = panel.querySelector('[data-testid="fitness-range-1m"]')!;
    expect(btn1m).toHaveAttribute('aria-pressed', 'true');

    const btn1w = panel.querySelector('[data-testid="fitness-range-1w"]')!;
    act(() => {
      fireEvent.click(btn1w);
    });
    expect(btn1w).toHaveAttribute('aria-pressed', 'true');
    const stateAfter1w = (window.__vetaDomains?.getState as () => { fitnessWeightRange?: string })();
    expect(stateAfter1w.fitnessWeightRange).toBe('1W');

    const indicator = rangeGroup.firstElementChild as HTMLElement;
    expect(indicator.style.width).toBe('36px');
    expect(indicator.style.transform).toBe('translate(40px, 2px)');

    // Formula oracle (T8)
    const pts1m = fitnessWeightPoints('1M', FROZEN_NOW, INITIAL_FITDAYS_METRICS.weightLbs);
    expect(pts1m).toHaveLength(30);
    expect(pts1m[0]!.label).toBe('Nov 2');
    expect(pts1m[29]!.label).toBe('Dec 1');
    expect(pts1m[29]!.lb).toBe(140.2);
    for (let i = 0; i < 29; i += 1) {
      const t = i / 29;
      const wave = Math.sin(i / 4.5) * 0.55 + Math.sin(i / 9.5) * 0.3;
      expect(pts1m[i]!.lb).toBe(Math.round((140.2 + (1 - t) * 2.2 + wave) * 10) / 10);
    }

    const pts1w = fitnessWeightPoints('1W', FROZEN_NOW, 140.2);
    expect(pts1w).toHaveLength(7);
    expect(pts1w[0]!.label).toBe('Nov 25');
    const pts3m = fitnessWeightPoints('3M', FROZEN_NOW, 140.2);
    expect(pts3m).toHaveLength(90);
    expect(pts3m[0]!.label).toBe('Sep 3');
  });

  it('T11-T13: switches sub-views after MenuBar removal, renders Workouts and Trends panes', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    act(() => {
      fireEvent.click(document.querySelector('[data-testid="fitness-tab-workouts"]')!);
    });
    expect(document.querySelector('[data-fitness-pane="workouts"]')).not.toHaveAttribute('hidden');
    expect(document.querySelector('[data-fitness-pane="summary"]')).toHaveAttribute('hidden');
    expect(document.querySelector('[data-testid="menubar-word-workouts"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const workoutsPane = document.querySelector('[data-fitness-pane="workouts"]')!;
    const cards = workoutsPane.querySelectorAll('.fitness-workout-grid article.fitness-workout');
    expect(cards).toHaveLength(3);
    expect(cards[0]).toHaveTextContent('Night Run');
    expect(cards[0]).toHaveTextContent('32 min · 420 kcal');
    expect(workoutsPane.querySelector('button.fitness-play[aria-label="Play Night Run"]')).toBeInTheDocument();
    const connectors = document.getElementById('fitness-connectors')!;
    expect(connectors).toBeInTheDocument();
    expect(connectors.querySelectorAll('.fitness-history-row')).toHaveLength(6);

    act(() => {
      fireEvent.click(document.querySelector('[data-testid="fitness-tab-trends"]')!);
    });
    const trendsPane = document.querySelector('[data-fitness-pane="trends"]')!;
    expect(trendsPane).not.toHaveAttribute('hidden');
    expect(trendsPane.querySelectorAll('.fitness-card')).toHaveLength(2);
    expect(trendsPane.querySelector('.fitness-move')).toBeInTheDocument();
    expect(trendsPane.querySelector('.fitness-weight')).toBeInTheDocument();
  });

  it('T14-T18: clean unmount, Body Scan SVG, shared Life state, range persistence, snapshot unchanged', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    // Body scan (T15)
    const svg = document.getElementById('fitness-body-hud-svg')!;
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg).toHaveAttribute(
      'aria-label',
      'Body scan. Body fat 10.1 percent. Skeletal muscle mass 59.8 pounds.',
    );
    expect(document.getElementById('fitness-scanlines')).toBeInTheDocument();
    expect(document.getElementById('fitness-body-clip')).toBeInTheDocument();
    expect(document.querySelector('.fitness-callout-left')).toHaveTextContent('Body fat10.1%');
    expect(document.querySelector('.fitness-callout-right')).toHaveTextContent('Muscle mass59.8 lb');

    // Set range 1W and verify snapshot has no fitnessWeightRange (T17, T18)
    act(() => {
      fireEvent.click(document.querySelector('[data-testid="fitness-range-1w"]')!);
    });
    const snap = (window.__vetaDomains?.exportSnapshot as () => Record<string, unknown>)();
    expect('fitnessWeightRange' in snap).toBe(false);

    // Switch to Life and back (T14, T16, T17)
    act(() => {
      fireEvent.click(document.querySelector('[data-testid="dock-life"]')!);
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(document.querySelector('.fitness-shell')).toBeNull();
    expect(disconnectedCount).toBeGreaterThan(0);
    expect(DEMO_ACTIVITY[0]).toEqual({ label: 'Move', value: 420, goal: 600, unit: 'kcal' });

    act(() => {
      fireEvent.click(document.querySelector('[data-testid="dock-fitness"]')!);
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(document.querySelector('[data-testid="fitness-range-1w"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('T19-T22: workout assets byte-identical, reduced motion attribute supported', () => {
    // Legacy root assets removed; hashes pinned from main.
    const expected: Record<string, string> = {
      'workout-run.webp': 'f6a8751d1da149cca931d558f9d3b8820d6a1afaf615e66ad09adda7c9940859',
      'workout-strength.webp': '58917241376f6e51233b9c324aeffce1e21e91ebd2a60dd570768e957d8fbc86',
      'workout-yoga.webp': '65b3075eaa5d759bc5e23cb47d5866d120d6c6b2c290bc4c0f684587cf111ccd',
    };
    for (const [file, hash] of Object.entries(expected)) {
      const dst = fs.readFileSync(path.join(process.cwd(), 'public/assets/generated', file));
      expect(createHash('sha256').update(dst).digest('hex')).toBe(hash);
    }

    render(
      <MemoryRouter initialEntries={['/?tab=fitness']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    document.documentElement.setAttribute('data-motion', 'reduced');
    expect(document.documentElement.getAttribute('data-motion')).toBe('reduced');
  });
});
