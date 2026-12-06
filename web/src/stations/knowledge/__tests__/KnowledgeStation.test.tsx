import fs from 'node:fs';
import path from 'node:path';
import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';
import { KNOWLEDGE_DOCS } from '../../../data/knowledge';
import { DOC_COLOR_LITERALS } from '../../../tokens/docLiterals';

const FROZEN_NOW = new Date('2026-12-01T15:00:00.000Z');

describe('KnowledgeStation (R4.5 1:1 port)', () => {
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

    vi.spyOn(HTMLDivElement.prototype, 'clientWidth', 'get').mockReturnValue(320);
    vi.spyOn(HTMLDivElement.prototype, 'clientHeight', 'get').mockReturnValue(220);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('T1: renders default vault, 14 file rows, vetaos-design-system selected, and status text', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-knowledge');
    expect(panel).toBeInTheDocument();
    expect(panel).toHaveAttribute('aria-labelledby', 'domain-btn-knowledge');
    expect(panel?.querySelector('.knWindow, .kn-window')).toBeInTheDocument();

    const files = panel?.querySelectorAll('.kn-file') ?? [];
    expect(files).toHaveLength(14);

    const selected = panel?.querySelector('.kn-file[data-knowledge-doc="vetaos-design-system"]');
    expect(selected).toHaveClass('is-selected');
    expect(selected).toHaveAttribute('aria-pressed', 'true');

    expect(document.getElementById('knowledge-status-text')?.textContent).toBe(
      '14 notes · 21 links · synced snapshot 2026-11-27',
    );
  });

  it('T2: folder filtering activates specs, collapses non-specs, and auto-selects first matching spec', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-knowledge')!;
    const specsBtn = panel.querySelector<HTMLButtonElement>('[data-knowledge-type="specs"]')!;
    fireEvent.click(specsBtn);

    expect(specsBtn).toHaveAttribute('aria-pressed', 'true');
    expect(panel.querySelector('[data-kn-files="decisions"]')).toHaveAttribute('hidden');
    expect(panel.querySelector('[data-kn-files="specs"]')).not.toHaveAttribute('hidden');
    expect(panel.querySelector('#knowledge-article-body h1')?.textContent).toBe(
      'Kahn Topological DAG Ordering',
    );
  });

  it('T3: search filtering narrows tree and updates reader title', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-knowledge')!;
    const input = document.getElementById('knowledge-search-input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'machado' } });

    const visibleFiles = Array.from(panel.querySelectorAll('.kn-file'));
    expect(visibleFiles).toHaveLength(1);
    expect(visibleFiles[0]).toHaveAttribute('data-knowledge-doc', 'machado-shape-color');
    expect(panel.querySelector('#knowledge-article-body h1')?.textContent).toBe(
      'Machado-2009 Shape + Color Rule',
    );
  });

  it('T4: clicking file row and wiki link updates reader and resets filter/query', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-knowledge')!;
    const input = document.getElementById('knowledge-search-input') as HTMLInputElement;
    fireEvent.click(panel.querySelector('[data-knowledge-type="research"]')!);
    fireEvent.change(input, { target: { value: 'liquid' } });

    const fileRow = panel.querySelector('.kn-file[data-knowledge-doc="liquid-glass-formula"]')!;
    fireEvent.click(fileRow);

    expect(document.getElementById('knowledge-breadcrumb')?.textContent).toBe(
      'Local Vault / Savant Knowledge Sector / Research / Liquid Glass',
    );
    expect(panel.querySelector('#knowledge-article-body h1')?.textContent).toBe(
      'Apple Liquid Glass and Engine HUD Rim',
    );

    const wikiBtn = panel.querySelector<HTMLButtonElement>('.kn-wiki[data-target="vetaos-design-system"]')!;
    fireEvent.click(wikiBtn);

    expect(panel.querySelector('[data-knowledge-type="all"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(input.value).toBe('');
    expect(panel.querySelector('#knowledge-article-body h1')?.textContent).toBe(
      'VetaOS Design System Manual',
    );
  });

  it('T5: segmented rail tabs, motion indicator, URL sync, and menubar sync', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(72);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(32);
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.getAttribute('data-knowledge-pane') === 'outline' ? 80 : 4;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(4);

    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-knowledge')!;
    const pills = panel.querySelector('.kn-pills')!;
    const indicator = pills.firstElementChild as HTMLElement;
    expect(indicator).toHaveClass('motion-indicator');
    expect(indicator).toHaveAttribute('aria-hidden', 'true');
    expect(panel.querySelector('[data-testid="knowledge-tab-graph"]')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    const replaceSpy = vi.spyOn(window.history, 'replaceState');
    const outlineBtn = panel.querySelector<HTMLButtonElement>('[data-testid="knowledge-tab-outline"]')!;
    fireEvent.click(outlineBtn);

    expect(outlineBtn).toHaveAttribute('aria-selected', 'true');
    expect(indicator.style.transform).toBe('translate(80px, 4px)');
    expect(document.querySelector('[data-testid="menubar-word-outline"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(replaceSpy).toHaveBeenCalled();
    const lastUrl = String(replaceSpy.mock.calls.at(-1)?.[2] ?? '');
    expect(lastUrl).toContain('knowledge=outline');
    expect(panel.querySelector('[data-kn-pane="outline"]')).not.toHaveAttribute('hidden');
    expect(panel.querySelector('[data-kn-pane="graph"]')).toHaveAttribute('hidden');
  });

  it('T6: Graph SVG renders 7 nodes and 8 edges for vetaos-design-system and supports node click', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const canvas = document.getElementById('knowledge-graph-canvas')!;
    const svg = canvas.querySelector('svg')!;
    expect(svg.querySelectorAll('.kg-node')).toHaveLength(7);
    expect(svg.querySelectorAll('.kg-edge')).toHaveLength(8);

    const targetNode = svg.querySelector('.kg-node[data-knowledge-node="liquid-glass-formula"]')!;
    fireEvent.click(targetNode);
    expect(document.querySelector('#knowledge-article-body h1')?.textContent).toBe(
      'Apple Liquid Glass and Engine HUD Rim',
    );
  });

  it('T7: Backlinks renders 6 rows for vetaos-design-system and clicking switches active doc', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const backlinks = document.getElementById('knowledge-backlinks')!;
    const rows = backlinks.querySelectorAll('.kn-back');
    expect(rows).toHaveLength(6);

    fireEvent.click(rows[0]!);
    expect(document.querySelector('#knowledge-article-body h1')?.textContent).not.toBe(
      'VetaOS Design System Manual',
    );
  });

  it('T8: Outline pane renders 5 rows with 0px, 12px, 24px left padding for vetaos-design-system', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge&knowledge=outline']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const outline = document.getElementById('knowledge-outline')!;
    const rows = Array.from(outline.querySelectorAll<HTMLElement>('.kn-outline-row'));
    expect(rows).toHaveLength(5);
    expect(rows.map((r) => r.style.paddingLeft)).toEqual(['0px', '12px', '24px', '24px', '24px']);
  });

  it('T9: Properties pane renders 5 rows and Abilities button opens savant-abilities-completion', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-knowledge')!;
    fireEvent.click(panel.querySelector('[data-testid="knowledge-tab-properties"]')!);

    const props = document.getElementById('knowledge-properties')!;
    expect(props.querySelectorAll('.kn-prop')).toHaveLength(5);
    const keys = Array.from(props.querySelectorAll('.kn-prop-key')).map((n) => n.textContent);
    expect(keys).toEqual(['type', 'tags', 'created', 'updated', 'source']);

    const abilitiesBtn = panel.querySelector<HTMLButtonElement>('.kn-abilities')!;
    fireEvent.click(abilitiesBtn);
    expect(document.getElementById('olympus-stage-title')?.textContent).toBe(
      'Savant Abilities :8092 · Lazy Repo Bindings',
    );
    expect(panel.querySelector('#knowledge-article-body h1')?.textContent).toBe(
      'Savant Abilities On-Demand Linking',
    );
  });

  it('T10: station testids include Knowledge panes and moved menu words', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-knowledge')!;
    const testIds = Array.from(panel.querySelectorAll('[data-testid]')).map((el) =>
      el.getAttribute('data-testid'),
    );
    expect(testIds).toEqual([
      'knowledge-tab-graph',
      'menubar-word-graph',
      'knowledge-tab-outline',
      'menubar-word-outline',
      'knowledge-tab-properties',
      'menubar-word-properties',
    ]);

    const ids = Array.from(panel.querySelectorAll('[id]')).map((el) => el.id).sort();
    expect(ids).toEqual([
      'knowledge-anchor-layer',
      'knowledge-article-body',
      'knowledge-backlinks',
      'knowledge-breadcrumb',
      'knowledge-graph-canvas',
      'knowledge-inspector',
      'knowledge-list',
      'knowledge-olympus-window',
      'knowledge-outline',
      'knowledge-properties',
      'knowledge-reader',
      'knowledge-saturn-caption',
      'knowledge-savant-strip',
      'knowledge-savant-toggle',
      'knowledge-search-input',
      'knowledge-sidebar',
      'knowledge-status-text',
      'knowledge-strip',
      'knowledge-tether-svg',
      'olympus-stage-title',
    ]);
  });

  it('T11: exportSnapshot omits Knowledge UI state', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const snap = (
      window.__vetaDomains as { exportSnapshot: () => Record<string, unknown> }
    ).exportSnapshot();
    expect(snap).not.toHaveProperty('knowledgeDocId');
    expect(snap).not.toHaveProperty('knowledgeType');
    expect(snap).not.toHaveProperty('knowledgeTag');
    expect(snap).not.toHaveProperty('knowledgeQuery');
  });

  it('T12: clean unmount on station switch', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(document.querySelector('.kn-window')).toBeInTheDocument();
    const dockLife = document.querySelector<HTMLButtonElement>('[data-testid="dock-life"]')!;
    fireEvent.click(dockLife);
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(document.querySelector('.kn-window')).toBeNull();
    expect(disconnectedCount).toBeGreaterThanOrEqual(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('T13: Knowledge files contain zero forbidden CSS/DOM patterns', () => {
    const dir = path.resolve(process.cwd(), 'src/stations/knowledge');
    const css = fs.readFileSync(path.join(dir, 'KnowledgeStation.module.css'), 'utf8');
    expect(css).not.toMatch(new RegExp(`!${'important'}`));
    expect(css).not.toMatch(/#[A-Za-z_-]/);
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/rgba?\(/);
    expect(css).not.toMatch(/https?:\/\//);

    const forbidden = [
      new RegExp(`dangerouslySet${'InnerHTML'}`),
      new RegExp(`inner${'HTML'}`),
      new RegExp(`insertAdjacent${'HTML'}`),
      new RegExp(`eval${'\\('}`),
    ];
    const tsxFiles = [
      path.join(dir, 'KnowledgeStation.tsx'),
      path.join(dir, 'parts/KnowledgeSidebar.tsx'),
      path.join(dir, 'parts/KnowledgeReader.tsx'),
      path.join(dir, 'parts/KnowledgeGraph.tsx'),
      path.join(dir, 'parts/KnowledgeOlympusRail.tsx'),
    ];
    for (const file of tsxFiles) {
      const src = fs.readFileSync(file, 'utf8');
      for (const rx of forbidden) {
        expect(src).not.toMatch(rx);
      }
    }
  });

  it('T14: KNOWLEDGE_DOCS interpolates DOC_COLOR_LITERALS into legacy prose strings', () => {
    const machado = KNOWLEDGE_DOCS.find((doc) => doc.id === 'machado-shape-color');
    const contrast = KNOWLEDGE_DOCS.find((doc) => doc.id === 'apple-hig-contrast');
    expect(machado?.sections[0]?.bullets).toEqual([
      `● Working (${DOC_COLOR_LITERALS.working}) = active / running.`,
      `○ Idle (${DOC_COLOR_LITERALS.idle}) = standby / queued.`,
      `▲ Attention (${DOC_COLOR_LITERALS.attention}) = blocked / stale / warning.`,
      `⊘ Offline (${DOC_COLOR_LITERALS.offline}) = unavailable / halted.`,
    ]);
    expect(contrast?.sections[0]?.paragraphs[0]).toContain(
      `sunlit Earth ${DOC_COLOR_LITERALS.sunlitEarth}, hv-surface ${DOC_COLOR_LITERALS.hvSurface}, and light midtone ${DOC_COLOR_LITERALS.lightMidtone}`,
    );
    expect(contrast?.sections[0]?.bullets?.[2]).toContain(
      `Non-text borders and ${DOC_COLOR_LITERALS.focusRing} focus rings`,
    );
  });

  it('T15 (D2): #knowledge-list tree supports ArrowDown, ArrowUp, End, and Home across visible notes', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const panel = document.getElementById('panel-knowledge')!;
    const list = document.getElementById('knowledge-list')!;
    const visibleFiles = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[data-knowledge-doc]'),
    ).filter((el) => !el.closest('[hidden]'));
    expect(visibleFiles.length).toBeGreaterThan(3);

    visibleFiles[0]!.focus();
    expect(document.activeElement).toBe(visibleFiles[0]);

    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(visibleFiles[1]);
    expect(visibleFiles[1]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.keyDown(list, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(visibleFiles[0]);
    expect(visibleFiles[0]).toHaveAttribute('aria-pressed', 'true');

    fireEvent.keyDown(list, { key: 'End' });
    const last = visibleFiles[visibleFiles.length - 1]!;
    expect(document.activeElement).toBe(last);
    expect(last).toHaveAttribute('aria-pressed', 'true');

    fireEvent.keyDown(list, { key: 'Home' });
    expect(document.activeElement).toBe(visibleFiles[0]);
    expect(visibleFiles[0]).toHaveAttribute('aria-pressed', 'true');

    // Collapsed folders are skipped when filtering to specs
    fireEvent.click(panel.querySelector('[data-knowledge-type="specs"]')!);
    const specFiles = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[data-knowledge-doc]'),
    ).filter((el) => !el.closest('[hidden]'));
    expect(specFiles.length).toBeGreaterThanOrEqual(2);
    specFiles[0]!.focus();
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(specFiles[1]);
  });

  it('T16 (D3b): .kn-graph-label elements carry full doc title in title and aria-label', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=knowledge']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const fileRow = document.querySelector('.kn-file[data-knowledge-doc="liquid-glass-formula"]')!;
    fireEvent.click(fileRow);

    const labels = Array.from(
      document.querySelectorAll<HTMLElement>('#knowledge-graph-canvas .kn-graph-label:not([hidden])'),
    );
    expect(labels.length).toBeGreaterThan(0);
    const activeLabel = labels.find(
      (el) => el.textContent === 'Apple Liquid Glass and Engine HUD Rim',
    );
    expect(activeLabel).toBeDefined();
    expect(activeLabel).toHaveAttribute('title', 'Apple Liquid Glass and Engine HUD Rim');
    expect(activeLabel).toHaveAttribute('aria-label', 'Apple Liquid Glass and Engine HUD Rim');
  });
});
