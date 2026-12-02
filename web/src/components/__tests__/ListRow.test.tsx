import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ListRow } from '../ListRow';

describe('ListRow', () => {
  it('renders title/meta and fires onSelect', () => {
    const onSelect = vi.fn();
    render(<ListRow title="Morning review" meta="08:30" selected onSelect={onSelect} testId="row" />);
    const row = screen.getByTestId('row');
    expect(row).toHaveTextContent('Morning review');
    expect(row).toHaveTextContent('08:30');
    expect(row).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(row);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('renders loading, empty, and error states', () => {
    const { rerender } = render(<ListRow loading testId="row" />);
    expect(screen.getByTestId('row')).toHaveTextContent('Loading');

    rerender(<ListRow empty emptyText="No rows match." testId="row" />);
    expect(screen.getByTestId('row')).toHaveTextContent('No rows match.');

    rerender(<ListRow error="This row failed to sync." testId="row" />);
    expect(screen.getByTestId('row')).toHaveTextContent('This row failed to sync.');
  });
});
