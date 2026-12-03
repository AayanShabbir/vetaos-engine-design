import { type KeyboardEvent } from 'react';

/** Arrow, Home and End keys for a planet station's option list (SPEC §3.1). Life and School share it. The option that contains focus is the current row, so a row may hold its own button. */
export function onPlanetListKey(event: KeyboardEvent<HTMLElement>, idAttr: string, select: (id: string) => void): void {
  const options = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]'));
  if (options.length === 0) return;
  const idx = options.findIndex((option) => option.contains(document.activeElement));
  const focusAt = (next: number) => {
    const option = options[next];
    const id = option?.getAttribute(idAttr);
    option?.focus();
    if (id) select(id);
  };
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    focusAt((Math.max(idx, 0) + 1) % options.length);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    focusAt((Math.max(idx, 0) - 1 + options.length) % options.length);
  } else if (event.key === 'Home') {
    event.preventDefault();
    focusAt(0);
  } else if (event.key === 'End') {
    event.preventDefault();
    focusAt(options.length - 1);
  }
}
