import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';
import { DEMO_MONEY_PAPER, moneyQuote } from '../../../data/money';

const FROZEN_NOW = new Date('2026-12-01T15:00:00.000Z');

describe('MoneyStation (R4.4 1:1 port)', () => {
  let disconnectedCount = 0;
  let uPlotCalls: Array<{ opts: Record<string, unknown>; data: unknown[] }> = [];

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(FROZEN_NOW);
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
    disconnectedCount = 0;
    uPlotCalls = [];

    class MockResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {
        disconnectedCount += 1;
      }
    }
    vi.stubGlobal('ResizeObserver', MockResizeObserver);

    const MockUPlot = vi.fn(function (
      this: { destroy: () => void; width: number },
      opts: Record<string, unknown>,
      data: unknown[],
    ) {
      uPlotCalls.push({ opts, data });
      this.destroy = vi.fn();
      this.width = 600;
    });
    vi.stubGlobal('uPlot', MockUPlot);

    vi.spyOn(HTMLDivElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    vi.spyOn(HTMLDivElement.prototype, 'clientHeight', 'get').mockReturnValue(320);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('T1: renders stocks pane by default with hidden budget and paper panes', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=money']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-money');
    expect(panel).toBeInTheDocument();
    expect(panel?.querySelector('[data-testid="money-tab-stocks"]')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const shell = panel?.querySelector('.money-shell');
    expect(shell).toHaveAttribute('data-pane', 'stocks');
    expect(panel?.querySelector('[data-money-pane="stocks"]')).not.toHaveAttribute('hidden');
    expect(panel?.querySelector('[data-money-pane="budget"]')).toHaveAttribute('hidden');
    expect(panel?.querySelector('[data-money-pane="paper"]')).toHaveAttribute('hidden');
  });

  it('T2-T3: renders 10 watchlist rows, filters by search, and selects AAPL', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=money']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-money')!;
    const rows = Array.from(panel.querySelectorAll('.money-watch-list .money-row'));
    expect(rows).toHaveLength(10);
    const nvdaRow = rows.find((r) => r.querySelector('.money-symbol')?.textContent === 'NVDA');
    expect(nvdaRow).toHaveClass('is-selected');
    expect(nvdaRow).toHaveAttribute('aria-pressed', 'true');

    const search = panel.querySelector<HTMLInputElement>('.money-search')!;
    fireEvent.change(search, { target: { value: 'apple' } });
    const filtered = Array.from(panel.querySelectorAll('.money-watch-list .money-row'));
    expect(filtered).toHaveLength(1);
    expect(filtered[0]!.querySelector('.money-symbol')?.textContent).toBe('AAPL');

    fireEvent.click(filtered[0]!);
    expect(panel.querySelector('.money-id-symbol')?.textContent).toBe('AAPL');
    expect(panel.querySelector('.money-price')?.textContent).toBe('189.37');
    expect(panel.querySelector('.money-venue')?.textContent).toBe('NASDAQ · USD · Dec 1');
    expect(panel.querySelector('.money-position-rows')?.textContent).toContain('No paper position');

    fireEvent.change(search, { target: { value: 'zzzz' } });
    const empty = panel.querySelector('.money-watch-list .money-row.money-empty');
    expect(empty).toBeInTheDocument();
    expect(empty?.textContent).toBe('No matches');
  });

  it('T4-T5: range control has 8 buttons + motion indicator and uPlot receives 79 points for 1D', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(24);
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.getAttribute('data-testid') === 'money-range-1m' ? 84 : 2;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(2);

    render(
      <MemoryRouter initialEntries={['/?tab=money']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-money')!;
    const rangeButtons = panel.querySelectorAll('[data-testid^="money-range-"]');
    expect(rangeButtons).toHaveLength(8);
    expect(panel.querySelector('[data-testid="money-range-1d"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const track = panel.querySelector('.money-range')!;
    const indicator = track.firstElementChild as HTMLElement;
    expect(indicator).toHaveClass('motion-indicator');
    expect(indicator).toHaveAttribute('aria-hidden', 'true');

    const chartHost = panel.querySelector('[data-chart="price"]');
    expect(chartHost).toHaveAttribute('data-symbol', 'NVDA');
    expect(chartHost).toHaveAttribute('data-range', '1D');
    expect(uPlotCalls.length).toBeGreaterThan(0);
    expect(uPlotCalls[0]!.data[0]).toHaveLength(79);

    fireEvent.click(panel.querySelector('[data-testid="money-range-1m"]')!);
    expect(
      (window.__vetaDomains?.getState as () => { moneyRange: string })().moneyRange,
    ).toBe('1M');
    expect(indicator.style.transform).toBe('translate(84px, 2px)');
  });

  it('T6-T8: budget and paper panes after MenuBar removal, render charts, and paper row selects symbol', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=money']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-money')!;
    fireEvent.click(panel.querySelector('[data-testid="money-tab-budget"]')!);
    expect(panel.querySelector('.money-shell')).toHaveAttribute('data-pane', 'budget');
    expect(document.querySelector('[data-testid="menubar-word-budget"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(panel.querySelector('.money-budget-assigned')?.textContent).toBe(
      'Assigned $3,200.00 · Spent $2,698.00',
    );
    expect(panel.querySelectorAll('.money-budget-row')).toHaveLength(7);
    expect(panel.querySelector('[data-chart="budget"] svg')).toBeInTheDocument();

    fireEvent.click(panel.querySelector('[data-testid="money-tab-paper"]')!);
    expect(panel.querySelector('.money-shell')).toHaveAttribute('data-pane', 'paper');
    expect(document.querySelector('[data-testid="menubar-word-paper"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(panel.querySelector('.money-paper-equity')?.textContent).toBe('$147,350.86');
    const paperRows = Array.from(panel.querySelectorAll('.money-paper-row'));
    expect(paperRows).toHaveLength(3);
    expect(panel.querySelectorAll('.money-paper-body .money-pair')).toHaveLength(1);
    expect(panel.querySelector('[data-chart="pnl"] svg')).toBeInTheDocument();

    const msftRow = paperRows.find((r) => r.textContent?.includes('MSFT'))!;
    fireEvent.click(msftRow);
    expect(
      (window.__vetaDomains?.getState as () => { moneySymbol: string })().moneySymbol,
    ).toBe('MSFT');
  });

  it('supports ?money=papertrade alias', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=money&money=papertrade']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-money')!;
    expect(panel.querySelector('[data-money-pane="paper"]')).not.toHaveAttribute('hidden');
  });

  it('T9-T12: testid/id counts, shared Life state, snapshot isolation, and clean unmount', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/?tab=money']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-money')!;
    expect(panel.querySelectorAll('[data-testid]')).toHaveLength(14);
    expect(Array.from(panel.querySelectorAll('[id]')).map((el) => el.id)).toEqual([
      'money-list',
      'money-tabs',
      'money-inspector',
      'money-strip',
      'money-tether-svg',
      'money-anchor-layer',
    ]);
    expect(DEMO_MONEY_PAPER.equity).toBeCloseTo(147350.86, 2);
    expect(moneyQuote('NVDA').price).toBe(146.13);

    fireEvent.click(panel.querySelector('[data-testid="money-range-1m"]')!);
    const snap = (
      window.__vetaDomains?.exportSnapshot as () => Record<string, unknown>
    )();
    expect('moneySymbol' in snap).toBe(false);
    expect('moneyRange' in snap).toBe(false);
    expect('moneyQuery' in snap).toBe(false);

    fireEvent.click(document.querySelector('[data-testid="dock-life"]')!);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(document.getElementById('panel-money')).toBeNull();
    expect(document.querySelector('.money-shell')).toBeNull();
    expect(disconnectedCount).toBeGreaterThan(0);

    fireEvent.click(document.querySelector('[data-testid="dock-money"]')!);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(
      document.getElementById('panel-money')?.querySelector('[data-testid="money-range-1m"]'),
    ).toHaveAttribute('aria-pressed', 'true');

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('T14: news assets byte-identical to main', () => {
    // Legacy root assets removed; hashes pinned from main.
    const expected: Record<string, string> = {
      'news-chips.webp': 'f36ccb239fc54c5549f25880094199aea01c01278824132ba2cd121cbd24fa8f',
      'news-markets.webp': '9c631db63b42cbea31fd566c60ab20e10cbefce1e4b9bcdc41d264c36fbfb527',
      'news-ev.webp': 'cd9b51f44d29090540322471d14ac4a9e2f820baaa474f36a341d189e6a0c719',
    };
    const webPublic = path.resolve(process.cwd(), 'public/assets/generated');
    for (const [file, hash] of Object.entries(expected)) {
      const a = fs.readFileSync(path.join(webPublic, file));
      expect(createHash('sha256').update(a).digest('hex')).toBe(hash);
    }
  });
});
