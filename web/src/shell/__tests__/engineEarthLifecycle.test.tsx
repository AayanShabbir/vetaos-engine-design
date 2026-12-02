import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../App';

describe('Engine Earth pause/resume lifecycle', () => {
  let simulateMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    document.documentElement.classList.remove('is-earth-paused-hidden');
    document.documentElement.removeAttribute('data-motion');
    simulateMock = vi.fn();
    window.__vetaEngine = {
      getState: vi.fn(() => ({ mode: 'webgl' })),
      simulateWebGLFallback: simulateMock as unknown as (enable: boolean) => unknown,
    };
  });

  afterEach(() => {
    delete window.__vetaEngine;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('pauses WebGL Earth 200ms after leaving Engine and resumes on re-entry', () => {
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(simulateMock).not.toHaveBeenCalled();

    fireEvent.click(document.querySelector('[data-testid="engine-back"]')!);
    expect(simulateMock).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(simulateMock).toHaveBeenCalledTimes(1);
    expect(simulateMock).toHaveBeenCalledWith(true);
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(true);

    fireEvent.click(document.querySelector('[data-testid="dock-engine"]')!);
    expect(simulateMock).toHaveBeenCalledTimes(2);
    expect(simulateMock).toHaveBeenLastCalledWith(false);
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(false);
  });

  it('cancels pause if re-entering Engine within 200ms', () => {
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    fireEvent.click(document.querySelector('[data-testid="engine-back"]')!);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    fireEvent.click(document.querySelector('[data-testid="dock-engine"]')!);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(simulateMock).not.toHaveBeenCalled();
  });

  it('pauses at 0ms when reduced motion is active', () => {
    localStorage.setItem('vetaos.v3.reducedMotion', 'true');
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    fireEvent.click(document.querySelector('[data-testid="engine-back"]')!);
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(simulateMock).toHaveBeenCalledTimes(1);
    expect(simulateMock).toHaveBeenCalledWith(true);
  });
});
