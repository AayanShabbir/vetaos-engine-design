import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../App';

describe('Engine Earth pause/resume lifecycle (arbiter stop-before-start)', () => {
  let simulateMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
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
    vi.restoreAllMocks();
  });

  it('synchronously pauses WebGL Earth on leaving Engine and resumes on re-entry', () => {
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(simulateMock).not.toHaveBeenCalled();

    fireEvent.click(document.querySelector('[data-testid="engine-back"]')!);
    expect(simulateMock).toHaveBeenCalledTimes(1);
    expect(simulateMock).toHaveBeenCalledWith(true);
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(true);

    fireEvent.click(document.querySelector('[data-testid="dock-engine"]')!);
    expect(simulateMock).toHaveBeenCalledTimes(2);
    expect(simulateMock).toHaveBeenLastCalledWith(false);
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(false);
  });

  it('keeps pause/resume balanced across rapid Engine -> Life -> Engine reversals', () => {
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    fireEvent.click(document.querySelector('[data-testid="engine-back"]')!);
    expect(simulateMock).toHaveBeenLastCalledWith(true);
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(true);

    fireEvent.click(document.querySelector('[data-testid="dock-engine"]')!);
    expect(simulateMock).toHaveBeenLastCalledWith(false);
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(false);
  });

  it('does not call simulateWebGLFallback on native fallback mode', () => {
    window.__vetaEngine = {
      getState: vi.fn(() => ({ mode: 'fallback' })),
      simulateWebGLFallback: simulateMock as unknown as (enable: boolean) => unknown,
    };
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    fireEvent.click(document.querySelector('[data-testid="engine-back"]')!);
    expect(simulateMock).not.toHaveBeenCalled();
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(false);

    fireEvent.click(document.querySelector('[data-testid="dock-engine"]')!);
    expect(simulateMock).not.toHaveBeenCalled();
  });
});
