import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LifeSunHero } from '../LifeSunHero';

describe('LifeSunHero', () => {
  it('renders a decorative canvas and survives without a WebGL context', () => {
    const { container, unmount } = render(<LifeSunHero reducedMotion={false} />);
    const canvas = container.querySelector('canvas');
    expect(canvas).not.toBeNull();
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    unmount();
  });

  it('still renders under reduced motion', () => {
    const { container } = render(<LifeSunHero reducedMotion />);
    expect(container.querySelector('canvas')).not.toBeNull();
  });
});
