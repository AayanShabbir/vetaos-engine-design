import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';
import { EarthStage } from '../../../shell/EarthStage';
import { EngineProvider } from '../../../data/engineStore';
import { StationProvider } from '../../../shell/useStation';

describe('EarthStage', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('is-earth-paused-hidden');
    delete window.__vetaEngine;
    delete window.VetaV3Shell;
  });

  it('renders earth host ids with no uncaught errors when the engine module is unavailable', async () => {
    const errors: unknown[] = [];
    const onError = (event: ErrorEvent) => errors.push(event.error);
    window.addEventListener('error', onError);
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    await act(async () => {
      await Promise.resolve();
    });
    expect(document.getElementById('earth-stage')).toBeInTheDocument();
    expect(document.getElementById('earth-webgl-canvas')).toBeInTheDocument();
    expect(document.getElementById('earth-markers-layer')).toBeInTheDocument();
    expect(document.getElementById('earth-fallback')).toBeInTheDocument();
    expect(document.getElementById('earth-fallback-pins')).toBeInTheDocument();
    expect(errors).toEqual([]);
    window.removeEventListener('error', onError);
  });

  it('pauses on leave and resumes with veta:tab-change', () => {
    vi.useFakeTimers();
    const simulate = vi.fn();
    const tabChange = vi.fn();
    window.__vetaEngine = {
      getState: () => ({ mode: 'webgl' }),
      simulateWebGLFallback: simulate,
    };
    window.addEventListener('veta:tab-change', tabChange);
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    fireEvent.click(document.querySelector('[data-testid="engine-back"]')!);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(simulate).toHaveBeenCalledWith(true);
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(true);

    fireEvent.click(document.querySelector('[data-testid="dock-engine"]')!);
    expect(simulate).toHaveBeenLastCalledWith(false);
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(false);
    expect(tabChange).toHaveBeenCalled();
    window.removeEventListener('veta:tab-change', tabChange);
    vi.useRealTimers();
  });

  it('keeps the public earth.js byte-identical to the protected legacy module', () => {
    const root = resolve(process.cwd(), '..');
    const legacy = readFileSync(resolve(root, 'js/earth.js'));
    const copy = readFileSync(resolve(process.cwd(), 'public/js/earth.js'));
    expect(createHash('sha256').update(copy).digest('hex')).toBe(
      createHash('sha256').update(legacy).digest('hex'),
    );
  });

  it('removes the shell bridge on unmount during an in-flight interaction', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <EngineProvider>
          <StationProvider>
            <EarthStage loadEarthEngine={() => Promise.resolve()} />
          </StationProvider>
        </EngineProvider>
      </MemoryRouter>,
    );
    fireEvent.pointerDown(document.getElementById('earth-stage')!);
    unmount();
    expect(window.VetaV3Shell).toBeUndefined();
  });

  it('syncs marker labels and cancels pending rAF and observers on unmount', async () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 42);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');
    const { unmount } = render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <EngineProvider>
          <StationProvider>
            <EarthStage loadEarthEngine={() => Promise.resolve()} />
          </StationProvider>
        </EngineProvider>
      </MemoryRouter>,
    );
    const layer = document.getElementById('earth-markers-layer')!;
    const btn = document.createElement('button');
    btn.className = 'earth-marker-btn';
    btn.setAttribute('data-marker-id', 'xai');
    const nameSpan = document.createElement('span');
    nameSpan.className = 'earth-marker-name';
    nameSpan.textContent = 'xAI';
    const citySpan = document.createElement('span');
    citySpan.className = 'earth-marker-city';
    citySpan.textContent = 'Memphis · illustrative';
    btn.append(nameSpan, citySpan);
    layer.appendChild(btn);

    await act(async () => {
      await Promise.resolve();
    });
    expect(rafSpy).toHaveBeenCalled();

    unmount();
    expect(cancelSpy).toHaveBeenCalled();
    rafSpy.mockRestore();
    cancelSpy.mockRestore();
  });
});
