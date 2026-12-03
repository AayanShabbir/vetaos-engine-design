import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../App';
import { DomainsProvider } from '../../data/domainsStore';
import { EngineProvider } from '../../data/engineStore';
import { SolarStage } from '../SolarStage';
import { EarthStage } from '../EarthStage';
import { ViewportShell } from '../ViewportShell';
import { StationProvider } from '../useStation';
import type { SolarScheduler, ThreeModuleLike } from '../solar/solarScene';

class FakeScheduler implements SolarScheduler {
  private nextId = 1;
  private timeMs = 0;
  private queue = new Map<number, (time: number) => void>();

  requestAnimationFrame = (cb: (time: number) => void): number => {
    const id = this.nextId;
    this.nextId += 1;
    this.queue.set(id, cb);
    return id;
  };

  cancelAnimationFrame = (id: number): void => {
    this.queue.delete(id);
  };

  now = (): number => this.timeMs;

  pendingCount(): number {
    return this.queue.size;
  }

  step(dtMs = 16): void {
    this.timeMs += dtMs;
    const entries = Array.from(this.queue.entries());
    this.queue.clear();
    for (const [, cb] of entries) {
      cb(this.timeMs);
    }
  }
}

interface FakeThreeControls {
  three: ThreeModuleLike;
  renderCalls: number;
  disposed: boolean;
  rendererThrows: boolean;
  failNextTexture: boolean;
  triggerTextureError: () => void;
}

function createFakeThree(opts?: { rendererThrows?: boolean }): FakeThreeControls {
  let textureErrorCb: ((err: unknown) => void) | null = null;
  const controls: FakeThreeControls = {
    renderCalls: 0,
    disposed: false,
    rendererThrows: Boolean(opts?.rendererThrows),
    failNextTexture: false,
    triggerTextureError: () => {
      textureErrorCb?.(new Error('decode failed'));
    },
    three: null as unknown as ThreeModuleLike,
  };

  class Vec3 {
    x: number;
    y: number;
    z: number;
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    set(x: number, y: number, z: number) {
      this.x = x;
      this.y = y;
      this.z = z;
      return this;
    }
    copy(v: Vec3) {
      this.x = v.x;
      this.y = v.y;
      this.z = v.z;
      return this;
    }
  }

  class Obj3D {
    position = new Vec3();
    rotation = { x: 0, y: 0, z: 0 };
    children: Obj3D[] = [];
    add(child: Obj3D) {
      this.children.push(child);
      return this;
    }
  }

  class Camera extends Obj3D {
    aspect = 1;
    updateProjectionMatrix() {}
    lookAt() {}
  }

  class Geo {
    rotateX() {
      return this;
    }
    setAttribute() {}
    setFromPoints() {
      return this;
    }
    dispose() {}
  }

  class Mat {
    opacity = 1;
    dispose() {}
  }

  class Tex {
    colorSpace: unknown = null;
    dispose() {}
  }

  controls.three = {
    Scene: class extends Obj3D {
      background: unknown = null;
    },
    PerspectiveCamera: Camera,
    WebGLRenderer: class {
      domElement: HTMLCanvasElement;
      constructor(cfg: Record<string, unknown>) {
        if (controls.rendererThrows) {
          throw new Error('WebGL unavailable');
        }
        this.domElement = cfg.canvas as HTMLCanvasElement;
      }
      setPixelRatio() {}
      setSize() {}
      render() {
        controls.renderCalls += 1;
      }
      dispose() {
        controls.disposed = true;
      }
    },
    SphereGeometry: Geo,
    RingGeometry: Geo,
    BufferGeometry: Geo,
    BufferAttribute: class {},
    PointsMaterial: Mat,
    Points: Obj3D,
    MeshBasicMaterial: Mat,
    MeshStandardMaterial: Mat,
    LineBasicMaterial: Mat,
    Mesh: Obj3D,
    LineLoop: Obj3D,
    Group: Obj3D,
    AmbientLight: Obj3D,
    PointLight: Obj3D,
    TextureLoader: class {
      load(
        _url: string,
        onLoad?: (t: Tex) => void,
        _onProgress?: undefined,
        onError?: (err: unknown) => void,
      ) {
        const tex = new Tex();
        if (onError) textureErrorCb = onError;
        if (controls.failNextTexture) {
          onError?.(new Error('decode error'));
        } else {
          onLoad?.(tex);
        }
        return tex;
      }
    },
    Color: class {},
    Vector3: Vec3,
    DoubleSide: 2,
    AdditiveBlending: 2,
    SRGBColorSpace: 'srgb',
  };

  return controls;
}

describe('SolarStage + backdrop arbiter lifecycle', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('is-earth-paused-hidden');
    document.documentElement.removeAttribute('data-motion');
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    delete window.__vetaEngine;
    delete window.__vetaSolar;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('retargets Solar→Solar without remounting or disposing the renderer', async () => {
    const scheduler = new FakeScheduler();
    const fake = createFakeThree();
    const loader = vi.fn(async () => fake.three);

    const { rerender } = render(
      <SolarStage active={true} focus="earth" reducedMotion={false} loadThree={loader} scheduler={scheduler} />,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const stage = document.getElementById('solar-stage')!;
    const canvas = document.getElementById('solar-webgl-canvas')!;
    expect(stage).toHaveAttribute('data-focus', 'earth');
    expect(scheduler.pendingCount()).toBe(1);

    act(() => {
      scheduler.step(16);
    });
    expect(fake.renderCalls).toBe(1);

    rerender(
      <SolarStage active={true} focus="mars" reducedMotion={false} loadThree={loader} scheduler={scheduler} />,
    );
    expect(loader).toHaveBeenCalledTimes(1);
    expect(fake.disposed).toBe(false);
    expect(document.getElementById('solar-webgl-canvas')).toBe(canvas);
    expect(stage).toHaveAttribute('data-focus', 'mars');
    expect(window.__vetaSolar?.getState().focus).toBe('mars');
  });

  it('freezes orbits and snaps to focus under reduced motion', async () => {
    const scheduler = new FakeScheduler();
    const fake = createFakeThree();

    const { rerender } = render(
      <SolarStage active={true} focus="earth" reducedMotion={true} loadThree={async () => fake.three} scheduler={scheduler} />,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(scheduler.pendingCount()).toBe(0);
    expect(fake.renderCalls).toBe(1);
    expect(window.__vetaSolar?.getState().settled).toBe(true);

    rerender(
      <SolarStage active={true} focus="jupiter" reducedMotion={true} loadThree={async () => fake.three} scheduler={scheduler} />,
    );
    expect(scheduler.pendingCount()).toBe(0);
    expect(fake.renderCalls).toBe(2);
    expect(window.__vetaSolar?.getState().focus).toBe('jupiter');
    expect(window.__vetaSolar?.getState().settled).toBe(true);
  });

  it('falls back to the focused still on renderer failure, texture decode failure, and context loss', async () => {
    // 1. Renderer construction failure
    const scheduler1 = new FakeScheduler();
    const fakeErr = createFakeThree({ rendererThrows: true });
    const { rerender, unmount } = render(
      <SolarStage active={true} focus="earth" reducedMotion={false} loadThree={async () => fakeErr.three} scheduler={scheduler1} />,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    const still1 = document.getElementById('solar-fallback-still') as HTMLImageElement;
    expect(still1).not.toHaveAttribute('hidden');
    expect(still1.getAttribute('src')).toBe('/assets/planets/fallback-earth.webp');

    rerender(
      <SolarStage active={true} focus="mars" reducedMotion={false} loadThree={async () => fakeErr.three} scheduler={scheduler1} />,
    );
    expect(still1.getAttribute('src')).toBe('/assets/planets/fallback-mars.webp');
    unmount();

    // 2. Texture decode failure
    const scheduler2 = new FakeScheduler();
    const fakeTexErr = createFakeThree();
    render(
      <SolarStage active={true} focus="saturn" reducedMotion={false} loadThree={async () => fakeTexErr.three} scheduler={scheduler2} />,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    act(() => {
      fakeTexErr.triggerTextureError();
    });
    const still2 = document.getElementById('solar-fallback-still') as HTMLImageElement;
    expect(still2).not.toHaveAttribute('hidden');
    expect(still2.getAttribute('src')).toBe('/assets/planets/fallback-saturn.webp');
    expect(scheduler2.pendingCount()).toBe(0);
  });

  it('falls back to the focused still on WebGL context loss', async () => {
    const scheduler = new FakeScheduler();
    const fake = createFakeThree();
    render(
      <SolarStage active={true} focus="venus" reducedMotion={false} loadThree={async () => fake.three} scheduler={scheduler} />,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(scheduler.pendingCount()).toBe(1);

    const canvas = document.getElementById('solar-webgl-canvas')!;
    act(() => {
      canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    });
    const still = document.getElementById('solar-fallback-still') as HTMLImageElement;
    expect(still).not.toHaveAttribute('hidden');
    expect(still.getAttribute('src')).toBe('/assets/planets/fallback-venus.webp');
    expect(scheduler.pendingCount()).toBe(0);
  });

  it('enforces stop-before-start, document.hidden pause/resume, and last-route-wins during Earth import', async () => {
    const simulateMock = vi.fn();
    let resolveEarthImport!: () => void;
    const earthLoader = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveEarthImport = () => {
            window.__vetaEngine = {
              getState: () => ({ mode: 'webgl' }),
              simulateWebGLFallback: simulateMock,
            };
            resolve();
          };
        }),
    );

    const Harness = () => {
      return (
        <MemoryRouter initialEntries={['/life']}>
          <DomainsProvider>
            <EngineProvider>
              <StationProvider>
                <AppRoutes />
              </StationProvider>
            </EngineProvider>
          </DomainsProvider>
        </MemoryRouter>
      );
    };

    render(<Harness />);
    const shell = document.getElementById('v4-viewport-shell')!;
    expect(shell).toHaveAttribute('data-backdrop-owner', 'solar');

    // Hidden document pauses active producer; visible resumes only current owner
    act(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(shell).toHaveAttribute('data-backdrop-owner', 'none');

    act(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(shell).toHaveAttribute('data-backdrop-owner', 'solar');

    // Also verify EarthStage defers import until first activation and reconciles last-route-wins
    let importState = 'idle';
    const { rerender: rerenderEarth } = render(
      <MemoryRouter initialEntries={['/life']}>
        <EngineProvider>
          <StationProvider>
            <EarthStage
              active={false}
              loadEarthEngine={earthLoader}
              onImportStateChange={(s) => {
                importState = s;
              }}
            />
          </StationProvider>
        </EngineProvider>
      </MemoryRouter>,
    );
    expect(earthLoader).not.toHaveBeenCalled();

    // Activate Earth (import starts)
    rerenderEarth(
      <MemoryRouter initialEntries={['/life']}>
        <EngineProvider>
          <StationProvider>
            <EarthStage
              active={true}
              loadEarthEngine={earthLoader}
              onImportStateChange={(s) => {
                importState = s;
              }}
            />
          </StationProvider>
        </EngineProvider>
      </MemoryRouter>,
    );
    expect(earthLoader).toHaveBeenCalledTimes(1);
    expect(importState).toBe('loading');

    // Quick reversal back to Solar while Earth import is still in flight
    rerenderEarth(
      <MemoryRouter initialEntries={['/life']}>
        <EngineProvider>
          <StationProvider>
            <EarthStage
              active={false}
              loadEarthEngine={earthLoader}
              onImportStateChange={(s) => {
                importState = s;
              }}
            />
          </StationProvider>
        </EngineProvider>
      </MemoryRouter>,
    );

    await act(async () => {
      resolveEarthImport();
      await Promise.resolve();
      await Promise.resolve();
    });

    // Earth was immediately paused on import completion (last-route-wins)
    expect(importState).toBe('ready');
    expect(simulateMock).toHaveBeenCalledWith(true);
    expect(document.documentElement.classList.contains('is-earth-paused-hidden')).toBe(true);
  });

  it('switches Solar focus on station click and hands off to Earth on Engine click', () => {
    render(
      <MemoryRouter initialEntries={['/life']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const shell = document.getElementById('v4-viewport-shell')!;
    const solar = document.getElementById('solar-stage')!;
    expect(shell).toHaveAttribute('data-backdrop-owner', 'solar');
    expect(solar).toHaveAttribute('data-focus', 'earth');
    expect(solar).toHaveAttribute('data-active', 'true');

    fireEvent.click(document.querySelector('[data-testid="dock-school"]')!);
    expect(shell).toHaveAttribute('data-backdrop-owner', 'solar');
    expect(solar).toHaveAttribute('data-focus', 'mars');

    fireEvent.click(document.querySelector('[data-testid="dock-engine"]')!);
    expect(shell).toHaveAttribute('data-backdrop-owner', 'earth');
    expect(solar).toHaveAttribute('data-active', 'false');
  });

  it('never draws Solar and Earth in the same scheduler frame and cancels deferred start on reversal', async () => {
    const scheduler = new FakeScheduler();
    const fake = createFakeThree();
    let currentFrame = 0;
    const drawsByFrame = new Map<number, Set<'solar' | 'earth'>>();
    const recordDraw = (producer: 'solar' | 'earth') => {
      if (!drawsByFrame.has(currentFrame)) drawsByFrame.set(currentFrame, new Set());
      drawsByFrame.get(currentFrame)!.add(producer);
    };

    const origRender = fake.three.WebGLRenderer.prototype.render;
    fake.three.WebGLRenderer.prototype.render = function (...args: unknown[]) {
      recordDraw('solar');
      return (origRender as (...a: unknown[]) => void).apply(this, args);
    };

    const simulateMock = vi.fn((pause: boolean) => {
      if (!pause) {
        recordDraw('earth');
      }
    });
    const earthLoader = vi.fn(async () => {
      window.__vetaEngine = {
        getState: () => ({ mode: 'webgl' }),
        simulateWebGLFallback: simulateMock,
      };
    });

    render(
      <MemoryRouter initialEntries={['/life']}>
        <DomainsProvider>
          <EngineProvider>
            <StationProvider>
              <ViewportShell
                scheduler={scheduler}
                loadThree={async () => fake.three}
                loadEarthEngine={earthLoader}
              />
            </StationProvider>
          </EngineProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    // Frame 1: Solar draws
    currentFrame = 1;
    act(() => {
      scheduler.step(16);
    });
    expect(drawsByFrame.get(1)).toEqual(new Set(['solar']));

    // Navigate to Engine in frame 1: Solar stops synchronously, Earth is deferred to frame 2
    fireEvent.click(document.querySelector('[data-testid="dock-engine"]')!);
    expect(earthLoader).not.toHaveBeenCalled();
    expect(drawsByFrame.get(1)).toEqual(new Set(['solar']));

    // Frame 2: deferred Earth start fires
    currentFrame = 2;
    await act(async () => {
      scheduler.step(16);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(earthLoader).toHaveBeenCalledTimes(1);
    expect(drawsByFrame.get(2)?.has('solar')).toBeFalsy();

    // Navigate back to Life -> Solar deferred to frame 3; then reverse to Engine before frame 3 fires
    fireEvent.click(document.querySelector('[data-testid="engine-back"]')!);
    expect(simulateMock).toHaveBeenCalledWith(true);
    const solarDrawsBeforeReversal = fake.renderCalls;

    // Reversal back to Engine before deferred Solar start fires: cancels Solar start
    fireEvent.click(document.querySelector('[data-testid="dock-engine"]')!);
    currentFrame = 3;
    await act(async () => {
      scheduler.step(16);
      await Promise.resolve();
    });

    expect(fake.renderCalls).toBe(solarDrawsBeforeReversal);
    expect(simulateMock).toHaveBeenLastCalledWith(false);
    for (const producers of drawsByFrame.values()) {
      expect(producers.size).toBeLessThanOrEqual(1);
    }
  });
});
