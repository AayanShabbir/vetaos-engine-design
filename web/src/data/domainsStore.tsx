import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_PRIMAL_CHECKLIST, type PrimalChecklistItem } from './fitness';
import {
  INITIAL_LIFE_TASKS,
  INITIAL_ROUTINE_ANCHORS,
  type LifeChecklistItem,
  type LifeWeekDay,
} from './life';
import { INITIAL_SCHOOL_DUE_ITEMS, type SchoolDueItem } from './school';

export interface DomainsState {
  selectedLifeDay: LifeWeekDay['id'];
  schoolDueItems: SchoolDueItem[];
  lifeTasks: LifeChecklistItem[];
  routineAnchors: LifeChecklistItem[];
  primalChecklist: PrimalChecklistItem[];
}

export interface DomainsContextValue extends DomainsState {
  toggleSchoolDueItem: (id: string) => void;
  toggleLifeTask: (id: string) => void;
  toggleRoutineAnchor: (id: string) => void;
  togglePrimalItem: (id: string) => void;
  addLifeTask: (text: string, meta?: string) => void;
  selectLifeDay: (dayId: LifeWeekDay['id']) => void;
}

const DomainsContext = createContext<DomainsContextValue | null>(null);

declare global {
  interface Window {
    __vetaDomains?: Record<string, unknown>;
  }
}

function createInitialState(): DomainsState {
  return {
    selectedLifeDay: 'Tue',
    schoolDueItems: INITIAL_SCHOOL_DUE_ITEMS.map((item) => ({ ...item })),
    lifeTasks: INITIAL_LIFE_TASKS.map((item) => ({ ...item })),
    routineAnchors: INITIAL_ROUTINE_ANCHORS.map((item) => ({ ...item })),
    primalChecklist: INITIAL_PRIMAL_CHECKLIST.map((item) => ({ ...item })),
  };
}

export function DomainsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DomainsState>(() => createInitialState());
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const toggleSchoolDueItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      schoolDueItems: prev.schoolDueItems.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    }));
  }, []);

  const toggleLifeTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      lifeTasks: prev.lifeTasks.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    }));
  }, []);

  const toggleRoutineAnchor = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      routineAnchors: prev.routineAnchors.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    }));
  }, []);

  const togglePrimalItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      primalChecklist: prev.primalChecklist.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    }));
  }, []);

  const addLifeTask = useCallback((text: string, meta = 'Life · Added') => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      lifeTasks: [
        {
          id: `life-${Date.now()}-${prev.lifeTasks.length + 1}`,
          text: trimmed,
          meta,
          done: false,
        },
        ...prev.lifeTasks,
      ],
    }));
  }, []);

  const selectLifeDay = useCallback((dayId: LifeWeekDay['id']) => {
    setState((prev) => ({ ...prev, selectedLifeDay: dayId }));
  }, []);

  useEffect(() => {
    window.__vetaDomains = {
      addLifeTask,
      selectLifeDay,
      getState: () => stateRef.current,
      exportSnapshot: () => JSON.parse(JSON.stringify(stateRef.current)) as DomainsState,
      importSnapshot: (snapshot: Partial<DomainsState>) => {
        setState((prev) => ({
          selectedLifeDay: snapshot.selectedLifeDay ?? prev.selectedLifeDay,
          schoolDueItems: snapshot.schoolDueItems ?? prev.schoolDueItems,
          lifeTasks: snapshot.lifeTasks ?? prev.lifeTasks,
          routineAnchors: snapshot.routineAnchors ?? prev.routineAnchors,
          primalChecklist: snapshot.primalChecklist ?? prev.primalChecklist,
        }));
      },
      runPillarMacro: (macro: string) => {
        if (macro === 'triage-all') {
          setState((prev) => ({
            ...prev,
            lifeTasks: prev.lifeTasks.map((t, i) => (i === 0 ? { ...t, priority: 'high' } : t)),
          }));
        } else if (macro === 'organize-life') {
          setState((prev) => ({
            ...prev,
            routineAnchors: prev.routineAnchors.map((r) =>
              r.id === 'routine-1' ? { ...r, done: true } : r,
            ),
          }));
        }
      },
    };
    return () => {
      delete window.__vetaDomains;
    };
  }, [addLifeTask, selectLifeDay]);

  const value = useMemo<DomainsContextValue>(
    () => ({
      ...state,
      toggleSchoolDueItem,
      toggleLifeTask,
      toggleRoutineAnchor,
      togglePrimalItem,
      addLifeTask,
      selectLifeDay,
    }),
    [
      state,
      toggleSchoolDueItem,
      toggleLifeTask,
      toggleRoutineAnchor,
      togglePrimalItem,
      addLifeTask,
      selectLifeDay,
    ],
  );

  return <DomainsContext.Provider value={value}>{children}</DomainsContext.Provider>;
}

export function useDomains(): DomainsContextValue {
  const ctx = useContext(DomainsContext);
  if (!ctx) {
    throw new Error('useDomains must be used inside <DomainsProvider>');
  }
  return ctx;
}
