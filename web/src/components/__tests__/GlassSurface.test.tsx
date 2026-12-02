import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GlassSurface } from '../GlassSurface';

describe('GlassSurface', () => {
  it('installs singleton #veta-liquid-glass filter when refract=true', () => {
    render(
      <GlassSurface variant="apple-regular" refract testId="glass">
        Dock content
      </GlassSurface>,
    );
    expect(screen.getByTestId('glass')).toHaveTextContent('Dock content');
    expect(document.getElementById('veta-liquid-glass')).toBeInTheDocument();
    expect(document.documentElement.classList.contains('has-liquid-filter')).toBe(true);
  });

  it('renders loading, empty, and error states', () => {
    const { rerender } = render(<GlassSurface loading testId="glass" />);
    expect(screen.getByTestId('glass').querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(<GlassSurface empty emptyText="Nothing scheduled." testId="glass" />);
    expect(screen.getByTestId('glass')).toHaveTextContent('Nothing scheduled.');

    rerender(<GlassSurface error="Could not load." testId="glass" />);
    expect(screen.getByTestId('glass')).toHaveTextContent('Could not load.');
  });
});
