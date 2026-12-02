export interface ActivityRingItem {
  label: string;
  value: number;
  goal: number;
  unit: string;
}

export interface FitnessWeekDay {
  label: string;
  kcal: number;
}

export interface FitnessHistoryItem {
  title: string;
  meta: string;
}

export interface PrimalChecklistItem {
  id: string;
  text: string;
  meta: string;
  done: boolean;
}

export const DEMO_ACTIVITY: readonly ActivityRingItem[] = [
  { label: 'Move', value: 420, goal: 600, unit: 'kcal' },
  { label: 'Exercise', value: 24, goal: 30, unit: 'min' },
  { label: 'Stand', value: 9, goal: 12, unit: 'h' },
];

export const DEMO_FITNESS_WEEK: readonly FitnessWeekDay[] = [
  { label: 'Mon', kcal: 380 },
  { label: 'Tue', kcal: 510 },
  { label: 'Wed', kcal: 640 },
  { label: 'Thu', kcal: 470 },
  { label: 'Fri', kcal: 420 },
  { label: 'Sat', kcal: 260 },
  { label: 'Sun', kcal: 180 },
];

export const DEMO_FITNESS_MOVE_GOAL = 600;

export const DEMO_FITNESS_HISTORY: readonly FitnessHistoryItem[] = [
  { title: 'Muay Thai clinch rounds', meta: 'Yesterday · 45 min · 520 kcal' },
  { title: 'Hevy Pull B', meta: 'Tue · 48 min · 410 kcal' },
  { title: 'Fitdays weigh-in', meta: 'Tue · 140.2 lb' },
  { title: 'MyFitnessPal log', meta: 'Today · 182g protein' },
  { title: 'Night Run', meta: 'Mon · 32 min · 420 kcal' },
  { title: 'Upper Push', meta: 'Sat · 40 min · 360 kcal' },
];

export const INITIAL_PRIMAL_CHECKLIST: readonly PrimalChecklistItem[] = [
  {
    id: 'diet-1',
    text: 'Single-ingredient primal protein meals (grass-fed beef / eggs / wild fish)',
    meta: 'Nutrition · 140 lbs maintenance',
    done: true,
  },
  {
    id: 'diet-2',
    text: 'Zero seed oils & refined sugar exclusion',
    meta: 'Nutrition · Clean fuel rule',
    done: true,
  },
  {
    id: 'diet-3',
    text: '3.5L electrolytes + creatine & magnesium',
    meta: 'CNS & Hydration · Daily minerals',
    done: false,
  },
  {
    id: 'diet-4',
    text: '8h sleep window & recovery posture',
    meta: 'CNS & Hydration · Readiness 91%',
    done: false,
  },
];
