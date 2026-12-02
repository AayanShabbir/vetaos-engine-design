import { useEffect, useRef } from 'react';

export interface VetaEarthBridge {
  getState?: () => { mode?: string } | null;
  simulateWebGLFallback?: (enable: boolean) => unknown;
  setPreset?: (preset: string) => void;
  selectHarness?: (id: string) => void;
  setReducedMotion?: (reduced: boolean) => void;
}

declare global {
  interface Window {
    __vetaEngine?: VetaEarthBridge;
  }
}

export function useEngineEarthLifecycle(isEngineActive: boolean, reducedMotion: boolean): void {
  const pausedByShellRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (isEngineActive) {
      if (pausedByShellRef.current) {
        pausedByShellRef.current = false;
        document.documentElement.classList.remove('is-earth-paused-hidden');
        window.__vetaEngine?.simulateWebGLFallback?.(false);
        window.dispatchEvent(new CustomEvent('veta:tab-change'));
      }
      return;
    }

    const delayMs = reducedMotion ? 0 : 200;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      const eng = window.__vetaEngine;
      if (eng?.getState?.()?.mode === 'webgl' && typeof eng.simulateWebGLFallback === 'function') {
        pausedByShellRef.current = true;
        document.documentElement.classList.add('is-earth-paused-hidden');
        eng.simulateWebGLFallback(true);
      }
    }, delayMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isEngineActive, reducedMotion]);
}
