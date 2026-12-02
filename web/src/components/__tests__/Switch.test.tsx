import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Switch } from '../Switch';

describe('Switch', () => {
  it('renders role="switch" with aria-checked and toggles on click', () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} label="Reduce motion" testId="sw" />);
    const sw = screen.getByTestId('sw');
    expect(sw).toHaveAttribute('role', 'switch');
    expect(sw).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('blocks toggle when disabled or loading and renders error', () => {
    const onChange = vi.fn();
    render(
      <Switch
        checked
        onChange={onChange}
        label="Sync"
        loading
        error="Sync failed"
        testId="sw"
      />,
    );
    const sw = screen.getByTestId('sw');
    expect(sw).toBeDisabled();
    expect(sw).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(sw);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Sync failed');
  });
});
