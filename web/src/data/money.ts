export type MoneyPaneId = 'stocks' | 'budget' | 'paper';
export const MONEY_PANES: readonly MoneyPaneId[] = ['stocks', 'budget', 'paper'] as const;

export type MoneyRange = '1D' | '1W' | '1M' | '3M' | '6M' | 'YTD' | '1Y' | 'ALL';

export interface MoneyNewsItem {
  image: string;
  source: string;
  time: string;
  headline: string;
}

export interface MoneyBudgetCategory {
  name: string;
  spent: number;
  budget: number;
}

export interface MoneyBudgetMonth {
  label: string;
  spent: number;
}

export interface MoneyBudget {
  month: string;
  income: number;
  categories: readonly MoneyBudgetCategory[];
  months: readonly MoneyBudgetMonth[];
}

export interface MoneyEquityPoint {
  label: string;
  equity: number;
}

export interface MoneyQuote {
  symbol: string;
  company: string;
  venue: string;
  price: number;
  change: number;
  changePct: number;
  open: number;
  high: number;
  low: number;
  vol: string;
  pe: string;
  mkt: string;
  hi52: string;
  lo52: string;
  avg: string;
  yld: string;
  sharesOutstanding: number | null;
  ranges: Record<MoneyRange, number>;
}

export interface MoneyHolding {
  shares: number;
  avg: number;
}

export interface MoneyPaperAccount {
  cash: number;
  holdings: Record<string, MoneyHolding>;
  equity: number;
}

export interface MoneySeriesResult {
  times: number[];
  values: number[];
  prevClose: number;
  pct: number;
  ticks: number[];
}

export const DEMO_MONEY_ASOF = Date.UTC(2026, 10, 25, 21, 0, 0);

export const DEMO_MONEY_RANGES: readonly MoneyRange[] = [
  '1D',
  '1W',
  '1M',
  '3M',
  '6M',
  'YTD',
  '1Y',
  'ALL',
];

const OUTSTANDING: Record<string, number> = {
  AAPL: 15300000000,
  NVDA: 24400000000,
  TSLA: 3220000000,
  MSFT: 7430000000,
  AMD: 1620000000,
  AMZN: 10500000000,
  GOOGL: 12300000000,
};

export const DEMO_MONEY_QUOTES: readonly MoneyQuote[] = [
  { symbol: 'AAPL', company: 'Apple Inc.', venue: 'NASDAQ', price: 189.37, change: 2.36, changePct: 1.26, open: 187.42, high: 190.15, low: 186.80, vol: '48.2M', pe: '29.40', mkt: '2.89T', hi52: '237.23', lo52: '164.08', avg: '52.1M', yld: '0.52%', sharesOutstanding: OUTSTANDING.AAPL ?? null, ranges: { '1D': 1.26, '1W': 2.10, '1M': -1.40, '3M': 4.80, '6M': 8.20, YTD: 12.40, '1Y': 18.60, ALL: 42.00 } },
  { symbol: 'NVDA', company: 'NVIDIA', venue: 'NASDAQ', price: 146.13, change: 5.14, changePct: 3.65, open: 143.60, high: 148.00, low: 140.88, vol: '38.21M', pe: '65.37', mkt: '1.79T', hi52: '174.21', lo52: '108.13', avg: '46.8M', yld: '0.03%', sharesOutstanding: OUTSTANDING.NVDA ?? null, ranges: { '1D': 3.65, '1W': 5.20, '1M': 8.10, '3M': -4.40, '6M': 22.50, YTD: 31.20, '1Y': 48.00, ALL: 120.00 } },
  { symbol: 'TSLA', company: 'Tesla, Inc.', venue: 'NASDAQ', price: 212.08, change: -5.01, changePct: -2.31, open: 216.40, high: 217.12, low: 210.55, vol: '92.4M', pe: '62.10', mkt: '678.4B', hi52: '271.00', lo52: '138.80', avg: '88.2M', yld: '—', sharesOutstanding: OUTSTANDING.TSLA ?? null, ranges: { '1D': -2.31, '1W': -4.10, '1M': 6.20, '3M': 11.40, '6M': -8.50, YTD: 3.10, '1Y': -12.40, ALL: 35.00 } },
  { symbol: 'MSFT', company: 'Microsoft', venue: 'NASDAQ', price: 418.41, change: 3.61, changePct: 0.87, open: 415.20, high: 419.80, low: 413.05, vol: '18.6M', pe: '35.12', mkt: '3.11T', hi52: '468.35', lo52: '344.79', avg: '21.4M', yld: '0.74%', sharesOutstanding: OUTSTANDING.MSFT ?? null, ranges: { '1D': 0.87, '1W': 1.40, '1M': -0.80, '3M': 3.20, '6M': 6.50, YTD: 9.10, '1Y': 14.20, ALL: 55.00 } },
  { symbol: 'SPY', company: 'SPDR S&P 500 ETF', venue: 'NYSE', price: 608.24, change: 3.39, changePct: 0.56, open: 605.10, high: 609.40, low: 603.88, vol: '42.7M', pe: '—', mkt: '—', hi52: '612.00', lo52: '492.15', avg: '48.9M', yld: '1.24%', sharesOutstanding: null, ranges: { '1D': 0.56, '1W': 1.10, '1M': 2.40, '3M': 4.10, '6M': 7.80, YTD: 11.20, '1Y': 16.40, ALL: 38.00 } },
  { symbol: 'QQQ', company: 'Invesco QQQ Trust', venue: 'NASDAQ', price: 528.40, change: 4.12, changePct: 0.79, open: 524.80, high: 529.15, low: 523.20, vol: '31.2M', pe: '—', mkt: '—', hi52: '540.20', lo52: '410.88', avg: '36.4M', yld: '0.56%', sharesOutstanding: null, ranges: { '1D': 0.79, '1W': 1.80, '1M': 3.10, '3M': 5.40, '6M': 9.20, YTD: 14.60, '1Y': 22.10, ALL: 61.00 } },
  { symbol: 'AMD', company: 'AMD', venue: 'NASDAQ', price: 142.55, change: -1.88, changePct: -1.30, open: 144.10, high: 145.02, low: 141.60, vol: '44.8M', pe: '108.40', mkt: '230.6B', hi52: '227.30', lo52: '98.42', avg: '49.1M', yld: '—', sharesOutstanding: OUTSTANDING.AMD ?? null, ranges: { '1D': -1.30, '1W': -3.20, '1M': 4.50, '3M': -6.10, '6M': 12.40, YTD: 8.80, '1Y': -4.20, ALL: 28.00 } },
  { symbol: 'AMZN', company: 'Amazon.com, Inc.', venue: 'NASDAQ', price: 214.72, change: 1.48, changePct: 0.69, open: 213.40, high: 215.60, low: 212.15, vol: '36.5M', pe: '42.18', mkt: '2.26T', hi52: '242.52', lo52: '151.61', avg: '39.8M', yld: '—', sharesOutstanding: OUTSTANDING.AMZN ?? null, ranges: { '1D': 0.69, '1W': 1.50, '1M': -2.10, '3M': 6.40, '6M': 10.20, YTD: 15.80, '1Y': 24.30, ALL: 48.00 } },
  { symbol: 'GOOGL', company: 'Alphabet Inc.', venue: 'NASDAQ', price: 176.28, change: 0.92, changePct: 0.52, open: 175.40, high: 177.05, low: 174.80, vol: '22.1M', pe: '22.40', mkt: '2.17T', hi52: '207.05', lo52: '140.53', avg: '26.4M', yld: '0.44%', sharesOutstanding: OUTSTANDING.GOOGL ?? null, ranges: { '1D': 0.52, '1W': 0.90, '1M': 2.80, '3M': -1.20, '6M': 5.60, YTD: 9.40, '1Y': 18.10, ALL: 33.00 } },
  { symbol: 'SMH', company: 'VanEck Semi ETF', venue: 'NASDAQ', price: 248.16, change: 5.62, changePct: 2.32, open: 243.40, high: 249.10, low: 242.88, vol: '6.8M', pe: '—', mkt: '—', hi52: '283.40', lo52: '170.12', avg: '7.4M', yld: '0.38%', sharesOutstanding: null, ranges: { '1D': 2.32, '1W': 3.40, '1M': 6.10, '3M': -2.80, '6M': 18.40, YTD: 26.10, '1Y': 41.20, ALL: 88.00 } },
];

export function moneyQuote(symbol: string): MoneyQuote {
  return DEMO_MONEY_QUOTES.find((item) => item.symbol === symbol) ?? DEMO_MONEY_QUOTES[1]!;
}

const PAPER_HOLDINGS: Record<string, MoneyHolding> = {
  NVDA: { shares: 100, avg: 138 },
  MSFT: { shares: 62, avg: 410.25 },
  QQQ: { shares: 52, avg: 490 },
};

const PAPER_CASH = 79319.64;

export const DEMO_MONEY_PAPER: MoneyPaperAccount = {
  cash: PAPER_CASH,
  holdings: PAPER_HOLDINGS,
  equity:
    PAPER_CASH +
    Object.entries(PAPER_HOLDINGS).reduce(
      (total, [symbol, holding]) => total + holding.shares * moneyQuote(symbol).price,
      0,
    ),
};

export const DEMO_MONEY_NEWS: readonly MoneyNewsItem[] = [
  {
    image: '/assets/generated/news-chips.webp',
    source: 'Reuters',
    time: '1h ago',
    headline: 'Chip foundries stay bid as the night session leans on AI supply',
  },
  {
    image: '/assets/generated/news-markets.webp',
    source: 'Bloomberg',
    time: '2h ago',
    headline: 'City lights track a quiet green close across the major indexes',
  },
  {
    image: '/assets/generated/news-ev.webp',
    source: 'CNBC',
    time: '4h ago',
    headline: 'Charging networks draw a cool bid after the evening demand print',
  },
];

export const DEMO_MONEY_BUDGET: MoneyBudget = {
  month: 'November',
  income: 3200,
  categories: [
    { name: 'Rent', spent: 1450, budget: 1450 },
    { name: 'Food', spent: 620, budget: 700 },
    { name: 'Transit', spent: 90, budget: 150 },
    { name: 'School', spent: 280, budget: 400 },
    { name: 'Training', spent: 210, budget: 250 },
    { name: 'Software', spent: 48, budget: 80 },
    { name: 'Buffer', spent: 0, budget: 170 },
  ],
  months: [
    { label: 'Jun', spent: 2860 },
    { label: 'Jul', spent: 3010 },
    { label: 'Aug', spent: 2740 },
    { label: 'Sep', spent: 3120 },
    { label: 'Oct', spent: 2950 },
    { label: 'Nov', spent: 2698 },
  ],
};

export const MONEY_EQUITY_SERIES: readonly MoneyEquityPoint[] = [
  { label: 'T1', equity: 142800.0 },
  { label: 'T2', equity: 144120.5 },
  { label: 'T3', equity: 143650.0 },
  { label: 'T4', equity: 146410.8 },
  { label: 'T5', equity: 148920.4 },
  { label: 'T6', equity: 147880.0 },
  { label: 'T7', equity: 151340.15 },
  { label: 'T8', equity: 153210.9 },
  { label: 'T9', equity: 154890.6 },
  { label: 'T10', equity: 147350.86 },
];

export function moneyUpClass(value: number): 'is-up' | 'is-down' {
  return Number(value) < 0 ? 'is-down' : 'is-up';
}

export function moneyUsd(value: number, signed?: boolean): string {
  const n = Number(value);
  const abs = Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (signed) return `${n > 0 ? '+' : n < 0 ? '−' : ''}$${abs}`;
  return `${n < 0 ? '−' : ''}$${abs}`;
}

export function moneyPct(value: number): string {
  const n = Number(value);
  const sign = n > 0 ? '+' : n < 0 ? '−' : '';
  return `${sign}${Math.abs(n).toFixed(2)}%`;
}

export function moneyTickLabel(ts: number, range: MoneyRange): string {
  const date = new Date(ts * 1000);
  const zone = 'America/New_York';
  if (range === '1D') {
    return `${new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: false, timeZone: zone }).format(date)} ET`;
  }
  if (range === '1W' || range === '1M') {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: zone }).format(date);
  }
  if (range === 'ALL') {
    return new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit', timeZone: zone }).format(date);
  }
  return new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: zone }).format(date);
}

function moneySessionDay(now: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const d = new Date(Date.UTC(Number(get('year')), Number(get('month')) - 1, Number(get('day'))));
  const back: Record<string, number> = { Sat: 1, Sun: 2 };
  d.setUTCDate(d.getUTCDate() - (back[get('weekday')] ?? 0));
  return d;
}

export function moneySessionLabel(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(moneySessionDay(now));
}

export function demoMoneyTimes(range: MoneyRange, now: Date = new Date()): number[] {
  if (range === '1D') {
    const day = moneySessionDay(now);
    const start = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 14, 30, 0);
    const out: number[] = [];
    for (let i = 0; i < 79; i += 1) out.push((start + i * 5 * 60 * 1000) / 1000);
    return out;
  }
  if (range === '1W') {
    const out: number[] = [];
    const cursor = new Date(DEMO_MONEY_ASOF);
    const days: number[] = [];
    while (days.length < 5) {
      const dow = cursor.getUTCDay();
      if (dow !== 0 && dow !== 6) {
        days.push(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate()));
      }
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    days.reverse().forEach((day) => {
      const open = day + 14.5 * 3600 * 1000;
      for (let i = 0; i < 14; i += 1) out.push(Math.floor((open + i * 30 * 60 * 1000) / 1000));
    });
    return out;
  }
  const count =
    range === '1M' ? 22 : range === '3M' ? 66 : range === '6M' ? 130 : range === 'YTD' ? 230 : range === '1Y' ? 252 : 520;
  const out: number[] = [];
  const cursor = new Date(DEMO_MONEY_ASOF);
  while (out.length < count) {
    const dow = cursor.getUTCDay();
    if (dow !== 0 && dow !== 6) out.push(Math.floor(cursor.getTime() / 1000));
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return out.reverse();
}

export function demoMoneyTicks(times: number[], range: MoneyRange): number[] {
  if (range === '1D') {
    const first = times[0] ?? 0;
    const mid = times[30] ?? first;
    const last = times[times.length - 1] ?? first;
    return [first, mid, last];
  }
  const seen = new Set<string>();
  const ticks: number[] = [];
  times.forEach((ts) => {
    const label = moneyTickLabel(ts, range);
    if (seen.has(label)) return;
    seen.add(label);
    ticks.push(ts);
  });
  if (ticks.length <= 7) {
    const inner = ticks.filter((_, index) => index > 0 && index < ticks.length - 1);
    return inner.length >= 3 ? inner : ticks;
  }
  const step = Math.ceil(ticks.length / 6);
  const picked = ticks.filter((_, index) => index % step === 0);
  return picked.length > 3 ? picked.slice(1, -1) : picked;
}

export function demoMoneySeries(
  quote: MoneyQuote,
  range: MoneyRange,
  now: Date = new Date(),
): MoneySeriesResult {
  const pct = quote.ranges[range] ?? quote.changePct;
  const end = quote.price;
  const start = range === '1D' ? quote.open : end / (1 + pct / 100);
  const times = demoMoneyTimes(range, now);
  const values = times.map((_, index) => {
    if (index === times.length - 1) return end;
    const t = times.length === 1 ? 1 : index / (times.length - 1);
    const seed = Array.from(quote.symbol).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
    const wave =
      Math.sin(index / (2.3 + (seed % 13) / 10) + (seed % 7)) * 0.35 +
      Math.sin(index / (5 + (seed % 19) / 10) + (seed % 11)) * 0.2 +
      Math.sin(index / (1.4 + (seed % 9) / 10)) * 0.12;
    const drift = start + (end - start) * t;
    return Math.round((drift + end * 0.008 * wave * (1 - t * 0.15)) * 100) / 100;
  });
  if (range === '1D' && values.length > 1) {
    const last = values.length - 1;
    const step = Math.max(0.01, Math.abs(end) * 0.0003);
    values[last - 1] = Math.round((end + (quote.changePct >= 0 ? -step : step)) * 100) / 100;
  }
  const prevClose = range === '1D' ? Math.round((end - quote.change) * 100) / 100 : (values[0] ?? end);
  return { times, values, prevClose, pct, ticks: demoMoneyTicks(times, range) };
}
