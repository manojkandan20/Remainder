import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LANGS, makeTr } from '../src/i18n/index.ts';
import { nextSlot, planAlerts, planDigests, quickAction } from '../src/lib/digest.ts';
import { addDays, diffDays, isDay } from '../src/lib/dates.ts';
import { GROUPS, IDEAS, ideaItem } from '../src/lib/ideas.ts';
import { actionsOf, complete, emptyState, readState, rollSubscriptions, slotsOf, type Item } from '../src/lib/model.ts';
import { parse } from '../src/lib/parse.ts';

const T = '2026-12-21'; // a Monday
const NOW = new Date(2026, 11, 21, 10, 0);
const tr = makeTr('en', 'US', 'USD');
const daily = { unit: 'day', n: 1 } as const;
const item = (o: Partial<Item>): Item => ({ id: 'a', name: 'Thing', kind: 'other', due: T, created: T, ...o });
const water = item({ name: 'Drink water', repeat: daily, time: '09:00', hours: { n: 2, until: '21:00' } });
const withItems = (...items: Item[]) => ({ ...emptyState('INR'), items });

test('every ready-made reminder is named in every language and makes a valid item', () => {
  const seen = new Set<string>();
  for (const idea of GROUPS.flatMap((g) => IDEAS[g])) {
    assert.ok(!seen.has(idea.id), idea.id);
    seen.add(idea.id);
    for (const { code } of LANGS) assert.ok(makeTr(code, null, 'EUR').idea(idea.id)?.trim(), `${code}.${idea.id}`);
    const made = ideaItem(idea, tr.idea(idea.id), T);
    if (made.due) assert.ok(isDay(made.due) && diffDays(T, made.due) >= 0, idea.id);
    // Whatever date the person picks, the saved item must survive a restart.
    const saved = JSON.stringify(withItems({ ...made, id: 'x', created: T, due: made.due ?? addDays(T, 9) } as Item));
    assert.equal(readState(saved).items.length, 1, idea.id);
  }
});
test('names are unique within a language, so "On your list" is right', () => {
  for (const { code } of LANGS) {
    const l = makeTr(code, null, 'EUR');
    const names = GROUPS.flatMap((g) => IDEAS[g]).map((i) => l.idea(i.id));
    assert.equal(new Set(names).size, names.length, code);
  }
});

test('habits: alert through the day, never late, never in the daily message', () => {
  assert.deepEqual(slotsOf(water), ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00']);
  assert.equal(nextSlot(water, NOW, T), '11:00');
  assert.equal(nextSlot(water, new Date(2026, 11, 21, 21, 0), T), undefined);
  const alerts = planAlerts([water], NOW, tr, 8);
  assert.deepEqual(alerts.map((a) => a.when.getHours()), [11, 13, 15, 17, 19, 21, 9, 11]);
  assert.equal(alerts[0].body, '11:00 am');
  assert.equal(planDigests([water], NOW, T, 18, tr).length, 0);
  assert.equal(rollSubscriptions(withItems({ ...water, due: '2026-12-10' }), T).items[0].due, T);
});
test('stopping a habit for today starts it again tomorrow', () => {
  assert.equal(quickAction(water)?.id, 'rest');
  const s = complete(withItems(water), 'a', actionsOf(water)[0], T, 'l');
  assert.equal(s.items[0].due, '2026-12-22');
  assert.equal(planAlerts(s.items, NOW, tr, 1)[0].when.getDate(), 22);
});
test('habits never push out a single appointment weeks ahead', () => {
  const visit = item({ id: 'v', name: 'Doctor', due: '2027-02-20', time: '10:00' });
  assert.ok(planAlerts([water, { ...water, id: 'b' }, visit], NOW, tr, 30).some((a) => a.item.id === 'v'));
});
test('a snoozed daily pill is not alerted twice', () => {
  const pill = item({ repeat: daily, time: '21:00', snooze: '2026-12-22' });
  const when = planAlerts([pill], NOW, tr, 5).map((a) => a.when.getTime());
  assert.equal(new Set(when).size, when.length);
  assert.equal(new Date(when[0]).getDate(), 22);
});

const typed: [string, Partial<Item>][] = [
  ['Drink water every 2 hours', { name: 'Drink water', kind: 'other', due: T, time: '09:00', hours: { n: 2, until: '21:00' }, repeat: daily }],
  ['Eye drops every 4 hours from 8am to 8pm', { name: 'Eye drops', kind: 'other', time: '08:00', hours: { n: 4, until: '20:00' } }],
  ['Stretch hourly', { name: 'Stretch', hours: { n: 1, until: '21:00' } }],
  ['Mom birthday 5 june', { name: 'Mom birthday', kind: 'birthday', due: '2027-06-05', repeat: { unit: 'year', n: 1 } }],
  ['Priya birthday', { name: 'Priya birthday', kind: 'birthday', due: undefined }],
];
for (const [input, want] of typed) test(`everyday: "${input}"`, () => {
  const got = parse(input, T, { clock: '10:00' }) as Record<string, unknown>;
  for (const [k, v] of Object.entries(want)) assert.deepEqual(got[k], v, k);
});
test('birthdays: a week ahead, on the day, then next year', () => {
  const b = item({ kind: 'birthday', name: 'Mom', due: '2027-01-05', repeat: { unit: 'year', n: 1 }, anchor: 5 });
  assert.deepEqual(planDigests([b], NOW, T, 18, tr).slice(0, 3).map((d) => d.day), ['2026-12-29', '2027-01-04', '2027-01-05']);
  assert.equal(complete(withItems(b), 'a', actionsOf(b)[0], '2027-01-05', 'l').items[0].due, '2028-01-05');
  assert.equal(tr.due('birthday', T, T), 'today');
});
test('security settings are kept, and damaged habits are refused', () => {
  const s = withItems(water);
  s.settings = { ...s.settings, lock: true, hide: true };
  assert.deepEqual(readState(JSON.stringify(s)), s);
  for (const hours of [{ n: 0, until: '21:00' }, { n: 2, until: 'x' }, null]) {
    assert.throws(() => readState(JSON.stringify(withItems({ ...water, hours } as Item))), /damaged/);
  }
});
