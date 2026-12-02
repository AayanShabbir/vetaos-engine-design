import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Card } from '../Card';

describe('Card', () => {
  it('renders variants and selected/loading/empty/error states', () => {
    const { rerender } = render(
      <Card variant="card" selected testId="card">
        Readiness 82%
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveTextContent('Readiness 82%');

    rerender(<Card variant="tile" loading testId="card" />);
    expect(screen.getByTestId('card').querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(<Card variant="task" empty emptyText="No tasks this week." testId="card" />);
    expect(screen.getByTestId('card')).toHaveTextContent('No tasks this week.');

    rerender(<Card variant="apple" error="Could not load." testId="card" />);
    expect(screen.getByTestId('card')).toHaveTextContent('Could not load.');
  });

  it('supports keyboard activation when interactive', () => {
    const onClick = vi.fn();
    render(
      <Card variant="select" interactive onClick={onClick} testId="card">
        Selectable
      </Card>,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('tabindex', '0');
    fireEvent.keyDown(card, { key: 'Enter' });
    fireEvent.keyDown(card, { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
