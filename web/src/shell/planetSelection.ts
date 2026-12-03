import { useSyncExternalStore } from 'react';
import { type LifeLatLon } from './planetAnchor';

declare global {
  interface Window {
    __planetPendingAnchor?: LifeLatLon | null;
  }
}

/** Only the station that set the pin may clear it, so an exiting copy cannot clear the next station's pin. */
let anchorOwner: object | null = null;

export interface PlanetSelection {
  getSelection(): string;
  setSelection(id: string): void;
  resetSelection(id?: string): void;
  useSelection(): { selectedId: string };
  select(id: string): void;
  focusAnchor(id: string): void;
  clearAnchor(): void;
}

/** One selection store per planet station. Shared by Life and School. */
export function createPlanetSelection(defaultId: string, anchorFor: (id: string) => LifeLatLon): PlanetSelection {
  let selectedId = defaultId;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());
  const store: PlanetSelection = {
    getSelection: () => selectedId,
    setSelection(id) {
      if (selectedId === id) return;
      selectedId = id;
      emit();
    },
    resetSelection(id = defaultId) {
      selectedId = id;
      emit();
    },
    useSelection() {
      const id = useSyncExternalStore(
        (cb) => {
          listeners.add(cb);
          return () => listeners.delete(cb);
        },
        () => selectedId,
      );
      return { selectedId: id };
    },
    select(id) {
      store.setSelection(id);
      store.focusAnchor(id);
    },
    focusAnchor(id) {
      const anchor = anchorFor(id);
      anchorOwner = store;
      window.__planetPendingAnchor = anchor;
      window.__vetaSolar?.setAnchor?.(anchor);
    },
    clearAnchor() {
      if (anchorOwner !== store) return;
      anchorOwner = null;
      window.__planetPendingAnchor = null;
      window.__vetaSolar?.setAnchor?.(null);
    },
  };
  return store;
}
