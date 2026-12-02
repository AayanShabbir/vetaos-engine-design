import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../App';

describe('MenuBar', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T15:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('displays station title, menu words, triggers, and frozen clock', () => {
    render(
      <MemoryRouter initialEntries={['/life']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.getElementById('veta-station-name')).toHaveTextContent('Life');
    expect(document.querySelector('[data-testid="menubar-word-today"]')).toBeInTheDocument();
    expect(document.querySelector('[data-testid="menubar-word-week"]')).toBeInTheDocument();
    expect(document.querySelector('[data-testid="menubar-word-goals"]')).toBeInTheDocument();
    expect(document.querySelector('[data-testid="menubar-athena"]')).toBeInTheDocument();
    expect(document.querySelector('[data-testid="menubar-search"]')).toBeInTheDocument();
    expect(document.getElementById('veta-date')?.textContent).toBeTruthy();
    expect(document.getElementById('veta-clock')?.textContent).toBeTruthy();
  });

  it('sets data-space="engine" on Engine routes', () => {
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.documentElement.dataset.space).toBe('engine');
  });
});
