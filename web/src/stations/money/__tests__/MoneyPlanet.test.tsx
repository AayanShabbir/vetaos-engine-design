import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';
import { MoneyStation } from '../MoneyStation';
import { DomainsProvider } from '../../../data/domainsStore';
import { StationProvider } from '../../../shell';
import {
  MONEY_TAB_LABELS,
  moneyAnchorForId,
  moneyBudgetId,
  moneyLabelForId,
  moneyPaneOfId,
  moneyPaperId,
  moneyRowId,
  moneyTabId,
} from '../moneyAnchor';
import { clearMoneyAnchor, focusMoneyAnchor, selectMoney } from '../moneySelection';

const FROZEN_NOW = new Date('2026-12-01T15:00:00.000Z');

function renderMoney(path = '/?tab=money') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('Money on Jupiter (E4 Planet HUD)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(FROZEN_NOW);
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');

    class MockResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    vi.stubGlobal(
      'uPlot',
      vi.fn(function (this: { destroy: () => void; width: number }) {
        this.destroy = vi.fn();
        this.width = 320;
      }),
    );
    vi.spyOn(HTMLDivElement.prototype, 'clientWidth', 'get').mockReturnValue(320);
    vi.spyOn(HTMLDivElement.prototype, 'clientHeight', 'get').mockReturnValue(180);
  });

  afterEach(() => {
    delete window.__vetaSolar;
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('moneyAnchorForId is deterministic and separates Stocks, Budget, and Paper into distinct lat bands', () => {
    const a1 = moneyAnchorForId(moneyRowId('NVDA'));
    const a2 = moneyAnchorForId(moneyRowId('NVDA'));
    expect(a1).toEqual(a2);
    expect(a1.lat).toBeGreaterThanOrEqual(18);
    expect(a1.lat).toBeLessThanOrEqual(48);

    const b1 = moneyAnchorForId(moneyBudgetId('Rent'));
    expect(b1.lat).toBeGreaterThanOrEqual(-10);
    expect(b1.lat).toBeLessThanOrEqual(16);

    const p1 = moneyAnchorForId(moneyPaperId('MSFT'));
    expect(p1.lat).toBeGreaterThanOrEqual(-42);
    expect(p1.lat).toBeLessThanOrEqual(-14);

    expect(moneyAnchorForId(moneyTabId('stocks'))).toEqual({ lat: 33, lon: 0 });
    expect(moneyAnchorForId(moneyTabId('budget'))).toEqual({ lat: 3, lon: 60 });
    expect(moneyAnchorForId(moneyTabId('paper'))).toEqual({ lat: -28, lon: 120 });

    expect(moneyPaneOfId(moneyRowId('AAPL'))).toBe('stocks');
    expect(moneyPaneOfId(moneyBudgetId('Food'))).toBe('budget');
    expect(moneyPaneOfId(moneyPaperId('QQQ'))).toBe('paper');
    expect(moneyPaneOfId(moneyTabId('stocks'))).toBe('stocks');
    expect(moneyPaneOfId(moneyTabId('budget'))).toBe('budget');
    expect(moneyPaneOfId(moneyTabId('paper'))).toBe('paper');
    expect(Object.keys(MONEY_TAB_LABELS)).toHaveLength(3);
  });

  it('focusMoneyAnchor and clearMoneyAnchor update and clear planet anchor', () => {
    const setAnchor = vi.fn();
    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'jupiter',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor,
    };
    focusMoneyAnchor(moneyRowId('TSLA'));
    expect(setAnchor).toHaveBeenCalledWith(moneyAnchorForId(moneyRowId('TSLA')));
    expect(window.__planetPendingAnchor).toEqual(moneyAnchorForId(moneyRowId('TSLA')));

    clearMoneyAnchor();
    expect(setAnchor).toHaveBeenCalledWith(null);
    expect(window.__planetPendingAnchor).toBeNull();
  });

  it('moneyLabelForId resolves human labels for rows, budgets, paper holdings, and tabs', () => {
    expect(moneyLabelForId('money-row-TSLA')).toBe('TSLA');
    expect(moneyLabelForId('money-row-SMH')).toBe('SMH');
    expect(moneyLabelForId('money-budget-rent')).toBe('Rent');
    expect(moneyLabelForId('money-paper-QQQ')).toBe('QQQ');
    expect(moneyLabelForId('money-tab-budget')).toBe('Budget');
  });

  it('renders Jupiter Engine HUD layout: #money-list, #money-inspector, #money-strip, tether, and anchor layer', () => {
    renderMoney();
    const win = document.querySelector('.veta-station-window[data-station="money"]');
    expect(win).toHaveAttribute('data-hud', 'on');
    expect(win).toHaveAttribute('data-planet', 'jupiter');

    expect(document.getElementById('money-list')).toBeInTheDocument();
    expect(document.getElementById('money-inspector')).toBeInTheDocument();
    expect(document.getElementById('money-strip')).toBeInTheDocument();
    expect(document.getElementById('money-tabs')).toBeInTheDocument();
    expect(document.getElementById('money-tether-svg')).toBeInTheDocument();
    expect(document.getElementById('money-anchor-layer')).toBeInTheDocument();

    // Preserved testids & classes
    expect(screen.getByTestId('money-tab-stocks')).toHaveAttribute('aria-selected', 'true');
    expect(document.querySelectorAll('#panel-money .money-row')).toHaveLength(10);
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('NVDA');
    expect(document.querySelectorAll('#money-strip .money-news-item')).toHaveLength(3);
  });

  it('supports listbox keyboard navigation (ArrowDown, End, Home) and updates planet anchor', () => {
    renderMoney();
    const setAnchor = vi.spyOn(window.__vetaSolar!, 'setAnchor');
    const options = Array.from(document.querySelectorAll<HTMLElement>('#money-list [role="option"]'));
    expect(options.length).toBeGreaterThanOrEqual(5);

    const nvdaOpt = options.find((el) => el.getAttribute('data-money-id') === 'money-row-NVDA')!;
    expect(nvdaOpt).toHaveAttribute('aria-selected', 'true');

    nvdaOpt.focus();
    fireEvent.keyDown(nvdaOpt, { key: 'ArrowDown' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('TSLA');
    expect(setAnchor).toHaveBeenCalledWith(moneyAnchorForId('money-row-TSLA'));
    expect(window.__planetPendingAnchor).toEqual(moneyAnchorForId('money-row-TSLA'));

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'End' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('SMH');

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowUp' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('GOOGL');

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Home' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('AAPL');
  });

  it('supports Budget and Paper listbox keyboard navigation (ArrowDown, ArrowUp, End, Home)', () => {
    renderMoney();

    fireEvent.click(screen.getByTestId('money-tab-budget'));
    const budgetOpts = Array.from(
      document.querySelectorAll<HTMLElement>('[aria-label="Budget categories"] [role="option"]'),
    );
    expect(budgetOpts.length).toBeGreaterThanOrEqual(3);
    budgetOpts[0]!.focus();
    fireEvent.keyDown(budgetOpts[0]!, { key: 'ArrowDown' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('Food');
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'End' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('Buffer');
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowUp' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('Software');
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Home' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('Rent');

    fireEvent.click(screen.getByTestId('money-tab-paper'));
    const paperOpts = Array.from(
      document.querySelectorAll<HTMLElement>('[aria-label="Paper holdings"] [role="option"]'),
    );
    expect(paperOpts).toHaveLength(3);
    paperOpts[0]!.focus();
    fireEvent.keyDown(paperOpts[0]!, { key: 'ArrowDown' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('MSFT');
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'End' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('QQQ');
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowUp' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('MSFT');
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Home' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('NVDA');
  });

  it('pin label stays human when selected row is filtered out and callout shows price and %', () => {
    renderMoney();
    const anchorLayer = document.getElementById('money-anchor-layer')!;
    expect(anchorLayer.textContent).toContain('NVDA');
    expect(anchorLayer.textContent).toContain('146.13');
    expect(anchorLayer.textContent).toContain('+3.65%');

    const tslaRow = document.querySelector<HTMLElement>('[data-money-id="money-row-TSLA"] button')!;
    fireEvent.click(tslaRow);
    const search = document.querySelector<HTMLInputElement>('.money-search')!;
    fireEvent.change(search, { target: { value: 'apple' } });
    expect(anchorLayer.textContent).toContain('TSLA');
    expect(anchorLayer.textContent).not.toContain('money-row-TSLA');
  });

  it('Paper inspector shows Close Pos. button and Paper trade position card', () => {
    renderMoney();
    fireEvent.click(screen.getByTestId('money-tab-paper'));
    const inspector = document.getElementById('money-inspector')!;
    const buttons = Array.from(inspector.querySelectorAll('button')).map((b) => b.textContent?.trim());
    expect(buttons).toContain('Close Pos.');
    expect(buttons).not.toContain('+$813.00');
    expect(inspector.textContent).toContain('Paper trade position');
    expect(inspector.textContent).toContain('Shares');
    expect(inspector.textContent).toContain('Avg cost');
    expect(inspector.textContent).toContain('Market value');
  });

  it('anchors Jupiter when selecting budget and paper-trade rows', () => {
    renderMoney();
    const setAnchor = vi.spyOn(window.__vetaSolar!, 'setAnchor');

    fireEvent.click(screen.getByTestId('money-tab-budget'));
    const rentRow = document.querySelector<HTMLElement>('[data-money-id="money-budget-rent"]')!;
    expect(rentRow).toBeInTheDocument();
    fireEvent.click(rentRow);
    expect(setAnchor).toHaveBeenCalledWith(moneyAnchorForId('money-budget-rent'));

    fireEvent.click(screen.getByTestId('money-tab-paper'));
    const qqqRow = document.querySelector<HTMLElement>('[data-money-id="money-paper-QQQ"]')!;
    expect(qqqRow).toBeInTheDocument();
    fireEvent.click(qqqRow);
    expect(setAnchor).toHaveBeenCalledWith(moneyAnchorForId('money-paper-QQQ'));
  });

  it('exiting copy does not claim the planet anchor', () => {
    const setAnchor = vi.fn();
    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'jupiter',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor,
    };
    act(() => {
      selectMoney('money-row-AAPL');
    });
    setAnchor.mockClear();
    render(
      <MemoryRouter initialEntries={['/?tab=money']}>
        <DomainsProvider>
          <StationProvider>
            <MoneyStation isExiting />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );
    expect(setAnchor).not.toHaveBeenCalled();
  });

  it('hygiene: no override flags, no raw colours, no unsafe DOM sinks or external URLs in Money files', () => {
    const files = [
      'MoneyPlanet.module.css',
      'MoneyStation.tsx',
      'moneyAnchor.ts',
      'moneySelection.ts',
      'parts/MoneyListHeader.tsx',
      'parts/MoneyWatchlist.tsx',
      'parts/MoneyStocksPane.tsx',
      'parts/MoneyBudgetPane.tsx',
      'parts/MoneyPaperPane.tsx',
    ];
    for (const file of files) {
      const text = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', file), 'utf8');
      expect(text, file).not.toMatch(new RegExp('!' + 'import' + 'ant'));
      expect(text, file).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(text, file).not.toMatch(/\brgba?\(|\bhsla?\(/);
      expect(text, file).not.toMatch(
        new RegExp(['inner', 'HTML'].join('') + '|' + ['dangerously', 'SetInner', 'HTML'].join('') + '|eval\\('),
      );
      expect(text, file).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/);
    }
  });

  it('CSS regression guard: no --apple-font, no --apple-system-blue, no unintended border-radius', () => {
    const baseDir = join(dirname(fileURLToPath(import.meta.url)), '..');
    for (const cssFile of ['MoneyStation.module.css', 'MoneyPlanet.module.css']) {
      const css = readFileSync(join(baseDir, cssFile), 'utf8');
      expect(css, cssFile).not.toMatch(/var\(--apple-font\)/);
      expect(css, cssFile).not.toMatch(/var\(--apple-system-blue\)/);
      const nonZeroRadii = Array.from(css.matchAll(/border-radius:\s*([^;]+);/g))
        .map((m) => m[1]!.trim())
        .filter((val) => val !== '0' && val !== '4px' && val !== '50%');
      expect(nonZeroRadii, `${cssFile} unexpected border-radius`).toEqual([]);
    }
  });
});
