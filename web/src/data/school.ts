export interface SchoolBlock {
  course: string;
  time: string;
  kind: string;
  room: string;
}

export interface SchoolDaySchedule {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
  blocks: readonly SchoolBlock[];
}

export interface SchoolDueItem {
  id: string;
  course: string;
  text: string;
  meta: string;
  done: boolean;
  dueOffset?: number;
  dueDate?: string;
}

export const DAY_NAMES: Record<string, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
};

export const SCHOOL_TIMETABLE: readonly SchoolDaySchedule[] = [
  {
    day: 'Mon',
    blocks: [
      { course: 'CHEM-107', time: '8:30–9:30a', kind: 'Lecture', room: 'LH 007' },
      { course: 'MATH-224/225', time: '9:45–11:15a', kind: 'Lecture', room: 'LH 011' },
      { course: 'CHEM-107', time: '11:30a–2:30p', kind: 'Lab', room: 'S2 103' },
    ],
  },
  {
    day: 'Tue',
    blocks: [
      { course: 'PHYS-131', time: '9:45–10:45a', kind: 'ACT', room: 'S2 G54' },
      { course: 'PHYS-131', time: '3:15–4:45p', kind: 'Lecture', room: 'LH 002' },
      { course: 'PHIL-150', time: '5:00–6:30p', kind: 'Seminar', room: 'AC G014' },
    ],
  },
  {
    day: 'Wed',
    blocks: [
      { course: 'CHEM-107', time: '8:30–9:30a', kind: 'Lecture', room: 'LH 007' },
      { course: 'MATH-224/225', time: '9:45–11:15a', kind: 'Lecture', room: 'LH 011' },
      { course: 'PHYS-131', time: '12:15–1:15p', kind: 'DIS', room: 'CW 110' },
    ],
  },
  {
    day: 'Thu',
    blocks: [
      { course: 'PHYS-131', time: '3:15–4:45p', kind: 'Lecture', room: 'LH 002' },
      { course: 'PHIL-150', time: '5:00–6:30p', kind: 'Seminar', room: 'AC G014' },
      { course: 'CHEM-107', time: '7:15–9:15p', kind: 'Disc/Lab', room: 'RA 260' },
    ],
  },
  {
    day: 'Fri',
    blocks: [
      { course: 'CHEM-107', time: '8:30–9:30a', kind: 'Lecture', room: 'LH 007' },
      { course: 'MATH-224/225', time: '9:45–11:15a', kind: 'Lecture', room: 'LH 011' },
      { course: 'PHYS-131', time: '12:15–1:15p', kind: 'DIS', room: 'CW 110' },
      { course: 'PHYS-131', time: '2:45–3:45p', kind: 'Lecture', room: 'S1 149' },
    ],
  },
];

export const INITIAL_SCHOOL_DUE_ITEMS: readonly SchoolDueItem[] = [
  { id: 'sch-1', course: 'CHEM-107', text: 'CQ9 Reactions & Stoichiometry check', meta: 'CHEM-107 · Stoichiometry', done: false, dueOffset: -3 },
  { id: 'sch-2', course: 'CHEM-107', text: 'Partial Lab Report 1 & 2 — Methods / Intro', meta: 'CHEM-107 · Lab Writeup', done: false, dueOffset: -1 },
  { id: 'sch-3', course: 'CHEM-107', text: 'Lab-03 Quiz & Periodic Table Video Quiz', meta: 'CHEM-107 · Brightspace D2L', done: false, dueOffset: 1 },
  { id: 'sch-4', course: 'PHYS-131', text: 'Exam 1 Study Sheet · Kinematics & Vectors', meta: 'PHYS-131 · Exam Prep', done: false, dueOffset: 0 },
  { id: 'sch-5', course: 'PHYS-131', text: 'HW07–08 Energy (WebAssign)', meta: 'PHYS-131 · WebAssign', done: false, dueOffset: 2 },
  { id: 'sch-6', course: 'MATH-224/225', text: 'Integral calculus prep', meta: 'MATH-224/225 · Sequence', done: false, dueOffset: 14 },
  { id: 'sch-7', course: 'PHIL-150', text: 'Technology, Ethics & Policy reading brief', meta: 'PHIL-150 · Seminar', done: false },
];
