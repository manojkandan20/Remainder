import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { getCalendars } from 'expo-localization';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, Share, View } from 'react-native';
import { LANGS } from '@/i18n/index.ts';
import { canLock, unlock } from '@/lib/lock';
import { FREE_LIMIT } from '@/lib/model.ts';
import { sendTest } from '@/lib/notify';
import { usePlus } from '@/lib/plus';
import { useStore } from '@/lib/store';
import { Button, Chip, ErrorText, Heading, s, Switch, Txt, useTheme } from '@/ui/kit';

const HOURS = [7, 8, 9, 12, 18, 20];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'BRL', 'MXN', 'IDR', 'JPY', 'CAD', 'AUD', 'AED', 'NGN'];
const H24 = getCalendars()[0]?.uses24hourClock ?? false;
const clock = (h: number) => (H24 ? `${h}:00` : `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`);

export default function SettingsScreen() {
  const { state, tr, today, permission, exact, askForReminders, askForExact, setSettings, restore, say } = useStore();
  const plus = usePlus();
  const t = useTheme();
  const [error, setError] = useState(false);
  const { digestHour, currency, language } = state.settings;
  const hours = HOURS.includes(digestHour) ? HOURS : [...HOURS, digestHour].sort((a, b) => a - b);
  const currencies = CURRENCIES.includes(currency) ? CURRENCIES : [currency, ...CURRENCIES];

  // Turning the lock on or off always asks for the phone's own lock first.
  const toggleLock = async () => {
    try {
      if (!state.settings.lock && !(await canLock())) { say(tr.t('l_none')); return; }
      if (await unlock(tr.t('l_prompt'))) setSettings({ lock: state.settings.lock ? undefined : true });
    } catch { say(tr.t('l_fail')); }
  };
  const shareList = () => {
    const lines = [...state.items].sort((a, b) => (a.due < b.due ? -1 : 1))
      .map((i) => `${tr.date(i.due, today)}: ${i.name}${i.amount !== undefined ? ` (${tr.money(i.amount)})` : ''}`);
    Share.share({ message: `${tr.t('s_share_t')}\n${lines.join('\n')}` }).catch(() => say(tr.t('s_share_f')));
  };
  const paste = async () => {
    setError(false);
    try { restore(await Clipboard.getStringAsync()); } catch { setError(true); }
  };
  const note = { marginBottom: 12, lineHeight: 23 } as const;

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Heading>{tr.t('s_daily')}</Heading>
      <Txt color={t.soft} style={note}>{tr.t('s_daily_n')}</Txt>
      <View accessibilityRole="radiogroup" accessibilityLabel={tr.t('s_daily')} style={s.wrap}>{hours.map((h) => <Chip key={h} pick="one" label={clock(h)} on={h === digestHour} onPress={() => setSettings({ digestHour: h })} />)}</View>
      <View style={{ marginTop: 14 }}>
        {permission === 'granted' && <Button quiet icon="bell" label={tr.t('s_test')} onPress={() => { sendTest(tr).catch(() => say(tr.t('s_test_f'))); }} />}
        {permission === 'ask' && <Button icon="bell" label={tr.t('rem_on')} onPress={() => { askForReminders().catch(() => say(tr.t('rem_fail'))); }} />}
        {permission === 'blocked' && <Button icon="bell-off" label={tr.t('rem_allow')} onPress={() => { Linking.openSettings(); }} />}
      </View>

      {permission === 'granted' && !exact && (
        <>
          <Heading>{tr.t('s_timed')}</Heading>
          <Txt color={t.soft} style={note}>{tr.t('s_exact_n')}</Txt>
          <Button quiet icon="clock" label={tr.t('s_exact_b')} onPress={() => { askForExact().catch(() => { Linking.openSettings(); }); }} />
        </>
      )}

      <Heading>{tr.t('s_secure')}</Heading>
      <Switch label={tr.t('l_lock')} note={tr.t('l_lock_n')} on={!!state.settings.lock} onPress={toggleLock} />
      <Switch label={tr.t('l_hide')} note={tr.t('l_hide_n')} on={!!state.settings.hide} onPress={() => setSettings({ hide: state.settings.hide ? undefined : true })} />

      <Heading>{tr.t('s_lang')}</Heading>
      <View accessibilityRole="radiogroup" accessibilityLabel={tr.t('s_lang')} style={s.wrap}>
        <Chip pick="one" label={tr.t('s_lang_phone')} on={!language} onPress={() => setSettings({ language: undefined })} />
        {LANGS.map((l) => <Chip key={l.code} pick="one" label={l.name} on={l.code === language} onPress={() => setSettings({ language: l.code })} />)}
      </View>

      <Heading>{tr.t('s_currency')}</Heading>
      <View accessibilityRole="radiogroup" accessibilityLabel={tr.t('s_currency')} style={s.wrap}>{currencies.map((c) => <Chip key={c} pick="one" label={c} on={c === currency} onPress={() => setSettings({ currency: c })} />)}</View>

      <Heading>Before Plus</Heading>
      <Txt color={t.soft} style={note}>{plus.active ? tr.t('s_plus_on') : tr.t('s_plus_free', { n: state.items.length, m: FREE_LIMIT })}</Txt>
      <Button quiet label={tr.t(plus.active ? 's_plus_view' : 's_plus_see')} onPress={() => router.push('/plus')} />

      <Heading>{tr.t('s_share')}</Heading>
      <View style={{ gap: 12 }}>
        <Button quiet icon="share-2" label={tr.t('s_share_b')} disabled={!state.items.length} onPress={shareList} />
        <Button quiet icon="copy" label={tr.t('s_copy')} onPress={() => { Clipboard.setStringAsync(JSON.stringify(state)).then(() => say(tr.t('s_copied'))).catch(() => say(tr.t('s_copy_f'))); }} />
        <Button quiet icon="rotate-ccw" label={tr.t('s_restore')} onPress={paste} />
        <Txt size={15} color={t.soft} style={{ lineHeight: 21 }}>{tr.t('s_restore_n')}</Txt>
        {error && <ErrorText>{tr.t('s_restore_f')}</ErrorText>}
      </View>

      <Heading>{tr.t('s_privacy')}</Heading>
      <Txt color={t.soft} style={{ lineHeight: 23 }}>{tr.t('s_privacy_n')}</Txt>
      <Txt size={15} color={t.soft} style={{ marginTop: 28, textAlign: 'center' }}>{`Before ${Constants.expoConfig?.version ?? ''}`}</Txt>
    </ScrollView>
  );
}
