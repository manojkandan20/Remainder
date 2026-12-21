import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DICTS, LANGS, makeTr, type Key, type Lang } from '../src/i18n/index.ts';
import { parse, readNumber } from '../src/lib/parse.ts';

const T = '2026-12-21'; // a Monday
const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();

test('every translation is filled in and keeps its placeholders', () => {
  for (const { code } of LANGS) {
    for (const key of Object.keys(DICTS.en) as Key[]) {
      assert.ok(DICTS[code][key]?.trim(), `${code}.${key} is empty`);
      assert.equal(holes(DICTS[code][key]), holes(DICTS.en[key]), `${code}.${key}`);
    }
  }
});

// The examples on the first screen must work in every language, exactly as shown.
for (const { code } of LANGS) {
  test(`first-screen examples are understood: ${code}`, () => {
    const tr = makeTr(code, null, 'EUR');
    const read = (k: Parameters<typeof tr.example>[0]) => {
      const { kind, due, amount, repeat, name } = parse(tr.example(k), T, { lang: code });
      return { kind, due, amount, every: repeat?.unit, words: name.split(' ').length };
    };
    assert.deepEqual(read('ex_food'), { kind: 'food', due: '2026-12-26', amount: undefined, every: undefined, words: 1 });
    assert.deepEqual(read('ex_sub'), { kind: 'subscription', due: '2027-01-12', amount: 18, every: 'month', words: 1 });
    assert.deepEqual(read('ex_doc'), { kind: 'document', due: '2031-03-14', amount: undefined, every: undefined, words: 1 });
    assert.deepEqual(read('ex_bill'), { kind: 'bill', due: '2027-01-01', amount: 1200, every: 'month', words: 1 });
    assert.deepEqual(read('ex_money'), { kind: 'subscription', due: '2027-01-08', amount: 18, every: 'month', words: 1 });
  });
}

const cases: [Lang, string, string, string, string | undefined, number?][] = [
  ['es', 'Factura de la luz 45,50 € mañana', 'Factura de la luz', 'bill', '2026-12-22', 45.5],
  ['es', 'Dentista el viernes', 'Dentista', 'other', '2026-12-25'],
  ['es', 'Pan', 'Pan', 'food', '2026-12-26'],
  ['es', 'Seguro del coche 14 de enero', 'Seguro del coche', 'document', '2027-01-14'],
  ['pt', 'Conta de luz R$ 1.234,50 amanhã', 'Conta de luz', 'bill', '2026-12-22', 1234.5],
  ['pt', 'Dentista sexta-feira', 'Dentista', 'other', '2026-12-25'],
  ['pt', 'Trocar filtro a cada 3 meses', 'Trocar filtro', 'home', '2027-03-21'],
  ['fr', 'Facture internet 29,99 € demain', 'Facture internet', 'bill', '2026-12-22', 29.99],
  ['fr', 'Dentiste vendredi', 'Dentiste', 'other', '2026-12-25'],
  ['fr', 'Pain dans 2 jours', 'Pain', 'food', '2026-12-23'],
  ['de', 'Stromrechnung 89,90 € morgen', 'Stromrechnung', 'bill', '2026-12-22', 89.9],
  ['de', 'Zahnarzt am 14.1.', 'Zahnarzt', 'other', '2027-01-14'],
  ['de', 'Filter wechseln alle 3 Monate', 'Filter wechseln', 'home', '2027-03-21'],
  ['de', 'Miete am 1. monatlich 900', 'Miete', 'bill', '2027-01-01', 900],
  ['hi', 'बिजली का बिल ₹1,840 कल', 'बिजली का बिल', 'bill', '2026-12-22', 1840],
  ['hi', 'दूध ५ दिन में', 'दूध', 'food', '2026-12-26'],
  ['hi', 'डॉक्टर शुक्रवार को', 'डॉक्टर', 'other', '2026-12-25'],
  ['hi', 'अंडा', 'अंडा', 'food', '2027-01-11'],
  ['hi', 'गैस बिल 2 महीने में 900', 'गैस बिल', 'bill', '2027-02-21', 900],
  ['id', 'Tagihan listrik Rp 350.000 besok', 'Tagihan listrik', 'bill', '2026-12-22', 350000],
  ['id', 'Susu 2 minggu', 'Susu', 'food', '2027-01-04'],
  ['id', 'Dokter gigi jumat', 'Dokter gigi', 'other', '2026-12-25'],
  // People mix languages: English still works with any setting.
  ['de', 'Milk 5 days', 'Milk', 'food', '2026-12-26'],
];
for (const [lang, input, name, kind, due, amount] of cases) {
  test(`parse ${lang}: "${input}"`, () => {
    const p = parse(input, T, { lang });
    assert.deepEqual([p.name, p.kind, p.due, p.amount], [name, kind, due, amount]);
  });
}

test('prices are read the way each country writes them', () => {
  const want: [string, number][] = [['1,840', 1840], ['1.840', 1840], ['12,50', 12.5], ['12.5', 12.5], ['1.234,50', 1234.5], ['1,234.50', 1234.5], ['1,20,000', 120000], ['1 234,50', 1234.5], ['649', 649]];
  for (const [s, n] of want) assert.equal(readNumber(s), n, s);
  for (const s of ['', 'abc', '1,2,3', '-5']) assert.ok(Number.isNaN(readNumber(s)), s);
});

test('dates and money follow the country', () => {
  const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');
  assert.equal(makeTr('en', 'IN', 'INR').money(120000), '₹1,20,000');
  assert.equal(plain(makeTr('de', 'DE', 'EUR').money(1234.5)), '1.234,50 €');
  assert.equal(makeTr('en', 'US', 'USD').date('2027-01-14', T), 'Jan 14, 2027');
  assert.equal(makeTr('en', 'GB', 'GBP').date('2026-12-25', T), '25 Dec');
  assert.equal(makeTr('es', 'ES', 'EUR').due('trial', '2026-12-24', T), 'cancelar antes de 3 días');
  assert.equal(makeTr('de', 'DE', 'EUR').due('document', '2026-12-19', T), 'vor 2 Tagen abgelaufen');
});
