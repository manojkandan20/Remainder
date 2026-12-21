import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LANGS, makeTr, type Lang } from '../src/i18n/index.ts';
import { cancelLink } from '../src/lib/cancel.ts';
import { at, minutesUntil, readTime } from '../src/lib/clock.ts';
import { planAlerts, planDigests, quickAction, stillOpen } from '../src/lib/digest.ts';
import { complete, emptyState, forecast, KINDS, monthSpend, priceRises, readState, withPriceHistory, type Item } from '../src/lib/model.ts';
import { parse } from '../src/lib/parse.ts';

const T = '2026-12-21'; // a Monday
const NOW = new Date(2026, 11, 21, 10, 0);
const item = (o: Partial<Item>): Item => ({ id: 'a', name: 'Thing', kind: 'other', due: T, created: T, ...o });
const withItems = (...items: Item[]) => ({ ...emptyState('INR'), items });
const tr = makeTr('en', 'US', 'USD');
const monthly = { unit: 'month', n: 1 } as const;
const daily = { unit: 'day', n: 1 } as const;
const stamp = (d: Date) => `${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;

const typed: [string, Partial<Item>][] = [
  ['Dentist tomorrow 4:30pm', { name: 'Dentist', due: '2026-12-22', time: '16:30' }],
  ['Dentist at 4pm on 24 dec', { name: 'Dentist', due: '2026-12-24', time: '16:00' }],
  ['Call bank 17:15', { name: 'Call bank', due: T, time: '17:15' }],
  ['Call bank 9am', { name: 'Call bank', due: '2026-12-22', time: '09:00' }],
  ['Vitamin D daily 9pm', { name: 'Vitamin D', kind: 'other', due: T, time: '21:00', repeat: daily }],
  ['Rent 15000 monthly on 1 at 10am', { name: 'Rent', kind: 'bill', due: '2027-01-01', time: '10:00', amount: 15000 }],
  ['Meeting friday 12 am', { name: 'Meeting', due: '2026-12-25', time: '00:00' }],
];
for (const [input, want] of typed) test(`time: "${input}"`, () => {
  const got = parse(input, T, { clock: '10:00' }) as Record<string, unknown>;
  for (const [k, v] of Object.entries(want)) assert.deepEqual(got[k], v, k);
});
const world: [Lang, string, string, string, string][] = [
  ['fr', 'Dentiste demain à 9h', 'Dentiste', '2026-12-22', '09:00'],
  ['es', 'Dentista mañana a las 5 de la tarde', 'Dentista', '2026-12-22', '17:00'],
  ['pt', 'Dentista amanhã às 16h30', 'Dentista', '2026-12-22', '16:30'],
  ['de', 'Zahnarzt morgen um 16 Uhr', 'Zahnarzt', '2026-12-22', '16:00'],
  ['hi', 'डॉक्टर कल सुबह ९ बजे', 'डॉक्टर', '2026-12-22', '09:00'],
  ['id', 'Dokter besok jam 3 sore', 'Dokter', '2026-12-22', '15:00'],
];
for (const [lang, input, name, due, time] of world) test(`time ${lang}: "${input}"`, () => {
  const p = parse(input, T, { lang });
  assert.deepEqual([p.name, p.due, p.time], [name, due, time]);
});
for (const { code } of LANGS) test(`timed example and clock round-trip: ${code}`, () => {
  const l = makeTr(code, null, 'EUR');
  const p = parse(l.example('ex_time'), T, { lang: code });
  assert.deepEqual([p.due, p.time, p.name.split(' ').length], ['2026-12-22', '16:30', 1]);
  // The edit screen shows a time and must be able to read it back, on 12- and 24-hour phones.
  for (const h24 of [true, false, undefined]) for (const v of ['00:05', '09:00', '12:00', '16:30']) {
    const shown = makeTr(code, null, 'EUR', h24).clock(v);
    assert.equal(readTime(shown), v, `${code} ${h24} ${shown}`);
  }
});
test('times that are not times are refused', () => {
  for (const s of ['', '25:00', '13pm', '4', '9:75', 'soon', '0am']) assert.equal(readTime(s), null, s);
});

test('alerts: appointments early, pills on time and every day', () => {
  const visit = planAlerts([item({ time: '16:30' })], NOW, tr, 50);
  assert.deepEqual(visit.map((a) => stamp(a.when)), ['21 16:00']);
  assert.equal(visit[0].body, 'Due today, 4:30 pm');
  assert.deepEqual(planAlerts([item({ time: '21:00', repeat: daily })], NOW, tr, 3).map((a) => stamp(a.when)), ['21 21:00', '22 21:00', '23 21:00']);
  assert.equal(planAlerts([item({ time: '09:00' })], NOW, tr, 50).length, 0);
  // A daily pill missed for a month still alerts today.
  assert.equal(stamp(planAlerts([item({ time: '21:00', repeat: daily, due: '2026-11-20' })], NOW, tr, 1)[0].when), '21 21:00');
});
test('daily timed items stay out of the morning message', () => {
  assert.equal(planDigests([item({ time: '21:00', repeat: daily })], NOW, T, 18, tr).length, 0);
});
test('snooze: quiet until tomorrow, then reminds; in an hour adds one alert', () => {
  const bill = item({ kind: 'bill', due: '2026-12-24', snooze: '2026-12-22' });
  const days = planDigests([bill], NOW, T, 18, tr).map((d) => d.day);
  assert.equal(days[0], '2026-12-22');
  assert.ok(!days.includes(T));
  assert.equal(planAlerts([item({ again: NOW.getTime() + 3_600_000 })], NOW, tr, 9).length, 1);
  assert.equal(planAlerts([item({ again: NOW.getTime() - 1 })], NOW, tr, 9).length, 0);
  const done = complete(withItems({ ...bill, repeat: monthly }), 'a', KINDS.bill.actions[0], T, 'l').items[0];
  assert.equal(done.snooze, undefined);
});
test('notification buttons: only safe one-tap answers, and never twice', () => {
  assert.equal(quickAction(item({ kind: 'bill' }))?.id, 'paid');
  for (const kind of ['subscription', 'trial', 'document', 'warranty'] as const) assert.equal(quickAction(item({ kind })), undefined, kind);
  assert.equal(stillOpen(item({ kind: 'bill', due: '2027-01-21' }), T), false);
  assert.equal(stillOpen(item({ kind: 'bill' }), T), true);
  assert.equal(stillOpen(item({ due: '2026-12-20', repeat: daily }), T), true);
});
test('missed classes are skipped, not owed', () => {
  const s = complete(withItems(item({ due: '2026-12-01', repeat: daily })), 'a', KINDS.other.actions[0], T, 'l');
  assert.equal(s.items[0].due, '2026-12-22');
});
test('countdown', () => {
  assert.equal(tr.countdown(minutesUntil(at(T, '12:15'), NOW)), 'in 2 h 15 min');
  assert.equal(tr.countdown(60), 'in 1 h');
  assert.equal(tr.countdown(0), 'now');
  assert.equal(tr.countdown(-20), '20 min ago');
});

test('this month: paid plus still to come, without counting anything twice', () => {
  let s = withItems(item({ kind: 'bill', amount: 100, due: '2026-12-22', repeat: monthly }), item({ id: 'b', kind: 'subscription', amount: 30, due: '2026-12-28', repeat: monthly }), item({ id: 'c', kind: 'food', amount: 9 }));
  assert.deepEqual(monthSpend(s, T), { spent: 0, toCome: 130 });
  s = complete(s, 'a', KINDS.bill.actions[0], T, 'l');
  assert.deepEqual(monthSpend(s, T), { spent: 100, toCome: 30 });
});
test('forecast: yearly, monthly and trials land in the right months', () => {
  const f = forecast(withItems(
    item({ kind: 'bill', amount: 10, due: '2026-12-31', anchor: 31, repeat: monthly }),
    item({ id: 'b', kind: 'subscription', amount: 500, due: '2027-03-05', repeat: { unit: 'year', n: 1 } }),
    item({ id: 'c', kind: 'trial', amount: 7, due: '2027-05-02' }),
  ), T);
  assert.deepEqual(f.map((x) => x.month.slice(0, 7)), ['2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06']);
  assert.deepEqual(f.map((x) => x.total), [10, 10, 510, 10, 17, 17]);
});
test('price rises are remembered, and falls are not called rises', () => {
  const was = item({ kind: 'subscription', amount: 649, repeat: monthly });
  const up = withPriceHistory(was, { ...was, amount: 799 }, T);
  assert.deepEqual(up.prices, [{ day: T, was: 649 }]);
  assert.equal(priceRises(withItems(up))[0].yearly, 1800);
  // Editing the name later must not lose the history.
  assert.deepEqual(withPriceHistory(up, { ...was, amount: 799, name: 'N' }, T).prices, up.prices);
  assert.equal(priceRises(withItems(withPriceHistory(up, { ...was, amount: 500 }, T))).length, 0);
});
test('cancel links: known pages, and a safe search for the rest', () => {
  assert.equal(cancelLink('Netflix family').url, 'https://www.netflix.com/cancelplan');
  assert.deepEqual(cancelLink('Gym & spa'), { url: 'https://www.google.com/search?q=cancel%20Gym%20%26%20spa%20subscription', known: false });
});
test('backup keeps the new fields and rejects bad ones', () => {
  const s = withItems(item({ time: '16:30', early: 15, snooze: '2026-12-22', again: 5, note: 'x', prices: [{ day: T, was: 5 }] }));
  s.settings.budget = 2000;
  assert.deepEqual(readState(JSON.stringify(s)), s);
  for (const bad of [{ time: '25:00' }, { early: -1 }, { snooze: 'x' }, { note: 5 }, { prices: [{ day: T }] }]) {
    assert.throws(() => readState(JSON.stringify({ ...s, items: [{ ...s.items[0], ...bad }] })), /damaged/);
  }
});
