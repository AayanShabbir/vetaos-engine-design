import { DEMO_MONEY_BUDGET } from '../../data/money';
import { lifeAnchor, type LifeBand, type LifeLatLon } from '../../shell/planetAnchor';

/** Pill text for each Money tab, keyed by tab anchor id. */
export const MONEY_TAB_LABELS: Record<string, string> = {
  'money-tab-stocks': 'Stocks',
  'money-tab-budget': 'Budget',
  'money-tab-paper': 'Paper trade',
};

// SPEC §6 bands: tab 0 lat 18..48, tab 1 lat -10..16, tab 2 lat -42..-14. Each tab's items share its band.
const STOCKS_BAND: LifeBand = { lat0: 18, lat1: 48 };
const BUDGET_BAND: LifeBand = { lat0: -10, lat1: 16 };
const PAPER_BAND: LifeBand = { lat0: -42, lat1: -14 };

// Lon differs per tab (60 deg apart), as School does, so the tabs turn the planet apart.
const TAB_ANCHORS: Record<string, LifeLatLon> = {
  'money-tab-stocks': { lat: 33, lon: 0 },
  'money-tab-budget': { lat: 3, lon: 60 },
  'money-tab-paper': { lat: -28, lon: 120 },
};

export function moneyTabId(pane: 'stocks' | 'budget' | 'paper'): string {
  return `money-tab-${pane}`;
}

export function moneyRowId(symbol: string): string {
  return `money-row-${symbol}`;
}

export function moneyBudgetId(name: string): string {
  return `money-budget-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

export function moneyPaperId(symbol: string): string {
  return `money-paper-${symbol}`;
}

const BUDGET_ABBR: Record<string, string> = {
  Rent: 'RNT',
  Food: 'FOD',
  Transit: 'TRN',
  School: 'SCH',
  Training: 'TRG',
  Software: 'SFT',
  Buffer: 'BUF',
};

/** Short ticker-style badge for a budget category (avoids awkward 3-letter prefixes like FOO). */
export function moneyBudgetBadge(name: string): string {
  return BUDGET_ABBR[name] ?? (name.slice(0, 3).toUpperCase() || 'BDG');
}

/** Which Money tab owns a selection id. Items and tabs share one selection (SPEC §6). */
export function moneyPaneOfId(id: string): 'stocks' | 'budget' | 'paper' {
  if (id.startsWith('money-budget-') || id === 'money-tab-budget') return 'budget';
  if (id.startsWith('money-paper-') || id === 'money-tab-paper') return 'paper';
  return 'stocks';
}

export function moneyAnchorForId(id: string): LifeLatLon {
  const tab = TAB_ANCHORS[id];
  if (tab) return tab;
  if (id.startsWith('money-budget-')) return lifeAnchor(id, BUDGET_BAND);
  if (id.startsWith('money-paper-')) return lifeAnchor(id, PAPER_BAND);
  return lifeAnchor(id, STOCKS_BAND);
}

/** Human-readable label for any Money anchor id, independent of whether its row is in the DOM (D8). Never returns raw id. */
export function moneyLabelForId(id: string): string {
  const tab = MONEY_TAB_LABELS[id];
  if (tab) return tab;
  if (id.startsWith('money-row-')) return id.slice('money-row-'.length) || 'Stock';
  if (id.startsWith('money-paper-')) return id.slice('money-paper-'.length) || 'Paper';
  if (id.startsWith('money-budget-')) {
    const match = DEMO_MONEY_BUDGET.categories.find((c) => moneyBudgetId(c.name) === id);
    if (match) return match.name;
    const slug = id.slice('money-budget-'.length).replace(/-/g, ' ').trim();
    return slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : 'Budget';
  }
  const clean = id.replace(/^money-/, '').replace(/-/g, ' ').trim();
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : 'Money';
}
