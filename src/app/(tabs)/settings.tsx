import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, Share, View } from 'react-native';
import { formatDay } from '@/lib/dates.ts';
import { FREE_LIMIT, formatMoney } from '@/lib/model.ts';
import { sendTest } from '@/lib/notify';
import { usePlus } from '@/lib/plus';
import { useStore } from '@/lib/store';
import { Button, Chip, ErrorText, Heading, s, Txt, useTheme } from '@/ui/kit';

const HOURS = [7, 8, 9, 12, 18, 20];
const CURRENCIES = ['₹', '$', '€', '£'];
const clock = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;

export default function SettingsScreen() {
  const { state, today, permission, askForReminders, setSettings, restore, say } = useStore();
  const plus = usePlus();
  const t = useTheme();
  const [error, setError] = useState<string | null>(null);
  const { digestHour, currency } = state.settings;
  const hours = HOURS.includes(digestHour) ? HOURS : [...HOURS, digestHour].sort((a, b) => a - b);
  const currencies = CURRENCIES.includes(currency) ? CURRENCIES : [currency, ...CURRENCIES];

  const shareList = () => {
    const lines = [...state.items].sort((a, b) => (a.due < b.due ? -1 : 1))
      .map((i) => `${formatDay(i.due, today)}: ${i.name}${i.amount !== undefined ? ` (${formatMoney(i.amount, currency)})` : ''}`);
    Share.share({ message: `Coming up\n${lines.join('\n')}` }).catch(() => say('Sharing did not open. Try again.'));
  };
  const paste = async () => {
    setError(null);
    try { restore(await Clipboard.getStringAsync()); } catch (e) { setError((e as Error).message); }
  };
  const note = { marginBottom: 12, lineHeight: 23 } as const;

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Heading>Daily reminder</Heading>
      <Txt color={t.soft} style={note}>One message at this time, only on days when something needs you. Your phone may deliver it a few minutes late.</Txt>
      <View accessibilityRole="radiogroup" accessibilityLabel="Reminder time" style={s.wrap}>{hours.map((h) => <Chip key={h} pick="one" label={clock(h)} on={h === digestHour} onPress={() => setSettings({ digestHour: h })} />)}</View>
      <View style={{ marginTop: 14 }}>
        {permission === 'granted' && <Button quiet icon="bell" label="Send a test reminder" onPress={() => { sendTest().catch(() => say('The test reminder could not be sent. Try again.')); }} />}
        {permission === 'ask' && <Button icon="bell" label="Turn on reminders" onPress={() => { askForReminders().catch(() => say('Reminders could not be turned on. Try again.')); }} />}
        {permission === 'blocked' && <Button icon="bell-off" label="Allow notifications in phone settings" onPress={() => { Linking.openSettings(); }} />}
      </View>

      <Heading>Currency</Heading>
      <View accessibilityRole="radiogroup" accessibilityLabel="Currency" style={s.wrap}>{currencies.map((c) => <Chip key={c} pick="one" label={c} on={c === currency} onPress={() => setSettings({ currency: c })} />)}</View>

      <Heading>Before Plus</Heading>
      <Txt color={t.soft} style={note}>{plus.active ? 'On. No item limit.' : `Free plan: ${state.items.length} of ${FREE_LIMIT} items used.`}</Txt>
      <Button quiet label={plus.active ? 'View Plus' : 'See what Plus adds'} onPress={() => router.push('/plus')} />

      <Heading>Share and back up</Heading>
      <View style={{ gap: 12 }}>
        <Button quiet icon="share-2" label="Share my list" disabled={!state.items.length} onPress={shareList} />
        <Button quiet icon="copy" label="Copy a backup" onPress={() => { Clipboard.setStringAsync(JSON.stringify(state)).then(() => say('Backup copied. Paste it somewhere safe.')).catch(() => say('The backup could not be copied. Try again.')); }} />
        <Button quiet icon="rotate-ccw" label="Restore a copied backup" onPress={paste} />
        <Txt size={15} color={t.soft} style={{ lineHeight: 21 }}>Restoring replaces the list on this phone. You can undo it straight after.</Txt>
        {error && <ErrorText>{error}</ErrorText>}
      </View>

      <Heading>Privacy</Heading>
      <Txt color={t.soft} style={{ lineHeight: 23 }}>Your list stays on this phone. There is no account, no ads and no tracking. If you delete the app or lose the phone, the list may go with it unless you saved a backup.</Txt>
    </ScrollView>
  );
}
