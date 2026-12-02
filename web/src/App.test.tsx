import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './App';

describe('AppRoutes (R1 scaffold 15-route contract)', () => {
  it('redirects / to /life', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('route-life')).toBeInTheDocument();
  });

  it('redirects /engine to /engine/map', () => {
    render(
      <MemoryRouter initialEntries={['/engine']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('route-engine-map')).toBeInTheDocument();
  });

  it.each([
    ['/life', 'route-life', 'Life'],
    ['/school', 'route-school', 'School'],
    ['/fitness', 'route-fitness', 'Fitness'],
    ['/money', 'route-money', 'Money'],
    ['/knowledge', 'route-knowledge', 'Knowledge'],
    ['/settings', 'route-settings', 'Settings'],
    ['/engine/map', 'route-engine-map', 'Engine — Map'],
    ['/engine/pipelines', 'route-engine-pipelines', 'Engine — Pipelines'],
    ['/engine/fleet', 'route-engine-fleet', 'Engine — Fleet'],
    ['/engine/overview', 'route-engine-overview', 'Engine — Overview'],
    ['/engine/system', 'route-engine-system', 'Engine — System'],
    ['/engine/workspaces', 'route-engine-workspaces', 'Engine — Workspaces'],
    ['/gallery', 'route-gallery', 'VetaOS components'],
  ])('renders %s with %s (%s)', (route, testId, expectedTitle) => {
    render(
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    const el = screen.getByTestId(testId);
    expect(el).toBeInTheDocument();
    expect(el).toHaveTextContent(expectedTitle);
  });

  it('falls back unknown routes to /life', () => {
    render(
      <MemoryRouter initialEntries={['/nonexistent']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('route-life')).toBeInTheDocument();
  });
});
