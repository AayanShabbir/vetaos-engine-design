import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { AppRoutes } from '../../../App';

function NavHelper({ to }: { to: string }) {
  const navigate = useNavigate();
  return (
    <button type="button" data-testid="nav-helper" onClick={() => navigate(to)}>
      Go
    </button>
  );
}

describe('EnginePipelines (T1–T8)', () => {
  const origInnerWidth = window.innerWidth;

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: origInnerWidth,
    });
  });

  it('T1: renders #panel-pipelines, #v4-pipelines-stage, 7 DAG nodes, 10 edges, and 4 column headers', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1920 });
    render(
      <MemoryRouter initialEntries={['/engine/pipelines']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(document.getElementById('panel-pipelines')).toBeInTheDocument();
    expect(document.getElementById('v4-pipelines-stage')).toBeInTheDocument();
    expect(document.querySelectorAll('#pipeline-svg .pipeline-node')).toHaveLength(7);
    expect(document.querySelectorAll('#pipeline-svg .pipeline-edge-group')).toHaveLength(10);

    const headers = Array.from(document.querySelectorAll('#pipeline-svg .pipeline-depth-title')).map(
      (el) => el.textContent,
    );
    expect(headers).toEqual(['Intake', 'Build', 'Verify', 'Release']);
  });

  it('T1b: renders identically on ?tab=pipelines', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1920 });
    render(
      <MemoryRouter initialEntries={['/?tab=pipelines']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.getElementById('panel-pipelines')).toBeInTheDocument();
    expect(document.querySelectorAll('#pipeline-svg .pipeline-node')).toHaveLength(7);
  });

  it('T2: clicking node demo-t02 updates inspector title, deps, and dependents', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1920 });
    render(
      <MemoryRouter initialEntries={['/engine/pipelines']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const node = document.querySelector('.pipeline-node[data-task-node="demo-t02"]');
    expect(node).not.toBeNull();
    fireEvent.click(node!);

    expect(document.getElementById('pipeline-task-title')).toHaveTextContent(
      'parallel: Tokens + Shell UI',
    );
    expect(document.getElementById('pipeline-task-deps')).toHaveTextContent('phase: Intake & Lock');
    expect(document.getElementById('pipeline-task-dependents')).toHaveTextContent(
      'phase: Red-Green SHA Gate',
    );
  });

  it('T3: switching to Live mode shows Offline Preview overlay and switching back restores DAG', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1920 });
    render(
      <MemoryRouter initialEntries={['/engine/pipelines']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTestId('pipeline-mode-live'));
    const overlay = document.getElementById('pipeline-canvas-overlay');
    expect(overlay).not.toHaveAttribute('hidden');
    expect(document.getElementById('pipeline-overlay-title')).toHaveTextContent(
      'Offline / Snapshot state preview',
    );
    expect(document.querySelectorAll('#pipeline-svg .pipeline-node')).toHaveLength(0);

    fireEvent.click(document.getElementById('btn-overlay-demo')!);
    expect(overlay).toHaveAttribute('hidden');
    expect(document.querySelectorAll('#pipeline-svg .pipeline-node')).toHaveLength(7);
  });

  it('T4: Approve / Unblock marks demo-t03 done / VERIFIED and appends [sim:approve] to log', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1920 });
    render(
      <MemoryRouter initialEntries={['/engine/pipelines']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    fireEvent.click(document.getElementById('btn-pipeline-approve')!);
    expect(document.getElementById('pipeline-task-status')).toHaveTextContent('Done');
    expect(document.getElementById('pipeline-task-gate')).toHaveTextContent('VERIFIED');
    expect(document.getElementById('pipeline-run-log')).toHaveTextContent('[sim:approve]');
  });

  it('T5: Reassign cycles demo-t03 harness through HARNESS_SPECS and updates harness note', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1920 });
    render(
      <MemoryRouter initialEntries={['/engine/pipelines']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    expect(document.getElementById('pipeline-task-harness-note')).toHaveTextContent('Claude');
    fireEvent.click(document.getElementById('btn-pipeline-reassign')!);
    expect(document.getElementById('pipeline-task-harness-note')).toHaveTextContent('Codex');
    expect(document.getElementById('pipeline-run-log')).toHaveTextContent('[sim:reassign]');
  });

  it('T6: Center graph button and keyboard +, -, 0, Arrow keys update viewport transform & zoom readout', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1920 });
    render(
      <MemoryRouter initialEntries={['/engine/pipelines']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const canvas = document.getElementById('pipeline-flow-canvas')!;
    const readout = document.getElementById('pipeline-zoom-readout')!;
    const initialZoom = readout.textContent;

    fireEvent.keyDown(canvas, { key: '+' });
    expect(readout.textContent).not.toBe(initialZoom);

    fireEvent.keyDown(canvas, { key: '-' });
    fireEvent.keyDown(canvas, { key: 'ArrowRight' });
    fireEvent.keyDown(canvas, { key: '0' });
    expect(readout.textContent).toBe(initialZoom);

    fireEvent.click(document.getElementById('btn-pipeline-fit')!);
    expect(readout.textContent).toBe(initialZoom);
  });

  it('T7: inspector auto-collapses when innerWidth < 1600 and toggles via button', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1440 });
    render(
      <MemoryRouter initialEntries={['/engine/pipelines']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const inspector = document.getElementById('pipeline-task-inspector')!;
    const toggle = document.getElementById('btn-toggle-pipeline-inspector')!;
    expect(inspector).toHaveAttribute('data-collapsed', 'true');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    expect(inspector).toHaveAttribute('data-collapsed', 'false');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('T8: cleanly unmounts #v4-pipelines-stage when switching to /life', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1920 });
    render(
      <MemoryRouter initialEntries={['/engine/pipelines']}>
        <AppRoutes />
        <NavHelper to="/life" />
      </MemoryRouter>,
    );

    expect(document.getElementById('v4-pipelines-stage')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nav-helper'));
    expect(document.getElementById('v4-pipelines-stage')).not.toBeInTheDocument();
    expect(document.getElementById('panel-life')).toBeInTheDocument();
  });
});
