// Ready-made everyday reminders. Names in every language are in i18n/ideas.ts.
// An idea without `first` needs a date only the person knows, so the form asks for it.
import type { IdeaId } from '../i18n/ideas.ts';
import { addDays, addMonths, parts, weekday, type Day } from './dates.ts';
import type { Item, Kind, Repeat } from './model.ts';

export type Idea = { id: IdeaId; kind: Kind; repeat?: Repeat; time?: string; hours?: Item['hours']; first?: 'today' | 'next' | 'sunday' };
export type Group = 'health' | 'money' | 'home' | 'family' | 'vehicle' | 'papers';

const day: Repeat = { unit: 'day', n: 1 };
const week: Repeat = { unit: 'week', n: 1 };
const months = (n: number): Repeat => ({ unit: 'month', n });
const year: Repeat = { unit: 'year', n: 1 };

// `first`: today, one period from now ('next', for things probably done recently), or the coming Sunday.
export const IDEAS: Record<Group, Idea[]> = {
  health: [
    { id: 'water', kind: 'other', repeat: day, time: '09:00', hours: { n: 2, until: '21:00' }, first: 'today' },
    { id: 'pills', kind: 'other', repeat: day, time: '09:00', first: 'today' },
    { id: 'exercise', kind: 'other', repeat: day, time: '07:00', first: 'today' },
    { id: 'stretch', kind: 'other', repeat: day, time: '10:00', hours: { n: 1, until: '18:00' }, first: 'today' },
    { id: 'sleep', kind: 'other', repeat: day, time: '22:30', first: 'today' },
    { id: 'doctor', kind: 'other' },
    { id: 'dental', kind: 'other', repeat: months(6), first: 'next' },
    { id: 'checkup', kind: 'other', repeat: year, first: 'next' },
  ],
  money: [
    { id: 'rent', kind: 'bill', repeat: months(1) },
    { id: 'electricity', kind: 'bill', repeat: months(1) },
    { id: 'card', kind: 'bill', repeat: months(1) },
    { id: 'loan', kind: 'bill', repeat: months(1) },
    { id: 'recharge', kind: 'bill', repeat: { unit: 'day', n: 28 } },
    { id: 'internet', kind: 'bill', repeat: months(1) },
    { id: 'tax', kind: 'bill', repeat: year },
  ],
  home: [
    { id: 'gas', kind: 'home', repeat: months(2), first: 'next' },
    { id: 'bins', kind: 'home', repeat: week },
    { id: 'plants', kind: 'home', repeat: { unit: 'day', n: 3 }, first: 'today' },
    { id: 'sheets', kind: 'home', repeat: week, first: 'sunday' },
    { id: 'filter', kind: 'home', repeat: months(3), first: 'next' },
    { id: 'aircon', kind: 'home', repeat: months(6), first: 'next' },
    { id: 'groceries', kind: 'home', repeat: week, first: 'sunday' },
  ],
  family: [
    { id: 'birthday', kind: 'birthday', repeat: year },
    { id: 'anniversary', kind: 'birthday', repeat: year },
    { id: 'parents', kind: 'other', repeat: week, time: '18:00', first: 'sunday' },
    { id: 'school', kind: 'bill', repeat: months(3) },
    { id: 'vaccine', kind: 'other' },
    { id: 'pet', kind: 'other', repeat: year },
  ],
  vehicle: [
    { id: 'service', kind: 'home', repeat: months(6), first: 'next' },
    { id: 'carinsurance', kind: 'document', repeat: year },
    { id: 'pollution', kind: 'document', repeat: months(6) },
    { id: 'tyres', kind: 'home', repeat: months(1), first: 'next' },
  ],
  papers: [
    { id: 'passport', kind: 'document' },
    { id: 'licence', kind: 'document' },
    { id: 'health', kind: 'document', repeat: year },
    { id: 'idcard', kind: 'document' },
  ],
};
export const GROUPS = Object.keys(IDEAS) as Group[];
export const findIdea = (id: string | undefined): Idea | undefined => GROUPS.flatMap((g) => IDEAS[g]).find((i) => i.id === id);

/** The form's starting values for an idea. */
export function ideaItem(idea: Idea, name: string, today: Day): Partial<Item> & { name: string; kind: Kind } {
  const { kind, repeat, time, hours, first } = idea;
  const due = first === 'today' ? today
    : first === 'sunday' ? addDays(today, (7 - weekday(today)) % 7)
    : first === 'next' && repeat ? addMonths(today, repeat.unit === 'year' ? repeat.n * 12 : repeat.n)
    : undefined;
  return { name, kind, repeat, time, hours, due, ...(due && repeat && (repeat.unit === 'month' || repeat.unit === 'year') && { anchor: parts(due).d }) };
}
