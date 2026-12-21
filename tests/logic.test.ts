import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, addMonths, diffDays, relative } from '../src/lib/dates.ts';
import { MAX_DIGESTS, planDigests } from '../src/lib/digest.ts';
import { complete, dueText, emptyState, formatMoney, KINDS, money, readState, rollSubscriptions, type Item } from '../src/lib/model.ts';
import { parse } from '../src/lib/parse.ts';

const T = '2026-12-21'; // a Monday
const item = (o: Partial<Item>): Item => ({ id: 'a', name: 'Thing', kind: 'other', due: T, created: T, ...o });
const withItems = (...items: Item[]) => ({ ...emptyState('₹'), items });
const monthly = { unit: 'month', n: 1 } as const;

const cases: [string, Record<string, unknown>][] = [
  ['Milk 5 days', { name: 'Milk', kind: 'food', due: '2026-12-26' }],
  ['milk', { name: 'Milk', kind: 'food', due: '2026-12-25', guessed: true }],
  ['Netflix 649 monthly on 12', { name: 'Netflix', kind: 'subscription', amount: 649, due: '2027-01-12', repeat: monthly, anchor: 12 }],
  ['Passport 14 Mar 2031', { name: 'Passport', kind: 'document', due: '2031-03-14' }],
  ['passport expires march 2031', { name: 'Passport', kind: 'document', due: '2031-03-31' }],
  ['Electricity bill ₹1,840 friday', { name: 'Electricity bill', kind: 'bill', amount: 1840, due: '2026-12-25' }],
  ['water bill 300 tomorrow', { name: 'Water bill', kind: 'bill', amount: 300, due: '2026-12-22' }],
  ['Rent 15000 every month on the 1st', { name: 'Rent', kind: 'bill', amount: 15000, due: '2027-01-01', repeat: monthly, anchor: 1 }],
  ['Rent 15000 monthly on 31', { name: 'Rent', kind: 'bill', amount: 15000, due: '2026-12-31', repeat: monthly, anchor: 31 }],
  ['Canva trial ends in 7 days rs 499', { name: 'Canva trial', kind: 'trial', amount: 499, due: '2026-12-28' }],
  ['Change water filter every 3 months', { name: 'Change water filter', kind: 'home', due: '2027-03-21', repeat: { unit: 'month', n: 3 }, anchor: 21 }],
  ['sun cream 3 weeks', { name: 'Sun cream', kind: 'other', due: '2027-01-11' }],
  ['car insurance 5/1/2027', { name: 'Car insurance', kind: 'document', due: '2027-01-05' }],
  ['Car insurance 8200 14 jan', { name: 'Car insurance', kind: 'document', amount: 8200, due: '2027-01-14' }],
  ['Visa 2027', { name: 'Visa 2027', kind: 'document' }],
  ['library books 2 jan', { name: 'Library books', kind: 'other', due: '2027-01-02' }],
  ['dentist on wed', { name: 'Dentist', kind: 'other', due: '2026-12-23' }],
  ['bins every tue', { name: 'Bins', kind: 'other', due: '2026-12-22', repeat: { unit: 'week', n: 1 } }],
  ['gym 1200', { name: 'Gym', kind: 'subscription', amount: 1200, repeat: monthly }],
  ['visa 31/02/2027', { name: 'Visa 31/02/2027', kind: 'document' }],
  ['eggs', { name: 'Eggs', kind: 'food', due: '2027-01-11', guessed: true }],
  ['fridge warranty 2 years', { name: 'Fridge warranty', kind: 'warranty', due: '2028-12-21' }],
  ['Office 365 monthly on 3', { name: 'Office 365', kind: 'subscription', due: '2027-01-03', repeat: monthly, anchor: 3 }],
  ['Office 365 489 monthly on 3', { name: 'Office 365', kind: 'subscription', amount: 489, due: '2027-01-03', repeat: monthly, anchor: 3 }],
  ['', { name: '', kind: 'other' }],
];
for (const [input, want] of cases) test(`parse: "${input}"`, () => assert.deepEqual(parse(input, T), want));

test('US dates read month first when asked', () => assert.equal(parse('visa 3/14/2027', T, true).due, '2027-03-14'));
test('parse never throws and always gives a valid date', () => {
  for (const s of ['on 31', '9999 days', '9999 weeks', '9999 years', '0 days', '30 feb', '....', '₹', 'on 45', 'every 0 days', '1/1/1', 'a on by due']) {
    const d = parse(s, T).due;
    if (d) assert.match(d, /^\d{4}-\d{2}-\d{2}$/, s);
  }
  assert.equal(parse('x 29 feb', T).due, '2028-02-29');
});

test('dates: month ends, leap years, relative words', () => {
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2027-02-28', 1, 31), '2027-03-31');
  assert.equal(addMonths('2026-12-31', 1), '2027-01-31');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(diffDays('2026-12-21', '2027-12-21'), 365);
  assert.equal(relative('2026-12-22', T), 'tomorrow');
});

test('paying an overdue bill moves one period, not past the missed ones', () => {
  const s = complete(withItems(item({ kind: 'bill', amount: 100, due: '2026-10-31', anchor: 31, repeat: monthly })), 'a', KINDS.bill.actions[0], T, 'l');
  assert.equal(s.items[0].due, '2026-11-30');
  assert.equal(s.log[0].outcome, 'paid');
});
test('chores restart from the day they were done', () => {
  const s = complete(withItems(item({ kind: 'home', due: '2026-12-01', repeat: { unit: 'week', n: 2 } })), 'a', KINDS.home.actions[0], T, 'l');
  assert.equal(s.items[0].due, '2027-01-04');
});
test('cancelled subscriptions leave the list and record the yearly saving', () => {
  const s = complete(withItems(item({ kind: 'subscription', amount: 649, repeat: monthly })), 'a', KINDS.subscription.actions[0], T, 'l');
  assert.equal(s.items.length, 0);
  assert.equal(money(s, T).savedYearly, 7788);
});
test('keeping a trial turns it into a monthly subscription', () => {
  const s = complete(withItems(item({ kind: 'trial', amount: 10, due: '2026-12-25' })), 'a', KINDS.trial.actions[1], T, 'l');
  assert.equal(s.items[0].kind, 'subscription');
  assert.equal(s.items[0].due, '2027-01-25');
});
test('past renewals roll forward and log each charge once', () => {
  const s = rollSubscriptions(withItems(item({ kind: 'subscription', amount: 5, due: '2026-10-05', anchor: 5, repeat: monthly })), T);
  assert.equal(s.items[0].due, '2027-01-05');
  assert.equal(s.log.length, 3);
  assert.equal(rollSubscriptions(s, T), s);
});
test('money: next 30 days counts every weekly occurrence', () => {
  assert.equal(money(withItems(item({ kind: 'bill', amount: 10, repeat: { unit: 'week', n: 1 } })), T).dueNext30, 50);
});

test('due dates read naturally, before and after', () => {
  assert.equal(dueText('food', T, T), 'use today');
  assert.equal(dueText('bill', '2026-12-22', T), 'pay by tomorrow');
  assert.equal(dueText('trial', '2026-12-24', T), 'cancel within 3 days');
  assert.equal(dueText('document', '2026-12-19', T), 'expired 2 days ago');
  assert.equal(dueText('subscription', '2027-01-12', T), 'renews in 22 days');
});

const morning = new Date(2026, 11, 21, 7);
test('digest: one message a day, grouped, most urgent first', () => {
  const d = planDigests([item({ id: '1', name: 'Rent', kind: 'bill', due: '2026-12-24' }), item({ id: '2', name: 'Milk', kind: 'food', due: T })], morning, T, 9);
  const first = d.filter((x) => x.day === T);
  assert.equal(first.length, 1);
  assert.equal(first[0].title, '2 things to handle');
  assert.equal(first[0].body, 'Milk: use today\nRent: pay within 3 days');
});
test('digest: nothing is scheduled for a time already past', () => {
  const d = planDigests([item({})], new Date(2026, 11, 21, 9, 5), T, 9);
  assert.ok(d.length > 0 && d.every((x) => x.day > T));
});
test('digest: far-off documents are planned, and the phone limit is respected', () => {
  const far = planDigests([item({ kind: 'document', name: 'Passport', due: '2031-03-14' })], morning, T, 9);
  assert.equal(far[0].day, '2031-01-13');
  const many = Array.from({ length: 200 }, (_, k) => item({ id: `${k}`, due: addDays(T, k) }));
  assert.equal(planDigests(many, morning, T, 9).length, MAX_DIGESTS);
});

test('backup: round-trips, and rejects damaged data', () => {
  const s = withItems(item({ amount: 5, repeat: monthly, anchor: 21 }));
  assert.deepEqual(readState(JSON.stringify(s)), s);
  assert.throws(() => readState('hello'), /not a Before backup/);
  assert.throws(() => readState(JSON.stringify({ ...s, items: [{ ...s.items[0], due: '2026-02-31' }] })), /damaged/);
  assert.throws(() => readState(JSON.stringify({ ...s, items: [{ ...s.items[0], repeat: { unit: 'day', n: 0 } }] })), /damaged/);
});
test('money format', () => {
  assert.equal(formatMoney(120000, '₹'), '₹1,20,000');
  assert.equal(formatMoney(1234567.5, '$'), '$1,234,567.50');
  assert.equal(formatMoney(649, '₹'), '₹649');
});
