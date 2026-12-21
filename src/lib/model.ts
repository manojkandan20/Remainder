import { isLang, type Key, type Lang } from '../i18n/index.ts';
import { addDays, addMonths, diffDays, isDay, type Day } from './dates.ts';

export type Kind = 'food' | 'bill' | 'subscription' | 'trial' | 'document' | 'medicine' | 'warranty' | 'home' | 'other';
export type Repeat = { unit: 'day' | 'week' | 'month' | 'year'; n: number };

export type Item = {
  id: string;
  name: string;
  kind: Kind;
  due: Day;
  amount?: number;
  repeat?: Repeat;
  /** Day of month a monthly/yearly item belongs to (31 stays 31 after February). */
  anchor?: number;
  /** The date came from our shelf-life table, not from the person. */
  guessed?: boolean;
  /** Days before `due` to be reminded. Falls back to the kind's default. */
  leads?: number[];
  created: Day;
};

export type Outcome = 'used' | 'wasted' | 'paid' | 'charged' | 'cancelled' | 'done';
export type LogEntry = { id: string; name: string; kind: Kind; outcome: Outcome; amount?: number; yearly?: number; day: Day };
export type Settings = {
  digestHour: number;
  /** ISO code, such as INR. */
  currency: string;
  /** Unset means: follow the phone. */
  language?: Lang;
};
export type State = { version: 1; items: Item[]; log: LogEntry[]; settings: Settings };

export type Action = { id: string; label: Key; outcome: Outcome; next: 'remove' | 'advance' | 'redate' | 'subscribe' };

type KindInfo = { leads: number[]; actions: Action[] };

const USED: Action[] = [
  { id: 'used', label: 'a_used', outcome: 'used', next: 'remove' },
  { id: 'wasted', label: 'a_wasted', outcome: 'wasted', next: 'remove' },
];

export const KINDS: Record<Kind, KindInfo> = {
  food: { leads: [2, 1, 0], actions: USED },
  bill: { leads: [3, 1, 0], actions: [{ id: 'paid', label: 'a_paid', outcome: 'paid', next: 'advance' }] },
  subscription: {
    leads: [3, 1],
    actions: [
      { id: 'cancelled', label: 'a_cancelled', outcome: 'cancelled', next: 'remove' },
      { id: 'keep', label: 'a_keep', outcome: 'charged', next: 'advance' },
    ],
  },
  trial: {
    leads: [3, 1, 0],
    actions: [
      { id: 'cancelled', label: 'a_cancelled', outcome: 'cancelled', next: 'remove' },
      { id: 'subscribe', label: 'a_subscribe', outcome: 'charged', next: 'subscribe' },
    ],
  },
  document: {
    leads: [60, 30, 7, 1],
    actions: [
      { id: 'renewed', label: 'a_renewed', outcome: 'done', next: 'redate' },
      { id: 'remove', label: 'a_remove', outcome: 'done', next: 'remove' },
    ],
  },
  medicine: { leads: [14, 1], actions: USED },
  warranty: { leads: [30, 7], actions: [{ id: 'done', label: 'a_ended', outcome: 'done', next: 'remove' }] },
  home: { leads: [1, 0], actions: [{ id: 'done', label: 'a_done', outcome: 'done', next: 'advance' }] },
  other: { leads: [1, 0], actions: [{ id: 'done', label: 'a_done', outcome: 'done', next: 'advance' }] },
};
export const KIND_ORDER = Object.keys(KINDS) as Kind[];
export const FREE_LIMIT = 12;
export const emptyState = (currency = 'USD'): State => ({ version: 1, items: [], log: [], settings: { digestHour: 9, currency } });
export const leadsOf = (i: Pick<Item, 'leads' | 'kind'>) => i.leads ?? KINDS[i.kind].leads;

export function advance(due: Day, r: Repeat, anchor?: number): Day {
  if (r.unit === 'day') return addDays(due, r.n);
  if (r.unit === 'week') return addDays(due, r.n * 7);
  return addMonths(due, r.unit === 'year' ? r.n * 12 : r.n, anchor);
}

export function yearlyCost(i: Pick<Item, 'amount' | 'repeat'>): number {
  if (!i.amount || !i.repeat) return 0;
  const perYear = { day: 365, week: 52, month: 12, year: 1 }[i.repeat.unit];
  return (i.amount * perYear) / i.repeat.n;
}

/** Apply a tap such as "Mark as paid". Returns a new state; the caller keeps the old one for undo. */
export function complete(s: State, itemId: string, action: Action, today: Day, logId: string): State {
  const item = s.items.find((i) => i.id === itemId);
  if (!item) return s;
  const entry: LogEntry = { id: logId, name: item.name, kind: item.kind, outcome: action.outcome, day: today };
  if (item.amount !== undefined) entry.amount = item.amount;
  if (action.outcome === 'cancelled') {
    // A trial is assumed to bill monthly unless a repeat was given.
    const y = yearlyCost({ amount: item.amount, repeat: item.repeat ?? { unit: 'month', n: 1 } });
    if (y) entry.yearly = y;
  }
  const log = [entry, ...s.log];
  const replace = (next: Item) => ({ ...s, log, items: s.items.map((i) => (i.id === itemId ? next : i)) });

  if (action.next === 'subscribe') {
    const repeat = item.repeat ?? { unit: 'month' as const, n: 1 };
    return replace({ ...item, kind: 'subscription', leads: undefined, repeat, due: advance(item.due, repeat, item.anchor) });
  }
  if (action.next === 'advance' && item.repeat) {
    // Chores restart from the day they were done. Money dates stay on their schedule.
    const due = item.kind === 'home' ? advance(today, item.repeat) : advance(item.due, item.repeat, item.anchor);
    return replace({ ...item, due });
  }
  if (action.next === 'redate') return { ...s, log };
  return { ...s, log, items: s.items.filter((i) => i.id !== itemId) };
}

/** Subscriptions charge whether or not the app was opened, so past renewals move on by themselves. */
export function rollSubscriptions(s: State, today: Day): State {
  let changed = false;
  const log = [...s.log];
  const items = s.items.map((i) => {
    if (i.kind !== 'subscription' || !i.repeat || i.due >= today) return i;
    let due = i.due;
    for (let guard = 0; due < today && guard < 5000; guard++) {
      log.unshift({ id: `${i.id}-${due}`, name: i.name, kind: i.kind, outcome: 'charged', amount: i.amount, day: due });
      due = advance(due, i.repeat, i.anchor);
    }
    changed = true;
    return { ...i, due };
  });
  return changed ? { ...s, items, log } : s;
}

export type Money = { subsMonthly: number; subs: Item[]; dueNext30: number; savedYearly: number; wasted: number; wastedCount: number; usedCount: number };

export function money(s: State, today: Day): Money {
  const subs = s.items.filter((i) => i.kind === 'subscription').sort((a, b) => yearlyCost(b) - yearlyCost(a));
  let dueNext30 = 0;
  for (const i of s.items) {
    if (!i.amount || !['bill', 'subscription', 'trial'].includes(i.kind)) continue;
    let due = i.due;
    for (let guard = 0; guard < 400 && diffDays(today, due) <= 30; guard++) {
      dueNext30 += i.amount;
      if (!i.repeat) break;
      due = advance(due, i.repeat, i.anchor);
    }
  }
  const recent = s.log.filter((l) => diffDays(l.day, today) <= 365);
  const food = recent.filter((l) => l.kind === 'food');
  const wasted = food.filter((l) => l.outcome === 'wasted');
  return {
    subs, dueNext30,
    subsMonthly: subs.reduce((t, i) => t + yearlyCost(i), 0) / 12,
    savedYearly: recent.reduce((t, l) => t + (l.yearly ?? 0), 0),
    wasted: wasted.reduce((t, l) => t + (l.amount ?? 0), 0),
    wastedCount: wasted.length,
    usedCount: food.filter((l) => l.outcome === 'used').length,
  };
}

/** Validate a backup or stored file. Throws instead of loading bad data. */
export function readState(json: string): State {
  let v: any;
  try { v = JSON.parse(json); } catch { throw new Error('not a backup'); }
  if (v?.version !== 1 || !Array.isArray(v.items) || !Array.isArray(v.log)) throw new Error('not a backup');
  const okAmount = (a: unknown) => a === undefined || (typeof a === 'number' && Number.isFinite(a) && a >= 0);
  const okRepeat = (r: any) => r === undefined ||
    (['day', 'week', 'month', 'year'].includes(r?.unit) && Number.isInteger(r.n) && r.n >= 1 && r.n <= 999);
  const okLeads = (l: any) => l === undefined || (Array.isArray(l) && l.every((n) => Number.isInteger(n) && n >= 0 && n <= 365));
  const seen = new Set<string>();
  for (const i of v.items) {
    const ok = i && typeof i.id === 'string' && !seen.has(i.id) && typeof i.name === 'string' && KIND_ORDER.includes(i.kind) &&
      isDay(i.due) && okAmount(i.amount) && okRepeat(i.repeat) && okLeads(i.leads) &&
      (i.anchor === undefined || (Number.isInteger(i.anchor) && i.anchor >= 1 && i.anchor <= 31));
    if (!ok) throw new Error('damaged item');
    seen.add(i.id);
  }
  for (const l of v.log) {
    if (!l || typeof l.name !== 'string' || !isDay(l.day) || !okAmount(l.amount) || !okAmount(l.yearly)) {
      throw new Error('damaged history');
    }
  }
  const h = v.settings?.digestHour;
  const c = v.settings?.currency;
  const language = v.settings?.language;
  return {
    version: 1, items: v.items, log: v.log,
    settings: { digestHour: Number.isInteger(h) && h >= 0 && h <= 23 ? h : 9, currency: typeof c === 'string' && /^[A-Z]{3}$/.test(c) ? c : 'USD', ...(isLang(language) && { language }) },
  };
}
