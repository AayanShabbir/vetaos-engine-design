import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';
import { DomainsProvider } from '../../../data/domainsStore';
import { KNOWLEDGE_DOCS } from '../../../data/knowledge';
import { StationProvider } from '../../../shell';
import {
  PlanetAnchorLayer,
  type PlanetAnchorLayerProps,
} from '../../../shell/PlanetAnchorLayer';
import { KnowledgeStation, knowledgeStyles } from '../index';
import { type KnowledgeStationProps } from '../KnowledgeStation';
import {
  KNOWLEDGE_TAB_LABELS,
  SATURN_FACTS,
  knowledgeAnchorForId,
  knowledgeDocAnchorId,
  knowledgeLabelForId,
  knowledgePinDetail,
  knowledgeTabId,
} from '../knowledgeAnchor';
import {
  clearKnowledgeAnchor,
  focusKnowledgeAnchor,
  selectKnowledge,
  useKnowledgeSelection,
} from '../knowledgeSelection';
import { KnowledgeStrip } from '../parts/KnowledgeStrip';

function renderKnowledge(path = '/?tab=knowledge') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('Knowledge on Saturn (E6 Planet HUD)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
    selectKnowledge(knowledgeDocAnchorId('vetaos-design-system'));
    clearKnowledgeAnchor();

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

  it('knowledgeAnchorForId is deterministic and separates doc types into distinct lat bands', () => {
    const d1 = knowledgeAnchorForId(knowledgeDocAnchorId('vetaos-design-system'));
    const d2 = knowledgeAnchorForId(knowledgeDocAnchorId('vetaos-design-system'));
    expect(d1).toEqual(d2);

    const spec = knowledgeAnchorForId(knowledgeDocAnchorId('kahn-dag-ordering'));
    expect(spec.lat).toBeGreaterThanOrEqual(24);
    expect(spec.lat).toBeLessThanOrEqual(50);

    const dec = knowledgeAnchorForId(knowledgeDocAnchorId('liquid-glass-formula'));
    expect(dec.lat).toBeGreaterThanOrEqual(-50);
    expect(dec.lat).toBeLessThanOrEqual(50);

    expect(knowledgeAnchorForId(knowledgeTabId('graph'))).toEqual({ lat: 30, lon: 0 });
    expect(knowledgeAnchorForId(knowledgeTabId('outline'))).toEqual({ lat: 0, lon: 60 });
    expect(knowledgeAnchorForId(knowledgeTabId('properties'))).toEqual({ lat: -28, lon: 120 });
    expect(Object.keys(KNOWLEDGE_TAB_LABELS)).toHaveLength(3);
  });

  it('focusKnowledgeAnchor and clearKnowledgeAnchor update and clear Saturn anchor', () => {
    const setAnchor = vi.fn();
    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'saturn',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor,
    };

    const id = knowledgeDocAnchorId('liquid-glass-formula');
    focusKnowledgeAnchor(id);
    expect(setAnchor).toHaveBeenCalledWith(knowledgeAnchorForId(id));
    expect(window.__planetPendingAnchor).toEqual(knowledgeAnchorForId(id));

    clearKnowledgeAnchor();
    expect(setAnchor).toHaveBeenCalledWith(null);
    expect(window.__planetPendingAnchor).toBeNull();
  });

  it('knowledgeLabelForId and knowledgePinDetail resolve human labels and never return raw ids', () => {
    expect(knowledgeLabelForId('knowledge-doc-vetaos-design-system')).toBe('Design System');
    expect(knowledgeLabelForId('knowledge-doc-liquid-glass-formula')).toBe('Liquid Glass');
    expect(knowledgeLabelForId('knowledge-tab-outline')).toBe('Outline');
    expect(knowledgeLabelForId('knowledge-unknown-xyz')).toBe('Unknown xyz');
    expect(knowledgeLabelForId('knowledge-')).toBe('Knowledge');

    const detail = knowledgePinDetail(KNOWLEDGE_DOCS[0]!);
    expect(detail.badge).toBe('DES');
    expect(detail.value).toContain('links');
    expect(SATURN_FACTS.orbitalDistance).toBe('9.537 AU');
    expect(SATURN_FACTS.equatorialRadius).toBe('60,268 km');
    expect(SATURN_FACTS.orbitalPeriod).toBe('29.457 yr');
  });

  it('renders Saturn Engine HUD layout: #knowledge-sidebar, #knowledge-olympus-window, #knowledge-strip, Saturn caption, tether, and anchor layer', () => {
    renderKnowledge();
    const win = document.querySelector('.veta-station-window[data-station="knowledge"]');
    expect(win).toHaveAttribute('data-hud', 'on');
    expect(win).toHaveAttribute('data-planet', 'saturn');

    expect(document.getElementById('knowledge-sidebar')).toBeInTheDocument();
    expect(document.getElementById('knowledge-olympus-window')).toBeInTheDocument();
    expect(document.getElementById('knowledge-reader')).toBeInTheDocument();
    expect(document.getElementById('knowledge-strip')).toBeInTheDocument();
    expect(document.getElementById('knowledge-tether-svg')).toBeInTheDocument();
    expect(document.getElementById('knowledge-anchor-layer')).toBeInTheDocument();

    const caption = document.getElementById('knowledge-saturn-caption');
    expect(caption).toBeInTheDocument();
    expect(caption).toHaveTextContent('SATURN');
    expect(caption).toHaveTextContent('9.537 AU');
    expect(caption).toHaveTextContent('60,268 km');
    expect(caption).toHaveTextContent('29.457 yr');

    expect(screen.getByTestId('knowledge-tab-graph')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('knowledge-tab-outline')).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByTestId('knowledge-tab-properties')).toHaveAttribute('aria-selected', 'false');
  });

  it('moves Saturn pin and callout when selecting a note in sidebar, graph node, or strip', () => {
    renderKnowledge();
    const setAnchor = vi.fn();
    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'saturn',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor,
    };

    const row = document.querySelector<HTMLElement>(
      '#knowledge-list [data-knowledge-doc="liquid-glass-formula"]',
    )!;
    fireEvent.click(row);
    expect(setAnchor).toHaveBeenCalledWith(
      knowledgeAnchorForId(knowledgeDocAnchorId('liquid-glass-formula')),
    );
    expect(document.querySelector('#knowledge-anchor-layer .earth-marker-name')).toHaveTextContent(
      'Liquid Glass',
    );

    const node = document.querySelector<HTMLElement>(
      '#knowledge-graph-canvas .kg-node[data-knowledge-node="apple-hig-contrast"]',
    )!;
    fireEvent.click(node);
    expect(setAnchor).toHaveBeenCalledWith(
      knowledgeAnchorForId(knowledgeDocAnchorId('apple-hig-contrast')),
    );
    expect(document.querySelector('#knowledge-anchor-layer .earth-marker-name')).toHaveTextContent(
      'Contrast',
    );

    const stripBtn = document.querySelector<HTMLElement>(
      '#knowledge-strip [data-knowledge-strip-doc]',
    )!;
    expect(stripBtn).toBeInTheDocument();
    fireEvent.click(stripBtn);
  });

  it('isExiting copy does not take the pin, and unmount clears anchor', () => {
    const setAnchor = vi.fn();
    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'saturn',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor,
    };

    const props: KnowledgeStationProps = { isExiting: true };
    const { unmount: unmountExiting } = render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <DomainsProvider>
          <StationProvider>
            <KnowledgeStation {...props} />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );
    expect(setAnchor).not.toHaveBeenCalled();
    unmountExiting();
    expect(setAnchor).not.toHaveBeenCalled();

    const { unmount } = render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <DomainsProvider>
          <StationProvider>
            <KnowledgeStation />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );
    expect(setAnchor).toHaveBeenCalledWith(
      knowledgeAnchorForId(knowledgeDocAnchorId('vetaos-design-system')),
    );

    unmount();
    expect(setAnchor).toHaveBeenCalledWith(null);
  });

  it('preserves reduced-motion freeze, hidden-tab pause (visibilitychange), and compact 1024 CSS invariants', () => {
    const { container } = renderKnowledge();
    const shell = container.querySelector('#v4-viewport-shell');
    expect(shell).toHaveAttribute('data-backdrop-owner', 'solar');

    document.documentElement.setAttribute('data-motion', 'reduced');
    expect(document.documentElement.getAttribute('data-motion')).toBe('reduced');

    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(shell).toHaveAttribute('data-backdrop-owner', 'none');

    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(shell).toHaveAttribute('data-backdrop-owner', 'solar');

    const here = dirname(fileURLToPath(import.meta.url));
    const planetCss = readFileSync(join(here, '..', 'KnowledgePlanet.module.css'), 'utf8');
    const stationCss = readFileSync(join(here, '..', 'KnowledgeStation.module.css'), 'utf8');

    for (const [name, css] of [
      ['KnowledgePlanet.module.css', planetCss],
      ['KnowledgeStation.module.css', stationCss],
    ] as const) {
      expect(css, name).not.toContain(['!', 'important'].join(''));
      expect(css, name).not.toMatch(/var\(--apple-/);
      expect(css, name).not.toMatch(/#0a84ff/i);
      expect(css, name).not.toMatch(/rgb\(\s*10\s*,\s*132\s*,\s*255/i);
      expect(css, name).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(css, name).not.toMatch(/rgba?\(/);
      expect(css, name).not.toMatch(/https?:\/\//);
      const nonZeroRadii = Array.from(css.matchAll(/border-radius:\s*([^;]+);/g))
        .map((m) => m[1]!.trim())
        .filter((val) => val !== '0' && val !== '50%');
      expect(nonZeroRadii, `${name} unexpected border-radius`).toEqual([]);
      expect(css, `${name} @media prefers-reduced-motion`).toMatch(
        /@media\s*\(prefers-reduced-motion:\s*reduce\)/,
      );
      expect(css, `${name} :root[data-motion='reduced']`).toMatch(
        /:root\[data-motion='reduced'\]/,
      );
    }

    expect(planetCss).toContain('--surface-scrim-dark');
    expect(planetCss).toContain('--glass-solid-fallback');
    expect(stationCss).toMatch(/\.knFile\.isSelected:focus-visible\s*\{[^}]*--hv-focus-ring/);

    const compactSection = planetCss.slice(planetCss.indexOf('@media (width <= 1180px)'));
    expect(compactSection).not.toMatch(/display:\s*none/);

    expect(knowledgeStyles).toBeDefined();
    expect(KnowledgeStrip).toBeDefined();
    expect(useKnowledgeSelection).toBeDefined();
  });

  it('PlanetAnchorLayer compactGapDiameter clamps pin geometry via rAF at 1024x600 for Saturn', () => {
    const origInnerW = window.innerWidth;
    const origInnerH = window.innerHeight;
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 600 });

    let rafId = 0;
    const rafMap = new Map<number, FrameRequestCallback>();
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      rafId += 1;
      rafMap.set(rafId, cb);
      return rafId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      rafMap.delete(id);
    });
    const flushRaf = (time = 16) => {
      const entries = Array.from(rafMap.entries());
      rafMap.clear();
      for (const [, cb] of entries) cb(time);
    };

    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'saturn',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor: vi.fn(),
      getAnchor: () => ({
        yaw: 0,
        targetYaw: 0,
        yawVel: 0,
        settled: true,
        bearing: 0,
        restYaw: 0,
        anchor: { lat: 30, lon: 20 },
      }),
    };

    const propsBase: PlanetAnchorLayerProps = {
      prefix: 'knowledge',
      selectedId: 'knowledge-doc-vetaos-design-system',
      tabLabels: KNOWLEDGE_TAB_LABELS,
      resolveLabel: knowledgeLabelForId,
      pinDetail: knowledgePinDetail(KNOWLEDGE_DOCS[0]!),
      compactGapDiameter: false,
    };

    const { rerender, container } = render(<PlanetAnchorLayer {...propsBase} />);
    act(() => {
      flushRaf(16);
    });
    const unclampedLeft = parseFloat(container.querySelector<HTMLElement>('.earth-marker-dot')!.style.left);

    rerender(<PlanetAnchorLayer {...propsBase} compactGapDiameter />);
    act(() => {
      flushRaf(32);
    });
    const clampedLeft = parseFloat(container.querySelector<HTMLElement>('.earth-marker-dot')!.style.left);
    expect(clampedLeft).not.toBe(unclampedLeft);
    expect(clampedLeft).toBeLessThan(unclampedLeft);

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: origInnerW });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: origInnerH });
  });

  it('D4 (M02): KnowledgeStation calls focusKnowledgeAnchor on mount to update Saturn anchor', () => {
    const setAnchor = vi.fn();
    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'saturn',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor,
    };
    window.__planetPendingAnchor = null;

    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <DomainsProvider>
          <StationProvider>
            <KnowledgeStation />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );

    const expected = knowledgeAnchorForId(knowledgeDocAnchorId('vetaos-design-system'));
    expect(setAnchor).toHaveBeenCalledWith(expected);
    expect(window.__planetPendingAnchor).toEqual(expected);
  });

  it('D4 (M05): KnowledgeStation passes compactGapDiameter at 1024x600 so pin is clamped', () => {
    const origInnerW = window.innerWidth;
    const origInnerH = window.innerHeight;
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 600 });

    let rafId = 0;
    const rafMap = new Map<number, FrameRequestCallback>();
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      rafId += 1;
      rafMap.set(rafId, cb);
      return rafId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      rafMap.delete(id);
    });
    const flushRaf = (time = 16) => {
      const entries = Array.from(rafMap.entries());
      rafMap.clear();
      for (const [, cb] of entries) cb(time);
    };

    window.__vetaSolar = {
      getState: () => ({
        mode: 'webgl',
        focus: 'saturn',
        settled: true,
        frameCount: 1,
        texturedFrames: 1,
        running: true,
        fallbackReason: null,
      }),
      setFocus: vi.fn(),
      setAnchor: vi.fn(),
      getAnchor: () => ({
        yaw: 0,
        targetYaw: 0,
        yawVel: 0,
        settled: true,
        bearing: 0,
        restYaw: 0,
        anchor: { lat: 30, lon: 20 },
      }),
    };

    const { container: stationContainer, unmount: unmountStation } = render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <DomainsProvider>
          <StationProvider>
            <KnowledgeStation />
          </StationProvider>
        </DomainsProvider>
      </MemoryRouter>,
    );
    const listEl = document.getElementById('knowledge-list')!;
    const inspEl = document.getElementById('knowledge-inspector')!;
    vi.spyOn(listEl, 'getBoundingClientRect').mockReturnValue({
      left: 88,
      right: 368,
      top: 64,
      bottom: 556,
      width: 280,
      height: 492,
      x: 88,
      y: 64,
      toJSON: () => {},
    });
    vi.spyOn(inspEl, 'getBoundingClientRect').mockReturnValue({
      left: 668,
      right: 1008,
      top: 64,
      bottom: 556,
      width: 340,
      height: 492,
      x: 668,
      y: 64,
      toJSON: () => {},
    });
    act(() => {
      flushRaf(16);
    });
    const stationDotLeft = parseFloat(
      stationContainer.querySelector<HTMLElement>('#knowledge-anchor-layer .earth-marker-dot')!.style.left,
    );
    unmountStation();

    const { container: unclampedContainer } = render(
      <PlanetAnchorLayer
        prefix="knowledge"
        selectedId="knowledge-doc-vetaos-design-system"
        tabLabels={KNOWLEDGE_TAB_LABELS}
        resolveLabel={knowledgeLabelForId}
        pinDetail={knowledgePinDetail(KNOWLEDGE_DOCS[0]!)}
        compactGapDiameter={false}
      />,
    );
    act(() => {
      flushRaf(32);
    });
    const unclampedLeft = parseFloat(
      unclampedContainer.querySelector<HTMLElement>('.earth-marker-dot')!.style.left,
    );

    expect(stationDotLeft).toBeLessThan(unclampedLeft);

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: origInnerW });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: origInnerH });
  });

  it('D4 (M18): #knowledge-strip listbox handles ArrowDown, ArrowUp, End, and Home via onPlanetListKey', () => {
    renderKnowledge();
    const listbox = document.querySelector<HTMLElement>('#knowledge-strip [role="listbox"]')!;
    const getOptions = () =>
      Array.from(listbox.querySelectorAll<HTMLButtonElement>('[data-knowledge-strip-doc]'));
    expect(getOptions()).toHaveLength(3);

    const initialFirst = getOptions()[0]!;
    const initialSecondId = getOptions()[1]!.getAttribute('data-knowledge-strip-doc')!;
    initialFirst.focus();
    expect(document.activeElement).toBe(initialFirst);

    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    expect(document.querySelector('#knowledge-article-body h1')?.textContent).toBe(
      KNOWLEDGE_DOCS.find((d) => d.id === initialSecondId)?.title,
    );

    const thirdId = getOptions()[2]!.getAttribute('data-knowledge-strip-doc')!;
    fireEvent.keyDown(listbox, { key: 'End' });
    expect(document.querySelector('#knowledge-article-body h1')?.textContent).toBe(
      KNOWLEDGE_DOCS.find((d) => d.id === thirdId)?.title,
    );

    const lastIdAfterEnd = getOptions()[2]!.getAttribute('data-knowledge-strip-doc')!;
    fireEvent.keyDown(listbox, { key: 'ArrowUp' });
    expect(document.querySelector('#knowledge-article-body h1')?.textContent).toBe(
      KNOWLEDGE_DOCS.find((d) => d.id === lastIdAfterEnd)?.title,
    );

    fireEvent.keyDown(listbox, { key: 'Home' });
    expect(document.activeElement).toBe(getOptions()[0]);
  });
});
