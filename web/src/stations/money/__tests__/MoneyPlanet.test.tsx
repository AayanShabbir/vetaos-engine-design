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
  moneyPaneOfId,
  moneyPaperId,
  moneyRowId,
  moneyTabId,
} from '../moneyAnchor';
import { selectMoney } from '../moneySelection';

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
    expect(Object.keys(MONEY_TAB_LABELS)).toHaveLength(3);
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

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Home' });
    expect(document.querySelector('#money-inspector .money-id-symbol')).toHaveTextContent('AAPL');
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
});
