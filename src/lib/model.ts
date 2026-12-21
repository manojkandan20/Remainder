import { addDays, addMonths, diffDays, isDay, relative, type Day } from './dates.ts';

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
export type Settings = { digestHour: number; currency: string };
export type State = { version: 1; items: Item[]; log: LogEntry[]; settings: Settings };

export type Action = { id: string; label: string; outcome: Outcome; next: 'remove' | 'advance' | 'redate' | 'subscribe' };

type KindInfo = { label: string; verb: string; late: string; leads: number[]; actions: Action[] };

const USED: Action[] = [
  { id: 'used', label: 'Used it up', outcome: 'used', next: 'remove' },
  { id: 'wasted', label: 'Threw it away', outcome: 'wasted', next: 'remove' },
];

export const KINDS: Record<Kind, KindInfo> = {
  food: { label: 'Food', verb: 'use by', late: 'use-by date was', leads: [2, 1, 0], actions: USED },
  bill: { label: 'Bill', verb: 'pay by', late: 'was due', leads: [3, 1, 0], actions: [{ id: 'paid', label: 'Mark as paid', outcome: 'paid', next: 'advance' }] },
  subscription: {
    label: 'Subscription', verb: 'renews', late: 'renewed', leads: [3, 1],
    actions: [
      { id: 'cancelled', label: 'I cancelled it', outcome: 'cancelled', next: 'remove' },
      { id: 'keep', label: 'Keep it this time', outcome: 'charged', next: 'advance' },
    ],
  },
  trial: {
    label: 'Free trial', verb: 'cancel by', late: 'cancel-by date was', leads: [3, 1, 0],
    actions: [
      { id: 'cancelled', label: 'I cancelled it', outcome: 'cancelled', next: 'remove' },
      { id: 'subscribe', label: 'Keep it and pay', outcome: 'charged', next: 'subscribe' },
    ],
  },
  document: {
    label: 'Document', verb: 'expires', late: 'expired', leads: [60, 30, 7, 1],
    actions: [
      { id: 'renewed', label: 'Renewed, set new date', outcome: 'done', next: 'redate' },
      { id: 'remove', label: 'No longer needed', outcome: 'done', next: 'remove' },
    ],
  },
  medicine: { label: 'Medicine', verb: 'expires', late: 'expired', leads: [14, 1], actions: USED },
  warranty: { label: 'Warranty', verb: 'ends', late: 'ended', leads: [30, 7], actions: [{ id: 'done', label: 'Checked, let it end', outcome: 'done', next: 'remove' }] },
  home: { label: 'Home task', verb: 'do by', late: 'was due', leads: [1, 0], actions: [{ id: 'done', label: 'Mark as done', outcome: 'done', next: 'advance' }] },
  other: { label: 'Other', verb: 'due', late: 'was due', leads: [1, 0], actions: [{ id: 'done', label: 'Mark as done', outcome: 'done', next: 'advance' }] },
};
export const KIND_ORDER = Object.keys(KINDS) as Kind[];
export const FREE_LIMIT = 12;
export const OUTCOMES: Record<Outcome, string> = { used: 'Used', wasted: 'Thrown away', paid: 'Paid', charged: 'Kept', cancelled: 'Cancelled', done: 'Done' };

/** "use today", "pay by tomorrow", "cancel within 3 days", "expires in 4 months", "expired 2 days ago" */
export function dueText(kind: Kind, due: Day, today: Day): string {
  const { verb, late } = KINDS[kind];
  const when = relative(due, today);
  if (due < today) return `${late} ${when}`;
  if (!verb.endsWith(' by')) return `${verb} ${when}`;
  const what = verb.slice(0, -3);
  return when === 'today' ? `${what} today` : when === 'tomorrow' ? `${verb} tomorrow` : `${what} ${when.replace(/^in /, 'within ')}`;
}

export const emptyState = (currency = '$'): State => ({ version: 1, items: [], log: [], settings: { digestHour: 9, currency } });
export const leadsOf = (i: Pick<Item, 'leads' | 'kind'>) => i.leads ?? KINDS[i.kind].leads;

export function advance(due: Day, r: Repeat, anchor?: number): Day {
  if (r.unit === 'day') return addDays(due, r.n);
  if (r.unit === 'week') return addDays(due, r.n * 7);
  return addMonths(due, r.unit === 'year' ? r.n * 12 : r.n, anchor);
}

export function repeatLabel(r?: Repeat): string {
  if (!r) return 'Does not repeat';
  return r.n === 1 ? `Every ${r.unit}` : `Every ${r.n} ${r.unit}s`;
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

/** Validate a backup or stored file. Throws with a readable message instead of loading bad data. */
export function readState(json: string): State {
  const notBackup = 'This is not a Before backup. Copy the whole backup text and try again.';
  let v: any;
  try { v = JSON.parse(json); } catch { throw new Error(notBackup); }
  if (v?.version !== 1 || !Array.isArray(v.items) || !Array.isArray(v.log)) throw new Error(notBackup);
  const okAmount = (a: unknown) => a === undefined || (typeof a === 'number' && Number.isFinite(a) && a >= 0);
  const okRepeat = (r: any) => r === undefined ||
    (['day', 'week', 'month', 'year'].includes(r?.unit) && Number.isInteger(r.n) && r.n >= 1 && r.n <= 999);
  const okLeads = (l: any) => l === undefined || (Array.isArray(l) && l.every((n) => Number.isInteger(n) && n >= 0 && n <= 365));
  const seen = new Set<string>();
  for (const i of v.items) {
    const ok = i && typeof i.id === 'string' && !seen.has(i.id) && typeof i.name === 'string' && KIND_ORDER.includes(i.kind) &&
      isDay(i.due) && okAmount(i.amount) && okRepeat(i.repeat) && okLeads(i.leads) &&
      (i.anchor === undefined || (Number.isInteger(i.anchor) && i.anchor >= 1 && i.anchor <= 31));
    if (!ok) throw new Error('One item in this backup is damaged, so nothing was changed.');
    seen.add(i.id);
  }
  for (const l of v.log) {
    if (!l || typeof l.name !== 'string' || !isDay(l.day) || !okAmount(l.amount) || !okAmount(l.yearly)) {
      throw new Error('The history in this backup is damaged, so nothing was changed.');
    }
  }
  const h = v.settings?.digestHour;
  const c = v.settings?.currency;
  return {
    version: 1, items: v.items, log: v.log,
    settings: { digestHour: Number.isInteger(h) && h >= 0 && h <= 23 ? h : 9, currency: typeof c === 'string' && c ? c.slice(0, 4) : '$' },
  };
}

export function formatMoney(n: number, currency: string): string {
  const s = n.toFixed(Number.isInteger(n) ? 0 : 2);
  const [whole, frac] = s.split('.');
  // Indian grouping (1,20,000) for rupees, thousands elsewhere.
  const grouped = currency === '₹'
    ? whole.replace(/(\d)(?=(\d\d)+\d$)/g, '$1,')
    : whole.replace(/\B(?=(\d{3})+$)/g, ',');
  return `${currency}${grouped}${frac ? `.${frac}` : ''}`;
}
