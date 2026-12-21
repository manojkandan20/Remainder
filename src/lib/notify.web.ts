// The web build is only a preview; browsers cannot schedule reminders ahead of time.
import type { Tr } from '../i18n/index.ts';
import type { Day } from './dates.ts';
import type { Item } from './model.ts';

export type Permission = 'granted' | 'ask' | 'blocked';
export const getPermission = async (): Promise<Permission> => 'granted';
export const askPermission = async (_tr: Tr): Promise<Permission> => 'granted';
export const syncReminders = async (_items: Item[], _hour: number, _tr: Tr, _hide?: boolean) => {};
export const sendTest = async (_tr: Tr) => {};
export type Tap = { action: 'done' | 'hour' | 'day'; id: string; due: Day };
export const onTap = (_fn: (tap: Tap) => void) => () => {};
export const getExact = async () => true;
export const askExact = async () => true;
