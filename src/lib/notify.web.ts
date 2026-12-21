// The web build is only a preview; browsers cannot schedule reminders ahead of time.
import type { Item } from './model.ts';

export type Permission = 'granted' | 'ask' | 'blocked';
export const getPermission = async (): Promise<Permission> => 'granted';
export const askPermission = async (): Promise<Permission> => 'granted';
export const syncReminders = async (_items: Item[], _hour: number) => {};
export const sendTest = async () => {};
