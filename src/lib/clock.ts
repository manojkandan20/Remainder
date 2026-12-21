// Times of day are plain "HH:MM" strings on the phone's own clock.
import { parts, type Day } from './dates.ts';

export type Time = string;
export const isTime = (v: unknown): v is Time => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export const makeTime = (h: number, m: number): Time => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
export const timeOf = (now: Date): Time => makeTime(now.getHours(), now.getMinutes());

/** The moment a day and time fall on, on this phone. */
export function at(day: Day, time: Time): Date {
  const { y, m, d } = parts(day);
  const [h, min] = time.split(':').map(Number);
  return new Date(y, m - 1, d, h, min, 0);
}

/** Whole minutes from now, rounded so a countdown never shows "0 min" early. Negative when past. */
export const minutesUntil = (when: Date, now: Date) => Math.ceil((when.getTime() - now.getTime()) / 60_000);

/** "4:30 pm", "4pm", "16:30", "1630" is not a time. Returns null when it cannot be read. */
export function readTime(s: string): Time | null {
  const m = s.trim().toLowerCase().match(/^(\d{1,2})(?:[:.h](\d{2}))?\s*(?:(a|p)\.?\s?m\.?)?$/);
  if (!m || (!m[2] && !m[3])) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (min > 59 || h > 23 || (m[3] && (h < 1 || h > 12))) return null;
  if (m[3] === 'p' && h < 12) h += 12;
  if (m[3] === 'a' && h === 12) h = 0;
  return makeTime(h, min);
}
