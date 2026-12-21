// Translations plus date and money formatting. No React Native imports, so all of it is testable.
import { diffDays, parts, weekday as weekdayOf, type Day } from '../lib/dates.ts';
import type { Kind, Repeat } from '../lib/model.ts';
import { de } from './de.ts';
import { en, type Dict, type Key } from './en.ts';
import { es } from './es.ts';
import { fr } from './fr.ts';
import { hi } from './hi.ts';
import { id } from './id.ts';
import { ideaName, type IdeaId } from './ideas.ts';
import { pt } from './pt.ts';

export type { Key } from './en.ts';
export const DICTS = { en, es, pt, fr, de, hi, id } satisfies Record<string, Dict>;
export type Lang = keyof typeof DICTS;
export const LANGS: { code: Lang; name: string }[] = [
  { code: 'en', name: 'English' }, { code: 'es', name: 'Español' }, { code: 'pt', name: 'Português' }, { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' }, { code: 'hi', name: 'हिन्दी' }, { code: 'id', name: 'Bahasa Indonesia' },
];
export const isLang = (v: unknown): v is Lang => typeof v === 'string' && Object.keys(DICTS).includes(v);

const VERB: Record<Kind, 'use' | 'pay' | 'renew' | 'cancel' | 'expire' | 'end' | 'do' | 'due' | 'be'> = {
  food: 'use', bill: 'pay', subscription: 'renew', trial: 'cancel', document: 'expire', medicine: 'expire', warranty: 'end', home: 'do', birthday: 'be', other: 'due',
};

export type Tr = ReturnType<typeof makeTr>;

export function makeTr(lang: Lang, region: string | null | undefined, currency: string, h24?: boolean) {
  const dict: Dict = DICTS[lang];
  const locale = region && /^[A-Z]{2}$/.test(region) ? `${lang}-${region}` : lang;
  const t = (key: Key, vars?: Record<string, string | number>) =>
    dict[key].replace(/\{(\w+)\}/g, (whole, k: string) => (vars && k in vars ? String(vars[k]) : whole));

  const cache = new Map<string, Intl.DateTimeFormat>();
  const fmt = (day: Day, o: Intl.DateTimeFormatOptions) => {
    const key = JSON.stringify(o);
    let f = cache.get(key);
    // Latin digits and the Gregorian calendar everywhere, matching the day dots and what people type.
    if (!f) cache.set(key, f = new Intl.DateTimeFormat(`${locale}-u-ca-gregory-nu-latn`, { ...o, timeZone: 'UTC' }));
    const { y, m, d } = parts(day);
    return f.format(new Date(Date.UTC(y, m - 1, d)));
  };
  const span = (n: number) =>
    n < 60 ? t('span_d', { n }) : n < 730 ? t('span_m', { n: Math.round(n / 30.44) }) : t('span_y', { n: Math.floor(n / 365.25) });
  const ago = (n: number) => (n === 1 ? t('yesterday') : t('ago', { span: span(n) }));

  const use24 = h24 ?? !(lang === 'en' || lang === 'hi');
  const minutes = (n: number) => (n < 60 ? t('span_min', { n }) : n % 60 ? t('span_hm', { h: Math.floor(n / 60), m: n % 60 }) : t('span_h', { n: n / 60 }));

  return {
    lang, t,
    /** "16:30" as "4:30 pm" or "16:30", following the phone. */
    clock(time: string) {
      const [h, m] = time.split(':');
      return use24 ? `${Number(h)}:${m}` : `${Number(h) % 12 || 12}:${m} ${Number(h) < 12 ? 'am' : 'pm'}`;
    },
    idea: (key: IdeaId) => ideaName(key, lang),
    /** Counts down to a moment today: "in 2 h 15 min", "now", "20 min ago". */
    countdown: (n: number) => (n === 0 ? t('now') : n > 0 ? t('in', { span: minutes(n) }) : t('ago', { span: minutes(-n) })),
    early: (n: number) => (n === 0 ? t('early_0') : t('early_n', { span: minutes(n) })),
    cap: (s: string) => (s ? s[0].toLocaleUpperCase(lang) + s.slice(1) : s),
    /** "14 Mar", with the year when it is not this year. */
    date: (day: Day, today: Day) => fmt(day, { day: 'numeric', month: 'short', ...(parts(day).y !== parts(today).y && { year: 'numeric' }) }),
    fullDate: (day: Day) => fmt(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    monthYear: (day: Day) => fmt(day, { month: 'long', year: 'numeric' }),
    monthShort: (day: Day) => fmt(day, { month: 'short' }).replace(/\.$/, ''),
    weekday: (day: Day) => fmt(day, { weekday: 'long' }),
    weekdayShort: (day: Day) => fmt(day, { weekday: 'short' }).replace(/\.$/, ''),
    relative(day: Day, today: Day) {
      const n = diffDays(today, day);
      return n === 0 ? t('today') : n === 1 ? t('tomorrow') : n > 0 ? t('in', { span: span(n) }) : ago(-n);
    },
    /** "use today", "cancel within 3 days", "expired 2 days ago" */
    due(kind: Kind, day: Day, today: Day) {
      const n = diffDays(today, day);
      const verb = VERB[kind];
      if (n < 0) return t(`${verb}_late`, { ago: ago(-n) });
      return n < 2 ? t(`${verb}_now`, { when: t(n ? 'tomorrow' : 'today') }) : t(`${verb}_in`, { span: span(n) });
    },
    repeat: (r?: Repeat) => (!r ? t('r_none') : r.n === 1 ? t(`r_${r.unit}`) : t(`r_${r.unit}_n`, { n: r.n })),
    lead: (n: number) => (n === 0 ? t('lead_0') : n === 1 ? t('lead_1') : t('lead_n', { n })),
    money(n: number) {
      const o: Intl.NumberFormatOptions = { style: 'currency', currency, ...(Number.isInteger(n) && { minimumFractionDigits: 0, maximumFractionDigits: 0 }) };
      try {
        return new Intl.NumberFormat(`${locale}-u-nu-latn`, { ...o, currencyDisplay: 'narrowSymbol' }).format(n);
      } catch {
        return `${currency} ${n}`; // A phone that does not know this currency.
      }
    },
    /** Realistic example prices for the person's currency. */
    example(key: 'ex_food' | 'ex_time' | 'ex_sub' | 'ex_doc' | 'ex_bill' | 'ex_money') {
      const [a, b] = ({ INR: [649, 15000], IDR: [186000, 2500000], JPY: [1590, 80000], BRL: [55, 1800], MXN: [249, 9000] } as Record<string, number[]>)[currency] ?? [18, 1200];
      return t(key, { a, b });
    },
    isSunday: (day: Day) => weekdayOf(day) === 0,
  };
}
