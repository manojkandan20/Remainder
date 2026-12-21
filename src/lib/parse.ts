// Turns one typed line ("Netflix 649 monthly on 12") into an item.
import { readTime, type Time } from './clock.ts';
import { addDays, addMonths, daysInMonth, isValid, make, parts, weekday, type Day } from './dates.ts';
import type { Lang } from '../i18n/index.ts';
import { localKind, timeWords, toEnglish } from '../i18n/words.ts';
import type { Item, Kind, Repeat } from './model.ts';

export type Parsed = { name: string; kind: Kind; due?: Day; amount?: number; repeat?: Repeat; anchor?: number; guessed?: boolean; time?: Time; hours?: Item['hours'] };

const MONTH = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const MONTH_KEYS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const LEAD_IN = '(?:(?:due|expires?|expiring|ends?|ending|renews?|use|best|valid|pay)\\s+)?(?:(?:on|by|before|until|till|in|for|from|at)\\s+)?(?:the\\s+)?';
const NUM = '(\\d+(?:[.,]\\d+)*)';

/** "1,840" "1.840" "12,50" "1.234,50" "1,20,000": one or two digits after the last mark are cents. */
export function readNumber(s: string): number {
  const m = s.trim().match(/^(\d+(?:[.,\s\u00a0\u202f'’]\d{2,3})*?)(?:[.,](\d{1,2}))?$/);
  return m ? Number(`${m[1].replace(/\D/g, '')}.${m[2] ?? 0}`) : NaN;
}

// Typical days once in a home kitchen. Deliberately cautious, and always shown as a guess.
const SHELF: [RegExp, number][] = [
  [/\b(fish|prawns?|shrimps?|mince|minced meat|keema|chicken|mutton|meat|lamb|pork|beef)\b/, 2],
  [/\b(leftovers?|curry|sambar|dal|cooked rice|biryani|berries|strawberr(?:y|ies)|spinach|palak|salad|coriander|cilantro)\b/, 3],
  [/\b(milk|(?<!(?:sun|face|hand|shaving|skin|ice) )cream|mushrooms?)\b/, 4],
  [/\b(bread|buns?|bananas?|paneer|tofu|batter|juice)\b/, 5],
  [/\b(vegetables?|veggies|fruits?|capsicum|peppers?|cauliflower)\b/, 6],
  [/\b(yogh?urt|curd|tomato(?:es)?|cucumbers?|grapes|mango(?:es)?|broccoli|beans|okra)\b/, 7],
  [/\b(cheese|carrots?|cabbage|apples?|oranges?)\b/, 14],
  [/\b(eggs?)\b/, 21],
  [/\b(butter)\b/, 30],
];

const KIND_WORDS: [Kind, RegExp][] = [
  ['birthday', /\b(birthday|bday|anniversary)\b/],
  ['trial', /\btrial\b/],
  ['warranty', /\b(warranty|guarantee|amc)\b/],
  // "Water bill" is a bill even though "water" is also a chore word.
  ['bill', /\b(bill|rent|emi|loan|fees?|tax)\b/],
  ['medicine', /\b(medicines?|tablets?|pills?|syrup|paracetamol|ibuprofen|crocin|antibiotics?|vitamins?|inhaler|ointment|eye drops)\b/],
  ['document', /\b(passport|visa|licen[cs]e|insurance|policy|puc|permit|registration|certificate|id card|aadhaar|domain|lease|contract)\b/],
  ['subscription', /\b(netflix|spotify|prime|hotstar|jiohotstar|disney|hulu|youtube|icloud|google one|dropbox|chatgpt|claude|adobe|canva|audible|zee5|sonyliv|gym|membership|subscription|xbox|playstation|apple music|apple tv|microsoft 365|office 365)\b/],
  ['home', /\b(clean|change|replace|service|servicing|wash|water|descale|filter|maintenance|pest control|tyres?|tires?|battery|batteries|chimney)\b/],
  ['bill', /\b(electricity|electric|gas|broadband|wifi|internet|credit card|recharge|mortgage|postpaid|instal?lment)\b/],
];

function kindOf(text: string): { kind: Kind; shelf?: number } {
  const t = text.toLowerCase();
  for (const [kind, re] of KIND_WORDS) if (re.test(t)) return { kind };
  for (const [re, days] of SHELF) if (re.test(t)) return { kind: 'food', shelf: days };
  return { kind: 'other' };
}

export function parse(input: string, today: Day, { lang = 'en', monthFirst = false, clock }: { lang?: Lang; monthFirst?: boolean; clock?: Time } = {}): Parsed {
  let text = ` ${toEnglish(timeWords(input, lang), lang).replace(/\s+/g, ' ').trim()} `;
  let due: Day | undefined;
  let amount: number | undefined;
  let repeat: Repeat | undefined;
  let anchor: number | undefined;
  let time: Time | undefined;
  let hours: Item['hours'];

  const take = (re: RegExp, fn: (m: RegExpMatchArray) => boolean) => {
    const m = text.match(re);
    if (m && fn(m)) text = `${text.slice(0, m.index)} ${text.slice(m.index! + m[0].length)}`.replace(/\s+/g, ' ');
  };
  const rx = (body: string) => new RegExp(`(?<=\\s)${body}(?=[\\s,.])`, 'i');

  // 1. Money with a currency mark, so its digits can't be read as a date.
  const setAmount = (m: RegExpMatchArray) => {
    const n = readNumber(m[1]);
    if (!Number.isFinite(n) || n > 1e9) return false;
    amount = n;
    return true;
  };
  take(rx(`(?:for\\s+)?(?:₹|r\\$|[a-z]{0,2}\\$|€|£|¥|rs\\.?|rp\\.?|inr|usd|eur|gbp|brl|idr|jpy|chf|mxn|aed|kr)\\s?${NUM}(?:/-)?`), setAmount);
  if (amount === undefined) take(rx(`(?:for\\s+)?${NUM}\\s?(?:₹|€|£|¥|\\$|rs|inr|usd|eur|gbp|brl|idr|jpy|chf|mxn|aed|kr|rupees|dollars|euros?|pounds|reais|pesos|rupiah|रुपये|रुपए)`), setAmount);

  // "Drink water every 2 hours", with "9am to 9pm" or daytime hours when none are given.
  take(rx('(?:hourly|every\\s+(?:(\\d{1,2})\\s+)?(?:hours?|hrs?))'), (m) => {
    const n = Number(m[1] ?? 1);
    if (n < 1 || n > 12) return false;
    hours = { n, until: '21:00' };
    time = '09:00';
    repeat = { unit: 'day', n: 1 };
    return true;
  });
  if (hours) {
    const T = '(\\d{1,2}(?::\\d{2})?\\s?[ap]m|\\d{1,2}:\\d{2})';
    take(rx(`(?:from\\s+)?${T}\\s*(?:to|till|until|-)\\s*${T}`), (m) => {
      const [a, b] = [readTime(m[1]), readTime(m[2])];
      if (!a || !b || a >= b) return false;
      time = a;
      hours = { n: hours!.n, until: b };
      return true;
    });
  }

  // A time of day: "4:30pm", "at 16:30", "9 am".
  if (!time) take(rx('(?:(?:at|by|@)\\s*)?(\\d{1,2}(?::\\d{2})?\\s?[ap]\\.?m\\.?|\\d{1,2}:\\d{2})'), (m) => { time = readTime(m[1]) ?? undefined; return !!time; });

  // 2. Repeats.
  const setRepeat = (unit: Repeat['unit'], n = 1) => {
    if (n < 1 || n > 999) return false;
    repeat = { unit, n };
    return true;
  };
  if (!repeat) take(rx('every\\s+(\\d{1,3})\\s+(day|week|month|year)s?'), (m) => setRepeat(m[2].toLowerCase() as Repeat['unit'], Number(m[1])));
  if (!repeat) take(rx('(?:quarterly|every quarter)'), () => setRepeat('month', 3));
  if (!repeat) take(rx('(?:daily|every ?day)'), () => setRepeat('day'));
  if (!repeat) take(rx('(?:weekly|every week|a week|per week)'), () => setRepeat('week'));
  if (!repeat) take(rx('(?:monthly|every month|a month|per month)'), () => setRepeat('month'));
  if (!repeat) take(rx('(?:yearly|annually|annual|every year|a year|per year)'), () => setRepeat('year'));
  let everyWeekday = false;
  if (!repeat) {
    const m = text.match(/\severy\s(?=(?:sun|mon|tue|wed|thu|fri|sat))/i);
    if (m) { everyWeekday = true; setRepeat('week'); text = text.replace(m[0], ' '); }
  }

  // 3. Dates, most specific first.
  const { y } = parts(today);
  const full = (yy: string) => (yy.length === 2 ? 2000 + Number(yy) : Number(yy));
  const setDate = (yy: number | undefined, m: number, d: number) => {
    if (yy !== undefined) {
      if (!isValid(yy, m, d)) return false;
      due = make(yy, m, d);
      return true;
    }
    // No year given: the next time that date comes round. Searching ahead also covers 29 Feb.
    for (let k = y; k <= y + 8; k++) {
      if (isValid(k, m, d) && make(k, m, d) >= today) { due = make(k, m, d); return true; }
    }
    return false;
  };
  const monthNo = (s: string) => MONTH_KEYS.indexOf(s.slice(0, 3).toLowerCase()) + 1;
  const date = (body: string, fn: (m: RegExpMatchArray) => boolean) => { if (!due) take(rx(LEAD_IN + body), fn); };
  const ORD = '(\\d{1,2})(?:st|nd|rd|th)?';

  date('(\\d{4})[/.-](\\d{1,2})[/.-](\\d{1,2})', (m) => setDate(+m[1], +m[2], +m[3]));
  date('(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{4}|\\d{2})', (m) => (monthFirst ? setDate(full(m[3]), +m[1], +m[2]) : setDate(full(m[3]), +m[2], +m[1])));
  date('(\\d{1,2})\\.(\\d{1,2})\\.', (m) => setDate(undefined, +m[2], +m[1])); // German "14.1."
  date('(\\d{1,2})/(\\d{1,2})', (m) => (monthFirst ? setDate(undefined, +m[1], +m[2]) : setDate(undefined, +m[2], +m[1])));
  date(`${ORD}\\s+(?:of\\s+)?${MONTH},?\\s+(\\d{4})`, (m) => setDate(+m[3], monthNo(m[2]), +m[1]));
  date(`${MONTH}\\s+${ORD},?\\s+(\\d{4})`, (m) => setDate(+m[3], monthNo(m[1]), +m[2]));
  date(`${MONTH}\\s+(\\d{4})`, (m) => setDate(+m[2], monthNo(m[1]), daysInMonth(+m[2], monthNo(m[1]))));
  date(`${ORD}\\s+(?:of\\s+)?${MONTH}`, (m) => setDate(undefined, monthNo(m[2]), +m[1]));
  date(`${MONTH}\\s+${ORD}`, (m) => setDate(undefined, monthNo(m[1]), +m[2]));
  date('(?:today|tonight)', () => { due = today; return true; });
  date('day after tomorrow', () => { due = addDays(today, 2); return true; });
  date('(?:tomorrow|tmrw|tmr)', () => { due = addDays(today, 1); return true; });
  date('(\\d{1,4})[\\s-]?(d|days?|w|weeks?|wks?|months?|mths?|y|years?|yrs?)(?:\\s+left)?', (m) => {
    const n = +m[1];
    const u = m[2][0].toLowerCase();
    due = u === 'd' ? addDays(today, n) : u === 'w' ? addDays(today, Math.min(n, 5000) * 7)
      : addMonths(today, u === 'y' ? Math.min(n, 100) * 12 : Math.min(n, 1200));
    return true;
  });
  date('next week', () => { due = addDays(today, 7); return true; });
  date('next month', () => { due = addMonths(today, 1); return true; });
  date('next year', () => { due = addMonths(today, 12); return true; });

  const toWeekday = (s: string, minAhead: number) => {
    let ahead = (DAY_KEYS.indexOf(s.slice(0, 3).toLowerCase()) - weekday(today) + 7) % 7;
    if (ahead < minAhead) ahead += 7;
    due = addDays(today, ahead);
    return true;
  };
  date('(?:(next|this)\\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)', (m) => toWeekday(m[2], m[1]?.toLowerCase() === 'next' ? 1 : 0));
  // Short names only when clearly a date, so "sun cream" stays a name.
  if (!due) {
    const short = '(sun|mon|tues?|wed|thur?s?|fri|sat)';
    const re = everyWeekday ? rx(short) : new RegExp(`(?<=\\s)(?:(?:on|by|next|this)\\s+${short}(?=[\\s,.])|${short}(?=\\s$))`, 'i');
    take(re, (m) => toWeekday(m[1] ?? m[2], 0));
  }
  // "on 12", "on the 5th", "12th": the next such day of the month.
  const dayOfMonth = (d: number) => {
    if (d < 1 || d > 31) return false;
    const now = parts(today);
    const ahead = Math.min(d, daysInMonth(now.y, now.m)) >= now.d ? 0 : 1;
    due = addMonths(make(now.y, now.m, 1), ahead, d);
    anchor = d;
    return true;
  };
  if (!due) take(rx('(?:(?:due|renews?|pay|ends?|expires?)\\s+)?(?:on|by)\\s+(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?'), (m) => dayOfMonth(+m[1]));
  if (!due) take(rx('(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)'), (m) => dayOfMonth(+m[1]));

  // 4. What it is, then a bare number as the price where a price makes sense.
  const found = localKind(text, lang) ?? kindOf(text);
  const { shelf } = found;
  // "Vitamin D daily 9pm" is something to take, not a pack that expires.
  const kind = hours || (found.kind === 'medicine' && repeat && time) ? 'other' : found.kind;
  if (!repeat && kind === 'birthday') repeat = { unit: 'year', n: 1 };
  if (amount === undefined && (kind === 'bill' || kind === 'subscription' || kind === 'trial')) {
    // The 365 in "Office 365" is part of the name.
    take(new RegExp(`(?<=\\s)(?<!\\b(?:office|microsoft)\\s)(?:for\\s+)?${NUM}(?=[\\s,.])`, 'i'), setAmount);
  }
  // "Car insurance 8200": a price, unless it could be a year or a policy number.
  if (amount === undefined && kind === 'document') {
    take(rx('(?:for\\s+)?(\\d{3,6})'), (m) => (+m[1] < 1990 || +m[1] > 2099) && setAmount(m));
  }
  if (!repeat && kind === 'subscription') repeat = { unit: 'month', n: 1 };

  let guessed = false;
  // A time without a date means the next time the clock shows it.
  if (!due && time && (!repeat || (repeat as Repeat).unit === 'day')) due = clock && ((hours as Item['hours'])?.until ?? time) <= clock ? addDays(today, 1) : today;
  if (!due && shelf !== undefined) { due = addDays(today, shelf); guessed = true; }
  // "Change filter every 3 months" with no date starts counting from today.
  if (!due && repeat && kind !== 'subscription' && kind !== 'bill' && kind !== 'birthday') {
    const r: Repeat = repeat;
    due = r.unit === 'day' ? addDays(today, r.n) : r.unit === 'week' ? addDays(today, r.n * 7) : addMonths(today, r.n * (r.unit === 'year' ? 12 : 1));
  }
  const monthly = repeat !== undefined && ((repeat as Repeat).unit === 'month' || (repeat as Repeat).unit === 'year');
  anchor = due && monthly ? anchor ?? parts(due).d : undefined;

  const name = text
    .replace(/^[\s,.\-–:]+|[\s,.\-–:]+$/g, '')
    .replace(/(?:\s+(?:on|by|due|expires?|expiring|ends?|ending|renews?|in|for|until|till|every|at|before|use by|best before))+$/i, '')
    .trim();
  return {
    name: name ? name[0].toUpperCase() + name.slice(1) : '',
    kind,
    ...(due && { due }),
    ...(amount !== undefined && { amount }),
    ...(repeat && { repeat }),
    ...(anchor && { anchor }),
    ...(guessed && { guessed }),
    ...(time && { time }),
    ...(hours && { hours }),
  };
}
