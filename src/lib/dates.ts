// Calendar days are plain "YYYY-MM-DD" strings. Arithmetic happens in UTC, so
// daylight-saving changes can never move an item to the wrong day.
export type Day = string;

const MS = 86_400_000;
const pad = (n: number, w = 2) => String(n).padStart(w, '0');

export const make = (y: number, m: number, d: number): Day => `${pad(y, 4)}-${pad(m)}-${pad(d)}`;
export const parts = (day: Day) => {
  const [y, m, d] = day.split('-').map(Number);
  return { y, m, d };
};
const utc = (day: Day) => {
  const { y, m, d } = parts(day);
  return Date.UTC(y, m - 1, d);
};
const fromUtc = (t: number): Day => {
  const d = new Date(t);
  return make(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

export const localDay = (now: Date): Day => make(now.getFullYear(), now.getMonth() + 1, now.getDate());
export const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export const isValid = (y: number, m: number, d: number) =>
  y >= 1900 && y <= 2199 && m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
export const isDay = (v: unknown): v is Day => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const { y, m, d } = parts(v);
  return isValid(y, m, d);
};
export const addDays = (day: Day, n: number): Day => fromUtc(utc(day) + n * MS);
export const diffDays = (from: Day, to: Day) => Math.round((utc(to) - utc(from)) / MS);
/** 0 = Sunday … 6 = Saturday */
export const weekday = (day: Day) => new Date(utc(day)).getUTCDay();

/** `anchor` keeps a "31st" bill on the 31st after passing through February. */
export function addMonths(day: Day, n: number, anchor = parts(day).d): Day {
  const { y, m } = parts(day);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return make(ny, nm, Math.min(anchor, daysInMonth(ny, nm)));
}
