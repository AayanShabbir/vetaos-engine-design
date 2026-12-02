import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../App';

describe('Shell routing (?tab=, #hash, sub-tabs, overlays)', () => {
  it.each([
    ['/?tab=life', 'life', 'apple', 'panel-life'],
    ['/?tab=school', 'school', 'apple', 'panel-school'],
    ['/?tab=fitness', 'fitness', 'apple', 'panel-fitness'],
    ['/?tab=money', 'money', 'apple', 'panel-money'],
    ['/?tab=knowledge', 'knowledge', 'apple', 'panel-knowledge'],
    ['/?tab=vault', 'knowledge', 'apple', 'panel-knowledge'],
    ['/?tab=settings', 'settings', 'apple', 'panel-settings'],
    ['/?tab=engine', 'engine', 'engine', 'panel-orbital'],
    ['/?tab=orbital', 'engine', 'engine', 'panel-orbital'],
    ['/?tab=pipelines', 'engine', 'engine', 'panel-pipelines'],
    ['/?tab=fleet', 'engine', 'engine', 'panel-fleet'],
    ['/?tab=overview', 'engine', 'engine', 'panel-overview'],
    ['/?tab=system', 'engine', 'engine', 'panel-system'],
  ])('resolves legacy %s -> domain=%s space=%s #%s', (url, domain, space, panelId) => {
    render(
      <MemoryRouter initialEntries={[url]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.documentElement.dataset.domain).toBe(domain);
    expect(document.documentElement.dataset.space).toBe(space);
    expect(document.getElementById(panelId)).toBeInTheDocument();
  });

  it.each([
    ['/#school', 'school', 'apple', 'panel-school'],
    ['/#knowledge', 'knowledge', 'apple', 'panel-knowledge'],
    ['/#pipelines', 'engine', 'engine', 'panel-pipelines'],
    ['/#figmacapture=1', 'life', 'apple', 'panel-life'],
  ])('resolves hash %s -> domain=%s space=%s #%s', (url, domain, space, panelId) => {
    render(
      <MemoryRouter initialEntries={[url]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.documentElement.dataset.domain).toBe(domain);
    expect(document.documentElement.dataset.space).toBe(space);
    expect(document.getElementById(panelId)).toBeInTheDocument();
  });

  it('reads sub-tab and overlay query params (?life=week, ?spotlight=open, ?ai=open)', () => {
    render(
      <MemoryRouter initialEntries={['/?tab=life&life=week&spotlight=open&ai=open']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    const weekTab = document.querySelector('[data-testid="life-tab-week"]');
    expect(weekTab).toHaveAttribute('aria-selected', 'true');
    expect(document.getElementById('veta-spotlight')).not.toHaveAttribute('hidden');
    expect(document.getElementById('veta-ai-drawer')).not.toHaveAttribute('hidden');
  });
});
