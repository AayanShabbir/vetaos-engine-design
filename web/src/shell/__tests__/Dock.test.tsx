import { act, fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../App';

describe('Dock', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders 7 squircle buttons with inline SVGs and zero <img> or <text>', () => {
    render(
      <MemoryRouter initialEntries={['/life']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    const dock = document.getElementById('veta-dock')!;
    expect(dock).toBeInTheDocument();
    expect(dock.querySelectorAll('.dock-station')).toHaveLength(7);
    expect(dock.querySelectorAll('.dock-station-icon')).toHaveLength(7);
    expect(dock.querySelectorAll('img')).toHaveLength(0);
    expect(dock.querySelectorAll('text')).toHaveLength(0);
    expect(document.querySelector('[data-testid="dock-life"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(document.querySelector('[data-testid="dock-school"]')).toHaveAttribute(
      'aria-current',
      'false',
    );
  });

  it('switches active station when clicking a dock item', () => {
    render(
      <MemoryRouter initialEntries={['/life']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    fireEvent.click(document.querySelector('[data-testid="dock-school"]')!);
    expect(document.querySelector('[data-testid="dock-school"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(document.getElementById('panel-school')).toBeInTheDocument();
  });

  it('applies cosine magnification on mousemove and settles on mouseleave', () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/life']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    const dock = document.getElementById('veta-dock')!;
    const buttons = Array.from(dock.querySelectorAll('.dock-station'));
    buttons.forEach((btn, idx) => {
      vi.spyOn(btn, 'getBoundingClientRect').mockReturnValue({
        left: 100 + idx * 60,
        width: 52,
        top: 800,
        height: 58,
        right: 152 + idx * 60,
        bottom: 858,
        x: 100 + idx * 60,
        y: 800,
        toJSON: () => ({}),
      });
    });

    // Pointer directly over button 0 center (126px)
    fireEvent.mouseMove(dock, { clientX: 126 });
    act(() => {
      for (let i = 0; i < 15 && rafCallbacks.length > 0; i += 1) {
        const cb = rafCallbacks.shift()!;
        cb(performance.now());
      }
    });

    const stage0 = buttons[0]?.querySelector('.dock-station-stage') as HTMLElement;
    expect(stage0.style.transform).toContain('scale(');
    expect(stage0.style.transform).not.toContain('scale(1.0000)');

    fireEvent.mouseLeave(dock);
    act(() => {
      for (let i = 0; i < 40 && rafCallbacks.length > 0; i += 1) {
        const cb = rafCallbacks.shift()!;
        cb(performance.now());
      }
    });
    expect(stage0.style.transform).toBe('');
    vi.restoreAllMocks();
  });
});
