import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Chart } from '../Chart';

describe('Chart', () => {
  it('renders SVG charts and text summaries for bar, bullet, heatmap, rings, svg-line', () => {
    const { rerender } = render(
      <Chart
        spec={{
          kind: 'bar',
          label: 'Study minutes',
          unit: 'min',
          labels: ['Mon', 'Tue'],
          values: [40, null],
        }}
        testId="chart"
      />,
    );
    expect(screen.getByTestId('chart').querySelector('svg')).toBeInTheDocument();
    expect(screen.getByTestId('chart')).toHaveTextContent('Study minutes (min), zero baseline');

    rerender(
      <Chart
        spec={{ kind: 'bullet', label: 'Protein', value: 92, target: 140, unit: 'g' }}
        testId="chart"
      />,
    );
    expect(screen.getByTestId('chart')).toHaveTextContent('Protein: 92 g of 140 g.');

    rerender(
      <Chart
        spec={{ kind: 'heatmap', label: 'Consistency', rows: 2, cols: 2, values: [1, null, 2, 0] }}
        testId="chart"
      />,
    );
    expect(screen.getByTestId('chart')).toHaveTextContent('Consistency: 3 filled cells, 1 missing.');

    rerender(
      <Chart
        spec={{ kind: 'rings', rings: [{ label: 'Move', value: 420, goal: 600, unit: 'kcal' }] }}
        testId="chart"
      />,
    );
    expect(screen.getByTestId('chart')).toHaveTextContent('Move 420 of 600 kcal.');

    rerender(
      <Chart
        spec={{ kind: 'svg-line', label: 'Weight', unit: 'lb', labels: ['Mon', 'Tue'], values: [160, 159] }}
        testId="chart"
      />,
    );
    expect(screen.getByTestId('chart')).toHaveTextContent('Weight: latest 159 lb.');
  });

  it('handles uPlot fallback and destroy on unmount, plus loading/error', () => {
    const { rerender, unmount } = render(
      <Chart
        spec={{ kind: 'line', label: 'Weight', times: [1, 2], values: [72, 71] }}
        testId="chart"
      />,
    );
    expect(screen.getByTestId('chart')).toHaveTextContent('Chart did not load.');

    const destroy = vi.fn();
    const uPlotMock = vi.fn(function () {
      return { destroy, width: 640 };
    });
    window.uPlot = uPlotMock as unknown as Window['uPlot'];

    rerender(
      <Chart
        spec={{ kind: 'price', label: 'AAPL', times: [1, 2], values: [220, 225], prevClose: 219 }}
        testId="chart"
      />,
    );
    expect(uPlotMock).toHaveBeenCalled();
    unmount();
    expect(destroy).toHaveBeenCalled();
    delete window.uPlot;

    render(<Chart spec={{ kind: 'bullet', label: 'P', value: 1, target: 2 }} loading testId="c-load" />);
    expect(screen.getByTestId('c-load')).toBeInTheDocument();

    render(<Chart spec={{ kind: 'bullet', label: 'P', value: 1, target: 2 }} error="Err" testId="c-err" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Err');
  });

  it('re-renders charts and recreates uPlot when document.fonts.ready resolves', async () => {
    let resolveFonts!: () => void;
    const readyPromise = new Promise<void>((res) => {
      resolveFonts = res;
    });
    const origFonts = Object.getOwnPropertyDescriptor(document, 'fonts');
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { status: 'loading', ready: readyPromise },
    });

    const destroy = vi.fn();
    const uPlotMock = vi.fn(function () {
      return { destroy, width: 640 };
    });
    window.uPlot = uPlotMock as unknown as Window['uPlot'];

    try {
      const { unmount } = render(
        <Chart
          spec={{ kind: 'price', label: 'AAPL', times: [1, 2], values: [220, 225], prevClose: 219 }}
          testId="c-fonts"
        />,
      );
      expect(uPlotMock).toHaveBeenCalledTimes(1);

      await act(async () => {
        resolveFonts();
        await readyPromise;
      });

      expect(destroy).toHaveBeenCalledTimes(1);
      expect(uPlotMock).toHaveBeenCalledTimes(2);
      unmount();
    } finally {
      delete window.uPlot;
      if (origFonts) Object.defineProperty(document, 'fonts', origFonts);
      else delete (document as unknown as { fonts?: unknown }).fonts;
    }
  });
});
