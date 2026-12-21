// Plans one reminder per day at most. A day with nothing to act on stays silent.
import { addDays, diffDays, parts, type Day } from './dates.ts';
import { advance, dueText, leadsOf, type Item } from './model.ts';

export type Digest = { day: Day; title: string; body: string };

// iOS keeps only 64 scheduled notifications; stay under it.
export const MAX_DIGESTS = 60;
const HORIZON = 400;
const OVERDUE = [1, 3, 7];

const sentence = (s: string) => s[0].toUpperCase() + s.slice(1);

export function planDigests(items: Item[], now: Date, today: Day, hour: number): Digest[] {
  const byDay = new Map<Day, { item: Item; n: number }[]>();
  const add = (day: Day, item: Item, n: number) => {
    if (day < today || (day === today && now.getHours() >= hour)) return;
    const list = byDay.get(day) ?? [];
    if (!list.some((e) => e.item.id === item.id)) list.push({ item, n });
    byDay.set(day, list);
  };

  for (const item of items) {
    let due = item.due;
    for (let k = 0; k < 60; k++) {
      for (const lead of leadsOf(item)) add(addDays(due, -lead), item, lead);
      // Only the date we know about can be late, and a subscription renews by itself.
      if (k === 0 && item.kind !== 'subscription') for (const o of OVERDUE) add(addDays(due, o), item, -o);
      if (!item.repeat) break;
      due = advance(due, item.repeat, item.anchor);
      if (diffDays(today, due) > HORIZON) break;
    }
  }

  return [...byDay.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).slice(0, MAX_DIGESTS).map(([day, list]) => {
    list.sort((a, b) => a.n - b.n);
    const phrase = (e: { item: Item; n: number }) => dueText(e.item.kind, addDays(day, e.n), day);
    if (list.length === 1) return { day, title: list[0].item.name, body: sentence(phrase(list[0])) };
    const shown = list.slice(0, 4).map((e) => `${e.item.name}: ${phrase(e)}`);
    if (list.length > 4) shown.push(`and ${list.length - 4} more`);
    return { day, title: `${list.length} things to handle`, body: shown.join('\n') };
  });
}

/** Local wall-clock time for a digest. */
export function digestTime(day: Day, hour: number): Date {
  const { y, m, d } = parts(day);
  return new Date(y, m - 1, d, hour, 0, 0);
}
