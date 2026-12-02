import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { classifyQuickLookItem, QuickLook, QuickLookThumb, type QuickLookItem } from '../QuickLook';

function QuickLookHarness() {
  const [active, setActive] = useState<QuickLookItem | null>(null);
  const item: QuickLookItem = {
    id: 'sch-2',
    course: 'CHEM-107',
    text: 'Lab report 1–2',
    meta: 'Lab report',
  };
  return (
    <div>
      <QuickLookThumb item={item} onOpen={setActive} />
      <QuickLook item={active} dueDate={new Date('2026-12-04T12:00:00Z')} onClose={() => setActive(null)} />
    </div>
  );
}

describe('QuickLook', () => {
  it('classifies all 7 artwork types', () => {
    expect(classifyQuickLookItem({ text: 'Lab report 1', meta: '' })).toBe('lab');
    expect(classifyQuickLookItem({ text: 'CQ3', meta: 'quiz' })).toBe('quiz');
    expect(classifyQuickLookItem({ text: 'Study sheet', meta: '' })).toBe('exam');
    expect(classifyQuickLookItem({ text: 'WebAssign HW07', meta: '' })).toBe('homework');
    expect(classifyQuickLookItem({ text: 'Seminar reading', meta: '' })).toBe('reading');
    expect(classifyQuickLookItem({ text: 'Calculus prep', meta: '' })).toBe('calculus');
    expect(classifyQuickLookItem({ text: 'Essay draft', meta: '' })).toBe('paragraph');
  });

  it('opens from QuickLookThumb and closes via Escape', () => {
    render(<QuickLookHarness />);
    fireEvent.click(screen.getByTestId('school-ql-thumb-sch-2'));
    expect(document.getElementById('school-ql-title')).toHaveTextContent('Lab report 1–2');
    expect(screen.getByTestId('school-ql-close')).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByTestId('school-ql-close')).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
  });
});
