import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../App';

describe('StationSwitcher unmount & crossfade-scale contract', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    document.documentElement.removeAttribute('data-motion');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('mounts only 1 station panel on initial render', () => {
    render(
      <MemoryRouter initialEntries={['/life']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(document.querySelectorAll('[data-v4-panel]').length).toBe(1);
    expect(document.getElementById('panel-life')).toBeInTheDocument();
  });

  it('unmounts outgoing panel synchronously under reduced motion', () => {
    localStorage.setItem('vetaos.v3.reducedMotion', 'true');
    render(
      <MemoryRouter initialEntries={['/life']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    fireEvent.click(document.querySelector('[data-testid="dock-school"]')!);
    expect(document.getElementById('panel-life')).not.toBeInTheDocument();
    expect(document.getElementById('panel-school')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-v4-panel]').length).toBe(1);
  });

  it('animates outgoing (160ms) and incoming (260ms) then unmounts outgoing panel', () => {
    const animateMock = vi.fn(() => ({
      cancel: vi.fn(),
      onfinish: null as (() => void) | null,
    }));
    HTMLElement.prototype.animate = animateMock as unknown as typeof HTMLElement.prototype.animate;

    render(
      <MemoryRouter initialEntries={['/life']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    fireEvent.click(document.querySelector('[data-testid="dock-school"]')!);

    expect(animateMock).toHaveBeenCalledWith(
      [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(0.97)' },
      ],
      expect.objectContaining({ duration: 160 }),
    );
    expect(animateMock).toHaveBeenCalledWith(
      [
        { opacity: 0, transform: 'scale(1.03)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      expect.objectContaining({ duration: 260 }),
    );

    act(() => {
      vi.advanceTimersByTime(160);
    });

    expect(document.getElementById('panel-life')).not.toBeInTheDocument();
    expect(document.getElementById('panel-school')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-v4-panel]').length).toBe(1);
  });

  it('settles rapid switches with strictly 1 mounted panel', () => {
    render(
      <MemoryRouter initialEntries={['/life']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    fireEvent.click(document.querySelector('[data-testid="dock-school"]')!);
    fireEvent.click(document.querySelector('[data-testid="dock-fitness"]')!);
    fireEvent.click(document.querySelector('[data-testid="dock-money"]')!);

    act(() => {
      vi.advanceTimersByTime(200);
    });

    const panels = document.querySelectorAll('[data-v4-panel]');
    expect(panels.length).toBe(1);
    expect(document.getElementById('panel-money')).toBeInTheDocument();
  });
});
