// Plans one daily reminder at most, plus an alert for each item with its own time.
// A day with nothing to act on stays silent.
import { at } from './clock.ts';
import { addDays, diffDays, parts, type Day } from './dates.ts';
import type { Tr } from '../i18n/index.ts';
import { actionsOf, advance, earlyOf, leadsOf, slotsOf, type Action, type Item } from './model.ts';

/** `only` is set when the message is about a single item, so it can carry buttons. */
export type Digest = { day: Day; title: string; body: string; only?: { item: Item; due: Day } };
export type Alert = { when: Date; title: string; body: string; item: Item; due: Day };

// iOS keeps only 64 scheduled notifications; stay under it.
export const MAX_DIGESTS = 60;
const HORIZON = 400;
const OVERDUE = [1, 3, 7];

export function planDigests(items: Item[], now: Date, today: Day, hour: number, tr: Tr, max = MAX_DIGESTS): Digest[] {
  const byDay = new Map<Day, { item: Item; n: number }[]>();
  const add = (day: Day, item: Item, n: number) => {
    if (item.snooze && day < item.snooze) return;
    if (day < today || (day === today && now.getHours() >= hour)) return;
    const list = byDay.get(day) ?? [];
    if (!list.some((e) => e.item.id === item.id)) list.push({ item, n });
    byDay.set(day, list);
  };

  for (const item of items) {
    // A daily pill has its own alert. Listing it every morning as well would be noise.
    if (item.time && item.repeat?.unit === 'day') continue;
    if (item.snooze) add(item.snooze, item, diffDays(item.snooze, item.due));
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

  return [...byDay.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).slice(0, max).map(([day, list]) => {
    list.sort((a, b) => a.n - b.n);
    const phrase = (e: { item: Item; n: number }) => `${tr.due(e.item.kind, addDays(day, e.n), day)}${e.item.time ? `, ${tr.clock(e.item.time)}` : ''}`;
    if (list.length === 1) return { day, title: list[0].item.name, body: tr.cap(phrase(list[0])), only: { item: list[0].item, due: addDays(day, list[0].n) } };
    const shown = list.slice(0, 4).map((e) => `${e.item.name}: ${phrase(e)}`);
    if (list.length > 4) shown.push(tr.t('d_more', { n: list.length - 4 }));
    return { day, title: tr.t('d_title', { n: list.length }), body: shown.join('\n') };
  });
}

/** Alerts for items with a time of day, soonest first. Daily ones never crowd out a single appointment. */
export function planAlerts(items: Item[], now: Date, tr: Tr, max: number): Alert[] {
  const once: Alert[] = [];
  const daily: Alert[] = [];
  for (const item of items) {
    const list = item.repeat?.unit === 'day' ? daily : once;
    const push = (when: Date, due: Day, time?: string) => {
      if (when <= now || list.some((a) => a.item === item && a.when.getTime() === when.getTime())) return;
      const body = item.hours ? tr.clock(time ?? item.time!) : tr.cap(`${tr.due(item.kind, due, due)}${item.time ? `, ${tr.clock(item.time)}` : ''}`);
      list.push({ when, title: item.name, body, item, due });
    };
    if (item.again) push(new Date(item.again), item.due);
    const slots = slotsOf(item);
    if (!slots.length) continue;
    const early = item.hours ? 0 : earlyOf(item) * 60_000;
    const moment = (day: Day, time: string) => new Date(at(day, time).getTime() - early);
    if (item.snooze && item.repeat?.unit !== 'day') push(moment(item.snooze, slots[0]), item.due);
    let due = item.due;
    for (let k = 0, found = 0; k < 5000 && found < max; k++) {
      if (!(item.snooze && due < item.snooze)) {
        for (const time of slots) {
          const when = moment(due, time);
          if (when > now) { push(when, due, time); found++; }
        }
      }
      if (!item.repeat || at(due, slots[0]).getTime() - now.getTime() > HORIZON * 86_400_000) break;
      due = advance(due, item.repeat, item.anchor);
    }
  }
  const soonest = (a: Alert, b: Alert) => a.when.getTime() - b.when.getTime();
  const kept = once.sort(soonest).slice(0, daily.length ? Math.ceil(max / 2) : max);
  return [...kept, ...daily.sort(soonest).slice(0, max - kept.length)].sort(soonest);
}

/** When a habit alerts next today, if it still does. */
export const nextSlot = (item: Item, now: Date, today: Day): string | undefined =>
  item.due > today || (item.snooze && item.snooze > today) ? undefined : slotsOf(item).find((time) => at(today, time) > now);

/** The one-tap answer a notification may offer. Choices that end or cancel something need the app. */
export const quickAction = (item: Item): Action | undefined => actionsOf(item).find((a) => ['used', 'paid', 'done', 'rest'].includes(a.id) && item.kind !== 'warranty');

/** Whether a button on an old notification still applies, so one bill is never paid twice. */
export const stillOpen = (item: Item, due: Day) => (item.kind === 'other' || item.kind === 'home' || item.kind === 'birthday' || item.hours ? item.due <= due : item.due === due);

/** Local wall-clock time for a digest. */
export function digestTime(day: Day, hour: number): Date {
  const { y, m, d } = parts(day);
  return new Date(y, m - 1, d, hour, 0, 0);
}
