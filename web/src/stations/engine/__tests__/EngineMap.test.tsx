import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';

describe('Engine Map', () => {
  it('renders the orbital dock, inspector, and comm dock with Antigravity selected', () => {
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.getElementById('panel-orbital')).toBeInTheDocument();
    expect(document.getElementById('harness-dock')).toBeInTheDocument();
    expect(document.querySelectorAll('#harness-dock-list .harness-row-btn')).toHaveLength(10);
    expect(document.querySelector('#harness-dock-list [data-harness-id="antigravity"]')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(document.getElementById('inspector-name')).toHaveTextContent('Antigravity');
    expect(document.getElementById('harness-comm-dock')).toBeInTheDocument();
  });

  it('selects Claude, filters the dock, and clears the filter', () => {
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    fireEvent.click(document.querySelector('[data-harness-id="claude"]')!);
    expect(document.getElementById('inspector-name')).toHaveTextContent('Claude');
    expect(document.getElementById('harness-comm-target-name')).toHaveTextContent('Claude');

    fireEvent.change(document.getElementById('harness-search')!, { target: { value: 'Hangzhou' } });
    expect(document.querySelectorAll('#harness-dock-list .harness-row-btn')).toHaveLength(1);
    fireEvent.click(document.getElementById('dock-clear-filter')!);
    expect(document.querySelectorAll('#harness-dock-list .harness-row-btn')).toHaveLength(10);
  });

  it('updates the gate badge and appends a comm reply', () => {
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    fireEvent.click(document.getElementById('btn-orbital-reject')!);
    expect(document.getElementById('inspector-gate-badge')).toHaveTextContent('BLOCKED');
    fireEvent.change(document.getElementById('harness-comm-input')!, { target: { value: 'Hold the gate' } });
    fireEvent.submit(document.getElementById('harness-comm-bar')!);
    expect(document.getElementById('harness-comm-stream')).toHaveTextContent('Operator');
    expect(document.getElementById('harness-comm-stream')).toHaveTextContent('Hold the gate');
  });

  it('opens Fleet and clears search on Escape', () => {
    render(
      <MemoryRouter initialEntries={['/engine/map']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    const search = document.getElementById('harness-search') as HTMLInputElement;
    fireEvent.change(search, { target: { value: 'Claude' } });
    fireEvent.keyDown(search, { key: 'Escape' });
    expect(search.value).toBe('');
    fireEvent.click(document.getElementById('btn-orbital-to-fleet')!);
    expect(document.getElementById('panel-fleet')).toBeInTheDocument();
  });
});
