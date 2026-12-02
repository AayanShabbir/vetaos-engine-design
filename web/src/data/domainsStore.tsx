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
import {
  INITIAL_PRIMAL_CHECKLIST,
  type FitnessWeightRange,
  type PrimalChecklistItem,
} from './fitness';
import {
  INITIAL_LIFE_TASKS,
  INITIAL_ROUTINE_ANCHORS,
  type LifeChecklistItem,
  type LifeWeekDay,
} from './life';
import {
  INITIAL_SCHOOL_DUE_ITEMS,
  SCHOOL_BOARD_EXTRAS,
  type SchoolCourseId,
  type SchoolDueItem,
} from './school';

export interface DomainsState {
  selectedLifeDay: LifeWeekDay['id'];
  schoolDueItems: SchoolDueItem[];
  schoolCourse: SchoolCourseId;
  schoolQuery: string;
  schoolBoardExtras: SchoolDueItem[];
  lifeTasks: LifeChecklistItem[];
  routineAnchors: LifeChecklistItem[];
  primalChecklist: PrimalChecklistItem[];
  fitnessWeightRange: FitnessWeightRange;
}

export interface DomainsContextValue extends DomainsState {
  toggleSchoolDueItem: (id: string) => void;
  toggleSchoolItem: (id: string) => void;
  setSchoolCourse: (id: SchoolCourseId) => void;
  setSchoolQuery: (query: string) => void;
  addSchoolItem: (text: string, course: string) => void;
  toggleLifeTask: (id: string) => void;
  toggleRoutineAnchor: (id: string) => void;
  togglePrimalItem: (id: string) => void;
  addLifeTask: (text: string, meta?: string) => void;
  selectLifeDay: (dayId: LifeWeekDay['id']) => void;
  setFitnessWeightRange: (range: FitnessWeightRange) => void;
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
    schoolCourse: 'all',
    schoolQuery: '',
    schoolBoardExtras: SCHOOL_BOARD_EXTRAS.map((item) => ({ ...item })),
    lifeTasks: INITIAL_LIFE_TASKS.map((item) => ({ ...item })),
    routineAnchors: INITIAL_ROUTINE_ANCHORS.map((item) => ({ ...item })),
    primalChecklist: INITIAL_PRIMAL_CHECKLIST.map((item) => ({ ...item })),
    fitnessWeightRange: '1M',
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

  const toggleSchoolItem = useCallback((id: string) => {
    setState((prev) => {
      const flip = (item: SchoolDueItem) =>
        item.id === id ? { ...item, done: !item.done } : item;
      return {
        ...prev,
        schoolDueItems: prev.schoolDueItems.map(flip),
        schoolBoardExtras: prev.schoolBoardExtras.map(flip),
      };
    });
  }, []);

  const setSchoolCourse = useCallback((id: SchoolCourseId) => {
    setState((prev) => ({ ...prev, schoolCourse: id }));
  }, []);

  const setSchoolQuery = useCallback((query: string) => {
    setState((prev) => ({ ...prev, schoolQuery: query }));
  }, []);

  const addSchoolItem = useCallback((text: string, course: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      schoolDueItems: [
        {
          id: `sch-add-${Date.now()}`,
          course,
          text: trimmed,
          meta: course,
          done: false,
          dueOffset: 1,
        },
        ...prev.schoolDueItems,
      ],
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

  const setFitnessWeightRange = useCallback((range: FitnessWeightRange) => {
    setState((prev) => ({ ...prev, fitnessWeightRange: range }));
  }, []);

  useEffect(() => {
    window.__vetaDomains = {
      addLifeTask,
      selectLifeDay,
      getState: () => stateRef.current,
      // schoolQuery and fitnessWeightRange are not part of the legacy snapshot (spec 2B).
      exportSnapshot: () => {
        const snapshot: Partial<DomainsState> = { ...stateRef.current };
        delete snapshot.schoolQuery;
        delete snapshot.fitnessWeightRange;
        return JSON.parse(JSON.stringify(snapshot)) as Partial<DomainsState>;
      },
      importSnapshot: (snapshot: Partial<DomainsState>) => {
        setState((prev) => ({
          selectedLifeDay: snapshot.selectedLifeDay ?? prev.selectedLifeDay,
          schoolDueItems: snapshot.schoolDueItems ?? prev.schoolDueItems,
          schoolCourse: snapshot.schoolCourse ?? prev.schoolCourse,
          schoolQuery: prev.schoolQuery,
          schoolBoardExtras: snapshot.schoolBoardExtras ?? prev.schoolBoardExtras,
          lifeTasks: snapshot.lifeTasks ?? prev.lifeTasks,
          routineAnchors: snapshot.routineAnchors ?? prev.routineAnchors,
          primalChecklist: snapshot.primalChecklist ?? prev.primalChecklist,
          fitnessWeightRange: prev.fitnessWeightRange,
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
      toggleSchoolItem,
      setSchoolCourse,
      setSchoolQuery,
      addSchoolItem,
      toggleLifeTask,
      toggleRoutineAnchor,
      togglePrimalItem,
      addLifeTask,
      selectLifeDay,
      setFitnessWeightRange,
    }),
    [
      state,
      toggleSchoolDueItem,
      toggleSchoolItem,
      setSchoolCourse,
      setSchoolQuery,
      addSchoolItem,
      toggleLifeTask,
      toggleRoutineAnchor,
      togglePrimalItem,
      addLifeTask,
      selectLifeDay,
      setFitnessWeightRange,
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
