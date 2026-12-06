import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../../../App';
import { getLifeSelection, resetLifeSelection } from '../lifeSelection';

const tab = (id: string) => document.querySelector<HTMLElement>(`[data-testid="life-tab-${id}"]`)!;
const pane = () => document.querySelector('#life-list')?.getAttribute('data-life-pane');

describe('Life tab group (Ld2a)', () => {
  beforeEach(() => {
    localStorage.clear();
    resetLifeSelection();
    render(
      <MemoryRouter initialEntries={['/?tab=life']}>
        <AppRoutes />
      </MemoryRouter>,
    );
  });

  it('is one chamfered tablist with unchamfered tabs and preserved ids', () => {
    const group = document.querySelector('[role="tablist"][aria-label="Life sections"]')!;
    expect(group.className).toMatch(/chamfer/);
    for (const id of ['today', 'week', 'goals']) {
      const el = tab(id);
      expect(el).toHaveAttribute('role', 'tab');
      expect(el.className).not.toMatch(/chamfer/);
      expect(el).toHaveAttribute('data-life-id', `life-tab-${id}`);
      expect(el).toHaveAttribute('data-life-label', id[0]!.toUpperCase() + id.slice(1));
      expect(el.querySelector(`[data-testid="menubar-word-${id}"]`)).toBeInTheDocument();
    }
  });

  it('keeps aria-selected and roving tabindex in step with the pane', () => {
    expect(tab('today')).toHaveAttribute('aria-selected', 'true');
    expect(tab('today')).toHaveAttribute('tabindex', '0');
    expect(tab('week')).toHaveAttribute('tabindex', '-1');
    fireEvent.click(tab('week'));
    expect(tab('week')).toHaveAttribute('aria-selected', 'true');
    expect(tab('week')).toHaveAttribute('tabindex', '0');
    expect(tab('today')).toHaveAttribute('tabindex', '-1');
    expect(getLifeSelection()).toBe('life-tab-week');
  });

  it('moves focus and selection with Arrow, Home and End without the list handler stealing them', () => {
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    tab('today').focus();
    press('ArrowRight');
    expect(document.activeElement).toBe(tab('week'));
    expect(pane()).toBe('week');
    expect(getLifeSelection()).toBe('life-tab-week');
    press('ArrowRight');
    expect(document.activeElement).toBe(tab('goals'));
    expect(pane()).toBe('goals');
    press('ArrowLeft');
    expect(document.activeElement).toBe(tab('week'));
    press('ArrowDown');
    expect(document.activeElement).toBe(tab('goals'));
    press('ArrowUp');
    expect(document.activeElement).toBe(tab('week'));
    press('Home');
    expect(document.activeElement).toBe(tab('today'));
    expect(getLifeSelection()).toBe('life-tab-today');
    press('End');
    expect(document.activeElement).toBe(tab('goals'));
    expect(getLifeSelection()).toBe('life-tab-goals');
  });

  it('still lets list rows use ArrowDown', () => {
    const row = document.querySelector<HTMLElement>('#life-list [role="option"]')!;
    row.focus();
    fireEvent.keyDown(row, { key: 'ArrowDown' });
    expect(document.activeElement).not.toBe(row);
    expect(document.activeElement?.getAttribute('role')).toBe('option');
  });
});
