import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Segmented } from '../Segmented';

const OPTIONS = [
  { value: 'today', label: 'Today', testId: 'seg-today' },
  { value: 'week', label: 'Week', testId: 'seg-week' },
  { value: 'goals', label: 'Goals', testId: 'seg-goals' },
] as const;

describe('Segmented', () => {
  it('renders tablist, handles click and Arrow/Home/End keys', () => {
    const onChange = vi.fn();
    render(<Segmented options={OPTIONS} value="today" onChange={onChange} ariaLabel="View" testId="seg" />);
    expect(screen.getByTestId('seg')).toHaveAttribute('role', 'tablist');
    expect(screen.getByTestId('seg-today')).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByTestId('seg-week'));
    expect(onChange).toHaveBeenCalledWith('week');

    fireEvent.keyDown(screen.getByTestId('seg-today'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('week');

    fireEvent.keyDown(screen.getByTestId('seg-today'), { key: 'End' });
    expect(onChange).toHaveBeenCalledWith('goals');

    fireEvent.keyDown(screen.getByTestId('seg-goals'), { key: 'Home' });
    expect(onChange).toHaveBeenCalledWith('today');
  });

  it('handles loading, empty, and error states', () => {
    const { rerender } = render(
      <Segmented options={OPTIONS} value="today" onChange={() => {}} ariaLabel="View" loading testId="seg" />,
    );
    expect(screen.getByTestId('seg')).toHaveAttribute('aria-busy', 'true');

    rerender(<Segmented options={[]} value="" onChange={() => {}} ariaLabel="View" emptyText="Empty" testId="seg" />);
    expect(screen.getByTestId('seg')).toHaveTextContent('Empty');

    rerender(
      <Segmented options={OPTIONS} value="today" onChange={() => {}} ariaLabel="View" error="Failed" testId="seg" />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Failed');
  });
});
