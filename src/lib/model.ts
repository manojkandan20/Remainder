import { isLang, type Key, type Lang } from '../i18n/index.ts';
import { isTime, makeTime, type Time } from './clock.ts';
import { addDays, addMonths, daysInMonth, diffDays, isDay, make, parts, type Day } from './dates.ts';

export type Kind = 'food' | 'bill' | 'subscription' | 'trial' | 'document' | 'medicine' | 'warranty' | 'home' | 'birthday' | 'other';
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
  /** Time of day it happens. Gives the item its own alert, besides the daily reminder. */
  time?: Time;
  /** A habit: alerts every `n` hours from `time` to `until`, starts fresh each day and is never late. */
  hours?: { n: number; until: Time };
  /** Minutes before `time` to alert. Falls back to `earlyOf`. */
  early?: number;
  /** Stay quiet until this day, then remind again. */
  snooze?: Day;
  /** One extra alert at this moment (epoch ms), from "In 1 hour". */
  again?: number;
  note?: string;
  /** Earlier prices, oldest first: what it cost until `day`. */
  prices?: { day: Day; was: number }[];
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
  /** Most the person wants to spend on bills, subscriptions and trials in a calendar month. */
  budget?: number;
  /** Ask for the phone's lock before showing the list. */
  lock?: boolean;
  /** Keep names out of notifications. */
  hide?: boolean;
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
  birthday: { leads: [7, 1, 0], actions: [{ id: 'done', label: 'a_done', outcome: 'done', next: 'advance' }] },
  other: { leads: [1, 0], actions: [{ id: 'done', label: 'a_done', outcome: 'done', next: 'advance' }] },
};
export const KIND_ORDER = Object.keys(KINDS) as Kind[];
export const FREE_LIMIT = 12;
export const emptyState = (currency = 'USD'): State => ({ version: 1, items: [], log: [], settings: { digestHour: 9, currency } });
export const leadsOf = (i: Pick<Item, 'leads' | 'kind'>) => i.leads ?? KINDS[i.kind].leads;

const REST: Action[] = [{ id: 'rest', label: 'a_rest', outcome: 'done', next: 'advance' }];
export const actionsOf = (i: Pick<Item, 'kind' | 'hours'>): Action[] => (i.hours ? REST : KINDS[i.kind].actions);

/** Every time of day an item alerts at. */
export function slotsOf(i: Pick<Item, 'time' | 'hours'>): Time[] {
  if (!i.time) return [];
  if (!i.hours) return [i.time];
  const [h, m] = i.time.split(':').map(Number);
  const out: Time[] = [];
  for (let k = h; k < 24; k += i.hours.n) {
    const t = makeTime(k, m);
    if (t > i.hours.until) break;
    out.push(t);
  }
  return out;
}

/** Appointments get half an hour's warning. Everything else, such as a pill, alerts on time. */
export const EARLY = [0, 15, 30, 60, 120];
export const earlyOf = (i: Pick<Item, 'early' | 'kind' | 'repeat'>) => i.early ?? (i.kind === 'other' && !i.repeat ? 30 : 0);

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
  const replace = (next: Item) => ({ ...s, log, items: s.items.map((i) => (i.id === itemId ? { ...next, snooze: undefined, again: undefined } : i)) });

  if (action.next === 'subscribe') {
    const repeat = item.repeat ?? { unit: 'month' as const, n: 1 };
    return replace({ ...item, kind: 'subscription', leads: undefined, repeat, due: advance(item.due, repeat, item.anchor) });
  }
  if (action.next === 'advance' && item.repeat) {
    // Chores restart from the day they were done. Money dates stay on their schedule.
    let due = item.kind === 'home' ? advance(today, item.repeat) : advance(item.due, item.repeat, item.anchor);
    // Missed pills and classes are gone. Only bills stay owed, one period at a time.
    if (item.kind === 'other' || item.kind === 'birthday' || item.hours) for (let guard = 0; due <= today && guard < 5000; guard++) due = advance(due, item.repeat, item.anchor);
    return replace({ ...item, due });
  }
  if (action.next === 'redate') return { ...s, log };
  return { ...s, log, items: s.items.filter((i) => i.id !== itemId) };
}

/** Subscriptions charge whether or not the app was opened, so past renewals move on by themselves. Habits start fresh each day. */
export function rollSubscriptions(s: State, today: Day): State {
  let changed = false;
  const log = [...s.log];
  const items = s.items.map((i) => {
    if (i.hours && i.due < today) { changed = true; return { ...i, due: today, snooze: undefined, again: undefined }; }
    if (i.kind !== 'subscription' || !i.repeat || i.due >= today) return i;
    let due = i.due;
    for (let guard = 0; due < today && guard < 5000; guard++) {
      log.unshift({ id: `${i.id}-${due}`, name: i.name, kind: i.kind, outcome: 'charged', amount: i.amount, day: due });
      due = advance(due, i.repeat, i.anchor);
    }
    changed = true;
    return { ...i, due, snooze: undefined, again: undefined };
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

const PAID_KINDS: Kind[] = ['bill', 'subscription', 'trial'];
const costs = (i: Item): i is Item & { amount: number } => !!i.amount && PAID_KINDS.includes(i.kind);

/** This calendar month: what has gone out, and what is still to come. */
export function monthSpend(s: State, today: Day): { spent: number; toCome: number } {
  const month = today.slice(0, 7);
  const { y, m } = parts(today);
  const end = make(y, m, daysInMonth(y, m));
  const spent = s.log.reduce((t, l) => t + (l.day.startsWith(month) && (l.outcome === 'paid' || l.outcome === 'charged') ? l.amount ?? 0 : 0), 0);
  let toCome = 0;
  for (const i of s.items) {
    if (!costs(i)) continue;
    let due = i.due;
    for (let guard = 0; guard < 400 && due <= end; guard++) {
      toCome += i.amount;
      if (!i.repeat) break;
      due = advance(due, i.repeat, i.anchor);
    }
  }
  return { spent, toCome };
}

/** What each of the next months will cost, starting with the one after this. */
export function forecast(s: State, today: Day, months = 6): { month: Day; total: number }[] {
  const first = addMonths(today, 1, 1);
  const out = Array.from({ length: months }, (_, k) => ({ month: addMonths(first, k), total: 0 }));
  const end = addMonths(first, months);
  for (const i of s.items) {
    if (!costs(i)) continue;
    // A trial that is not cancelled becomes a monthly charge.
    const repeat = i.repeat ?? (i.kind === 'trial' ? { unit: 'month' as const, n: 1 } : undefined);
    let due = i.due;
    for (let guard = 0; guard < 5000 && due < end; guard++) {
      const slot = out.find((o) => o.month.slice(0, 7) === due.slice(0, 7));
      if (slot) slot.total += i.amount;
      if (!repeat) break;
      due = advance(due, repeat, i.anchor);
    }
  }
  return out;
}

/** Keeps the old price when a repeating payment changes, so rises can be shown. */
export function withPriceHistory(before: Item | undefined, next: Item, today: Day): Item {
  const prices = before?.prices;
  if (!before?.amount || !next.amount || before.amount === next.amount || !next.repeat || !PAID_KINDS.includes(next.kind)) return prices ? { ...next, prices } : next;
  return { ...next, prices: [...(prices ?? []), { day: today, was: before.amount }].slice(-12) };
}

export type Rise = { item: Item; was: number; now: number; day: Day; yearly: number };
/** Subscriptions whose latest change was a rise, dearest first. */
export function priceRises(s: State): Rise[] {
  return s.items.flatMap((item) => {
    const last = item.prices?.at(-1);
    if (item.kind !== 'subscription' || !last || !item.amount || item.amount <= last.was) return [];
    return [{ item, was: last.was, now: item.amount, day: last.day, yearly: yearlyCost(item) - yearlyCost({ amount: last.was, repeat: item.repeat }) }];
  }).sort((a, b) => b.yearly - a.yearly);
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
      (i.anchor === undefined || (Number.isInteger(i.anchor) && i.anchor >= 1 && i.anchor <= 31)) &&
      (i.time === undefined || isTime(i.time)) && (i.early === undefined || (Number.isInteger(i.early) && i.early >= 0 && i.early <= 1440)) &&
      (i.hours === undefined || (isTime(i.time) && isTime(i.hours?.until) && Number.isInteger(i.hours.n) && i.hours.n >= 1 && i.hours.n <= 12 && i.repeat?.unit === 'day')) &&
      (i.snooze === undefined || isDay(i.snooze)) && (i.again === undefined || Number.isFinite(i.again)) &&
      (i.note === undefined || typeof i.note === 'string') &&
      (i.prices === undefined || (Array.isArray(i.prices) && i.prices.every((p: any) => p && isDay(p.day) && typeof p.was === 'number' && okAmount(p.was))));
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
  const budget = v.settings?.budget;
  return {
    version: 1, items: v.items, log: v.log,
    settings: { digestHour: Number.isInteger(h) && h >= 0 && h <= 23 ? h : 9, currency: typeof c === 'string' && /^[A-Z]{3}$/.test(c) ? c : 'USD', ...(isLang(language) && { language }), ...(typeof budget === 'number' && okAmount(budget) && budget > 0 && { budget }), ...(v.settings?.lock === true && { lock: true }), ...(v.settings?.hide === true && { hide: true }) },
  };
}
