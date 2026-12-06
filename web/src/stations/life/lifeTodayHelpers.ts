import type { HoloStatus } from '../../data/harnesses';

export interface ParsedPriority {
  course: string | null;
  rest: string;
}

export function parseLeadingCourseCode(text: string): ParsedPriority {
  const match = /^([A-Z]{2,6}-\d{2,4}(?:\/\d{2,4})?)\b(.*)$/.exec(text);
  if (!match) {
    return { course: null, rest: text };
  }
  return { course: match[1]!, rest: match[2] ?? '' };
}

export type CoursePillTone = 'blue' | 'teal';

export function coursePillTone(course: string | null | undefined): CoursePillTone {
  const prefix = /^([A-Za-z]+)/.exec(course ?? '')?.[1]?.toUpperCase() ?? '';
  if (prefix === 'CHEM' || prefix === 'BIO') return 'teal';
  return 'blue';
}

export interface HarnessTally {
  running: number;
  idle: number;
  error: number;
  offline: number;
  summary: string;
  ariaLabel: string;
}

export function countHarnessStatuses(specs: readonly { holoStatus: HoloStatus }[]): HarnessTally {
  let running = 0;
  let idle = 0;
  let error = 0;
  let offline = 0;
  for (const spec of specs) {
    if (spec.holoStatus === 'working') running += 1;
    else if (spec.holoStatus === 'attention') error += 1;
    else if (spec.holoStatus === 'offline') offline += 1;
    else idle += 1;
  }
  return {
    running,
    idle,
    error,
    offline,
    summary: `${running} running · ${idle} idle · ${error} error · ${offline} offline`,
    ariaLabel: `${running} running, ${idle} idle, ${error} error, ${offline} offline`,
  };
}

export type DueUrgencyTone = 'overdue' | 'today' | 'tomorrow' | 'neutral';

export interface DueUrgency {
  tone: DueUrgencyTone;
  badge: string;
  month: string;
  day: string;
}

function startOfLocalDayMs(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function computeDueUrgency(due: Date | null, now: Date): DueUrgency {
  if (!due) {
    return { tone: 'neutral', badge: '—', month: '—', day: '—' };
  }
  const month = due.toLocaleDateString('en-US', { month: 'short' });
  const day = String(due.getDate());
  const diffDays = Math.round((startOfLocalDayMs(due) - startOfLocalDayMs(now)) / 86_400_000);
  if (diffDays < 0) {
    return { tone: 'overdue', badge: `${Math.abs(diffDays)}d overdue`, month, day };
  }
  if (diffDays === 0) {
    return { tone: 'today', badge: 'Today', month, day };
  }
  if (diffDays === 1) {
    return { tone: 'tomorrow', badge: 'Tomorrow', month, day };
  }
  return { tone: 'neutral', badge: `${month} ${day}`, month, day };
}
