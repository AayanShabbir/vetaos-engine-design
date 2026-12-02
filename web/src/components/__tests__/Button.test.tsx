import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button';

describe('Button', () => {
  it('renders variants and handles clicks', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button variant="primary" bright testId="btn" onClick={onClick}>
        Start session
      </Button>,
    );
    const btn = screen.getByTestId('btn');
    expect(btn).toHaveTextContent('Start session');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="destructive" surface="apple" testId="btn">
        Delete
      </Button>,
    );
    expect(screen.getByTestId('btn')).toHaveTextContent('Delete');
  });

  it('sets aria-busy and disabled when loading, and supports error/disabled', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button loading testId="btn" onClick={onClick}>
        Saving
      </Button>,
    );
    const btn = screen.getByTestId('btn');
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();

    rerender(
      <Button variant="secondary" error testId="btn">
        Retry
      </Button>,
    );
    expect(screen.getByTestId('btn')).toHaveTextContent('Retry');

    rerender(
      <Button variant="ghost" disabled testId="btn">
        Unavailable
      </Button>,
    );
    expect(screen.getByTestId('btn')).toBeDisabled();
  });
});
