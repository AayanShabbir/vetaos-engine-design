import { useSyncExternalStore } from 'react';
import { anchorForId, type LifeLatLon } from './lifeAnchor';

let selectedId = 'life-tab-today';
const listeners = new Set<() => void>();

declare global {
  interface Window {
    __lifePendingAnchor?: LifeLatLon | null;
  }
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

export function getLifeSelection(): string {
  return selectedId;
}

export function setLifeSelection(id: string): void {
  if (selectedId === id) return;
  selectedId = id;
  emit();
}

export function resetLifeSelection(id = 'life-tab-today'): void {
  selectedId = id;
  emit();
}

export function useLifeSelection(): { selectedId: string } {
  const id = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selectedId,
  );
  return { selectedId: id };
}

export function selectLife(id: string): void {
  setLifeSelection(id);
  focusLifeAnchor(id);
}

export function focusLifeAnchor(id: string): void {
  const anchor = anchorForId(id);
  window.__lifePendingAnchor = anchor;
  window.__vetaSolar?.setAnchor?.(anchor);
}

export function clearLifeAnchor(): void {
  window.__lifePendingAnchor = null;
  window.__vetaSolar?.setAnchor?.(null);
}
