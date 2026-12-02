import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './App';

describe('AppRoutes (R3 shell + /gallery contract)', () => {
  it('renders / as Life station in Apple space', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.getElementById('panel-life')).toBeInTheDocument();
    expect(document.documentElement.dataset.domain).toBe('life');
    expect(document.documentElement.dataset.space).toBe('apple');
  });

  it('renders /engine as Engine Map (orbital)', () => {
    render(
      <MemoryRouter initialEntries={['/engine']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.getElementById('panel-orbital')).toBeInTheDocument();
    expect(document.documentElement.dataset.domain).toBe('engine');
    expect(document.documentElement.dataset.space).toBe('engine');
  });

  it.each([
    ['/life', 'panel-life', 'Life', 'apple'],
    ['/school', 'panel-school', 'School', 'apple'],
    ['/fitness', 'panel-fitness', 'Fitness', 'apple'],
    ['/money', 'panel-money', 'Money', 'apple'],
    ['/knowledge', 'panel-knowledge', 'Knowledge', 'apple'],
    ['/settings', 'panel-settings', 'Settings', 'apple'],
    ['/engine/map', 'panel-orbital', 'Engine', 'engine'],
    ['/engine/pipelines', 'panel-pipelines', 'Engine', 'engine'],
    ['/engine/fleet', 'panel-fleet', 'Engine', 'engine'],
    ['/engine/overview', 'panel-overview', 'Engine', 'engine'],
    ['/engine/system', 'panel-system', 'Engine', 'engine'],
    ['/engine/workspaces', 'panel-pipelines', 'Engine', 'engine'],
  ])('renders %s with #%s and station %s', (route, panelId, expectedStation, space) => {
    render(
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.getElementById(panelId)).toBeInTheDocument();
    expect(document.getElementById('veta-station-name')).toHaveTextContent(expectedStation);
    expect(document.documentElement.dataset.space).toBe(space);
  });

  it('keeps /gallery standalone outside ShellLayout', () => {
    render(
      <MemoryRouter initialEntries={['/gallery']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    const el = screen.getByTestId('route-gallery');
    expect(el).toBeInTheDocument();
    expect(el).toHaveTextContent('VetaOS components');
    expect(document.getElementById('prism-dock')).not.toBeInTheDocument();
  });

  it('falls back unknown routes to Life', () => {
    render(
      <MemoryRouter initialEntries={['/nonexistent']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.getElementById('panel-life')).toBeInTheDocument();
  });
});
