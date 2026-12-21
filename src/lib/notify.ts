/* eslint-disable import/namespace -- the enums exist (TypeScript checks them); the lint plugin cannot follow this package's re-exports */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { localDay } from './dates.ts';
import type { Tr } from '../i18n/index.ts';
import { digestTime, MAX_DIGESTS, planAlerts, planDigests, quickAction } from './digest.ts';
import { isDay, type Day } from './dates.ts';
import type { Item } from './model.ts';

export type Permission = 'granted' | 'ask' | 'blocked';
const CHANNEL = 'daily';
const TIMED = 'timed';
// iOS keeps 64 in total, so timed alerts and daily reminders share its room.
const MAX_ALERTS = Platform.OS === 'ios' ? 30 : 150;

Notifications.setNotificationHandler({
  handleNotification: async (n) => ({ shouldPlaySound: n.request.content.data?.timed === true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

async function ensureChannel(tr: Tr) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: tr.t('s_daily'),
    importance: Notifications.AndroidImportance.HIGH,
  });
  await Notifications.setNotificationChannelAsync(TIMED, { name: tr.t('s_timed'), importance: Notifications.AndroidImportance.HIGH });
}

/** Buttons under a notification: finish it if one tap can, and put it off. */
async function category(item: Item, timed: boolean, tr: Tr, made: Set<string>): Promise<string> {
  const quick = quickAction(item);
  const id = `before_${quick?.id ?? 'none'}_${timed ? 'hour' : 'day'}`;
  if (!made.has(id)) {
    made.add(id);
    await Notifications.setNotificationCategoryAsync(id, [
      ...(quick ? [{ identifier: 'done', buttonTitle: tr.t(quick.label) }] : []),
      { identifier: timed ? 'hour' : 'day', buttonTitle: tr.t(timed ? 'z_hour_b' : 'z_day_b') },
    ]);
  }
  return id;
}

export type Tap = { action: 'done' | 'hour' | 'day'; id: string; due: Day };
let lastTap = '';
/** Reports button taps, including the one that started the app. Each tap is reported once. */
export function onTap(fn: (tap: Tap) => void): () => void {
  const handle = (r: Notifications.NotificationResponse | null) => {
    if (!r) return;
    const { identifier, content } = r.notification.request;
    const key = `${identifier}/${r.notification.date}/${r.actionIdentifier}`;
    if (key === lastTap) return;
    lastTap = key;
    Notifications.clearLastNotificationResponse();
    const { id, due } = content.data ?? {};
    const action = r.actionIdentifier;
    if (typeof id !== 'string' || !isDay(due) || (action !== 'done' && action !== 'hour' && action !== 'day')) return;
    Notifications.dismissNotificationAsync(identifier).catch(() => {});
    fn({ action, id, due });
  };
  handle(Notifications.getLastNotificationResponse());
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}

/** Android 12 and later may delay timed alerts unless exact alarms are allowed. */
export const getExact = async () => (Platform.OS === 'android' ? (await Notifications.getExactAlarmPermissionsAsync()).granted : true);
export const askExact = async () => (Platform.OS === 'android' ? (await Notifications.requestExactAlarmPermissionsAsync()).granted : true);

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

export function syncReminders(items: Item[], hour: number, tr: Tr, hide = false): Promise<void> {
  const ticket = ++latest;
  queue = queue.then(async () => {
    if (ticket !== latest) return;
    if ((await getPermission()) !== 'granted') return;
    await ensureChannel(tr);
    const now = new Date();
    const alerts = planAlerts(items, now, tr, MAX_ALERTS);
    const plan = planDigests(items, now, localDay(now), hour, tr, Platform.OS === 'ios' ? MAX_DIGESTS - alerts.length : MAX_DIGESTS);
    const made = new Set<string>();
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const a of alerts) {
      if (ticket !== latest) return;
      await Notifications.scheduleNotificationAsync({
        content: hide ? { title: 'Before', body: tr.t('d_hidden'), sound: true, data: { timed: true } } : { title: a.title, body: a.body, sound: true, categoryIdentifier: await category(a.item, true, tr, made), data: { id: a.item.id, due: a.due, timed: true } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.when, channelId: TIMED },
      });
    }
    for (const d of plan) {
      if (ticket !== latest) return; // A newer list is waiting and will start from a clean slate.
      await Notifications.scheduleNotificationAsync({
        content: hide ? { title: 'Before', body: tr.t('d_hidden') } : { title: d.title, body: d.body, ...(d.only && { categoryIdentifier: await category(d.only.item, false, tr, made), data: { id: d.only.item.id, due: d.only.due } }) },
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
