import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useOptics } from '../useOptics';

describe('useOptics microtask dispatch', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('defers window optics sync and change events via queueMicrotask', async () => {
    const queued: Array<() => void> = [];
    const queueSpy = vi.spyOn(globalThis, 'queueMicrotask').mockImplementation((cb) => {
      queued.push(cb);
    });

    const syncEvents: CustomEvent[] = [];
    const motionEvents: CustomEvent[] = [];
    const onSync = (e: Event) => syncEvents.push(e as CustomEvent);
    const onMotion = (e: Event) => motionEvents.push(e as CustomEvent);

    window.addEventListener('veta:optics-sync', onSync);
    window.addEventListener('veta:motion-change', onMotion);

    try {
      const { result } = renderHook(() => useOptics());

      act(() => {
        result.current.setReducedMotion(true);
      });

      // State updater must schedule via queueMicrotask and NOT dispatch synchronously
      expect(queueSpy).toHaveBeenCalledTimes(1);
      expect(syncEvents).toHaveLength(0);
      expect(motionEvents).toHaveLength(0);

      // Flushing the queued microtask dispatches both events with updated state
      act(() => {
        queued.forEach((cb) => cb());
      });

      expect(syncEvents).toHaveLength(1);
      expect(syncEvents[0]?.detail.reducedMotion).toBe(true);
      expect(motionEvents).toHaveLength(1);
      expect(motionEvents[0]?.detail).toEqual({ reduced: true });
    } finally {
      window.removeEventListener('veta:optics-sync', onSync);
      window.removeEventListener('veta:motion-change', onMotion);
    }
  });
});
