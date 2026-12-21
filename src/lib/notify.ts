/* eslint-disable import/namespace -- the enums exist (TypeScript checks them); the lint plugin cannot follow this package's re-exports */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { localDay } from './dates.ts';
import type { Tr } from '../i18n/index.ts';
import { digestTime, planDigests } from './digest.ts';
import type { Item } from './model.ts';

export type Permission = 'granted' | 'ask' | 'blocked';
const CHANNEL = 'daily';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

async function ensureChannel(tr: Tr) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: tr.t('s_daily'),
    importance: Notifications.AndroidImportance.HIGH,
  });
}

const read = (p: Notifications.NotificationPermissionsStatus): Permission =>
  p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL ? 'granted' : p.canAskAgain ? 'ask' : 'blocked';

export const getPermission = async () => read(await Notifications.getPermissionsAsync());
export async function askPermission(tr: Tr): Promise<Permission> {
  await ensureChannel(tr);
  return read(await Notifications.requestPermissionsAsync());
}

// Runs one at a time: two overlapping cancel-then-schedule passes could leave duplicates.
let queue: Promise<void> = Promise.resolve();
let latest = 0;

export function syncReminders(items: Item[], hour: number, tr: Tr): Promise<void> {
  const ticket = ++latest;
  queue = queue.then(async () => {
    if (ticket !== latest) return;
    if ((await getPermission()) !== 'granted') return;
    await ensureChannel(tr);
    const now = new Date();
    const plan = planDigests(items, now, localDay(now), hour, tr);
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const d of plan) {
      if (ticket !== latest) return; // A newer list is waiting and will start from a clean slate.
      await Notifications.scheduleNotificationAsync({
        content: { title: d.title, body: d.body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: digestTime(d.day, hour), channelId: CHANNEL },
      });
    }
  }).catch((e) => console.warn('Could not schedule reminders', e));
  return queue;
}

/** Shows a sample straight away, so people can see that reminders reach them. */
export async function sendTest(tr: Tr) {
  await ensureChannel(tr);
  await Notifications.scheduleNotificationAsync({
    content: { title: tr.t('s_test_t'), body: tr.t('s_test_b') },
    trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null,
  });
}
