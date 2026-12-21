import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Key } from '@/i18n/index.ts';
import { findIdea, ideaItem } from '@/lib/ideas.ts';
import { cancelLink } from '@/lib/cancel.ts';
import { readTime, timeOf } from '@/lib/clock.ts';
import { addDays, addMonths, parts, type Day } from '@/lib/dates.ts';
import { advance, EARLY, earlyOf, FREE_LIMIT, KIND_ORDER, KINDS, leadsOf, type Item, type Kind, type Repeat } from '@/lib/model.ts';
import { parse, readNumber } from '@/lib/parse.ts';
import { usePlus } from '@/lib/plus';
import { MONTH_FIRST, newId, useStore } from '@/lib/store';
import { Calendar } from '@/ui/Calendar';
import { Button, Chip, ErrorText, F, Heading, s, Txt, useTheme } from '@/ui/kit';

const REPEATS: (Repeat | undefined)[] = [undefined, { unit: 'day', n: 1 }, { unit: 'week', n: 1 }, { unit: 'month', n: 1 }, { unit: 'month', n: 3 }, { unit: 'month', n: 6 }, { unit: 'year', n: 1 }];
const TIMES = ['08:00', '13:00', '18:00', '21:00'];
const HOURS = [1, 2, 3, 4, 6];
const LEADS = [0, 1, 2, 3, 7, 14, 30, 60];
const same = (a?: Repeat, b?: Repeat) => a?.unit === b?.unit && a?.n === b?.n;
type Field = 'name' | 'due' | 'time' | 'until' | 'amount' | 'note';

export default function EditItem() {
  const { id, text, renew, idea } = useLocalSearchParams<{ id: string; text?: string; renew?: string; idea?: string }>();
  const { state, tr, today, act, saveItem, removeItem, say } = useStore();
  const plus = usePlus();
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const header = useHeaderHeight();
  const existing = state.items.find((i) => i.id === id);
  const isNew = id === 'new';
  const renewing = renew === '1' && !!existing;

  const [start] = useState<Partial<Item> & { name: string; kind: Kind }>(() => {
    const picked = findIdea(idea);
    return existing ?? (picked ? ideaItem(picked, tr.idea(picked.id), today) : parse(text ?? '', today, { lang: tr.lang, monthFirst: MONTH_FIRST, clock: timeOf(new Date()) }));
  });
  const [name, setName] = useState(start.name);
  const [kind, setKind] = useState<Kind>(start.kind);
  // A yearly document is most likely renewed for another year, so offer that.
  const [due, setDue] = useState<Day | undefined>(() => (renewing && start.due && start.repeat ? advance(start.due, start.repeat, start.anchor) : start.due));
  const [amount, setAmount] = useState(start.amount === undefined ? '' : String(start.amount));
  const [repeat, setRepeat] = useState<Repeat | undefined>(start.repeat);
  const [leads, setLeads] = useState<number[] | undefined>(start.leads);
  const [time, setTime] = useState(start.time ? tr.clock(start.time) : '');
  const [early, setEarly] = useState<number | undefined>(start.early);
  const [hours, setHours] = useState<number | undefined>(start.hours?.n);
  const [until, setUntil] = useState(tr.clock(start.hours?.until ?? '21:00'));
  const [note, setNote] = useState(start.note ?? '');
  const [error, setError] = useState<{ field: Field; text: Key } | null>(null);
  const [focus, setFocus] = useState<Field | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const top = useRef<Record<Field, number>>({ name: 0, due: 0, time: 0, until: 0, amount: 0, note: 0 });

  const box = (f: Field) => ({
    minHeight: 54, borderRadius: 14, backgroundColor: t.card, color: t.ink, fontFamily: F.body, fontSize: 18, paddingHorizontal: 14,
    borderWidth: focus === f || error?.field === f ? 2.5 : 1.5, borderColor: error?.field === f ? t.alert : focus === f ? t.ink : t.edge,
  } as const);
  const at = time.trim() ? readTime(time) : undefined;
  const habit = !!at && hours !== undefined;
  const cancel = kind === 'subscription' || kind === 'trial' ? cancelLink(name.trim()) : null;
  const shownLeads = leadsOf({ kind, leads });
  const repeats = REPEATS.some((r) => same(r, repeat)) ? REPEATS : [...REPEATS, repeat];

  const fail = (field: Field, message: Key) => {
    setError({ field, text: message });
    scroll.current?.scrollTo({ y: Math.max(0, top.current[field] - 10), animated: true });
  };
  const save = () => {
    const value = amount.trim() === '' ? undefined : readNumber(amount);
    if (!name.trim()) return fail('name', 'e_name');
    if (!due) return fail('due', 'e_date');
    if (renewing && due === start.due) return fail('due', 'e_new');
    if (at === null) return fail('time', 'e_time');
    const end = habit ? readTime(until) : undefined;
    if (habit && (!end || end <= at)) return fail('until', 'e_until');
    if (value !== undefined && (!Number.isFinite(value) || value < 0 || value > 1e9)) return fail('amount', 'e_amount');
    if (isNew && !plus.active && state.items.length >= FREE_LIMIT) { router.push('/plus'); return; }
    const every: Repeat | undefined = habit ? { unit: 'day', n: 1 } : repeat;
    const monthly = every?.unit === 'month' || every?.unit === 'year';
    // A bill moved from 31 Jan to 28 Feb still belongs to the 31st, unless the date was changed by hand.
    const anchor = !monthly ? undefined : due === start.due && start.anchor ? start.anchor : parts(due).d;
    const renewed = KINDS.document.actions.find((a) => a.next === 'redate');
    if (renewing && renewed) act(id, renewed);
    saveItem({
      id: existing?.id ?? newId(), created: existing?.created ?? today,
      name: name.trim(), kind, due, amount: value, repeat: every, anchor, leads,
      time: at, early: at && !habit ? early : undefined, hours: habit && end ? { n: hours, until: end } : undefined, note: note.trim() || undefined,
      ...(existing && due === existing.due && at === existing.time && { snooze: existing.snooze, again: existing.again }),
      guessed: start.guessed && due === start.due ? true : undefined,
    });
    say(tr.t(renewing ? 'renewed' : 'saved', { name: name.trim(), date: tr.date(due, today) }));
    router.back();
  };

  if (!isNew && !existing) {
    return <View style={[s.page, { paddingTop: 20, gap: 16 }]}><Txt>{tr.t('gone')}</Txt><Button label={tr.t('back')} onPress={() => router.dismissTo('/')} /></View>;
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }} keyboardVerticalOffset={header}>
      <Stack.Screen options={{ title: tr.t(isNew ? 'f_new' : renewing ? 'f_renew' : 'f_edit') }} />
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
        <View onLayout={(e) => { top.current.name = e.nativeEvent.layout.y; }}>
          <Heading>{tr.t('f_name')}</Heading>
          <TextInput value={name} onChangeText={(v) => { setName(v); setError(null); }} onFocus={() => setFocus('name')} onBlur={() => setFocus(null)} maxLength={80} style={box('name')} accessibilityLabel={tr.t('f_name')} placeholder={tr.t('f_name_eg')} placeholderTextColor={t.soft} />
          {error?.field === 'name' && <ErrorText>{tr.t(error.text)}</ErrorText>}
        </View>

        <View onLayout={(e) => { top.current.due = e.nativeEvent.layout.y; }}>
          <Heading>{due ? `${tr.date(due, today)}, ${tr.relative(due, today)}` : tr.t('f_when')}</Heading>
          {error?.field === 'due' && <View style={{ marginBottom: 10 }}><ErrorText>{tr.t(error.text)}</ErrorText></View>}
          <Calendar value={due} today={today} onChange={(d) => { setDue(d); setError(null); }} />
          <View style={[s.wrap, { marginTop: 12 }]}>
            {([['c_tomorrow', addDays(today, 1)], ['c_week', addDays(today, 7)], ['c_month', addMonths(today, 1)], ['c_year', addMonths(today, 12)]] as const)
              .map(([label, d]) => <Chip key={label} label={tr.t(label)} onPress={() => { setDue(d); setError(null); }} />)}
          </View>
        </View>

        <View onLayout={(e) => { top.current.time = e.nativeEvent.layout.y; }}>
          <Heading>{tr.t('f_time')}</Heading>
          <TextInput value={time} onChangeText={(v) => { setTime(v); setError(null); }} onFocus={() => setFocus('time')} onBlur={() => setFocus(null)} maxLength={10} autoCapitalize="none" style={box('time')} accessibilityLabel={tr.t('f_time')} placeholder={tr.clock('16:30')} placeholderTextColor={t.soft} />
          {error?.field === 'time' ? <ErrorText>{tr.t('e_time', { a: tr.clock('16:30') })}</ErrorText> : !at && <Txt size={15} color={t.soft} style={{ marginTop: 8 }}>{tr.t('f_time_n')}</Txt>}
          <View style={[s.wrap, { marginTop: 12 }]}>{TIMES.map((v) => <Chip key={v} label={tr.clock(v)} onPress={() => { setTime(tr.clock(v)); setError(null); }} />)}</View>
          {at && (
            <>
              <Heading>{tr.t('f_hours')}</Heading>
              <View accessibilityRole="radiogroup" accessibilityLabel={tr.t('f_hours')} style={s.wrap}>
                {[undefined, ...HOURS, ...(start.hours && !HOURS.includes(start.hours.n) ? [start.hours.n] : [])].map((n) => (
                  <Chip key={n ?? 0} pick="one" label={n ? tr.t('f_each', { n }) : tr.t('f_once')} on={n === hours} onPress={() => { setHours(n); setError(null); }} />
                ))}
              </View>
            </>
          )}
          {habit && (
            <View onLayout={(e) => { top.current.until = top.current.time + e.nativeEvent.layout.y; }}>
              <Heading>{tr.t('f_until')}</Heading>
              <TextInput value={until} onChangeText={(v) => { setUntil(v); setError(null); }} onFocus={() => setFocus('until')} onBlur={() => setFocus(null)} maxLength={10} autoCapitalize="none" style={box('until')} accessibilityLabel={tr.t('f_until')} placeholder={tr.clock('21:00')} placeholderTextColor={t.soft} />
              {error?.field === 'until' && <ErrorText>{tr.t(error.text)}</ErrorText>}
            </View>
          )}
          {at && !habit && (
            <>
              <Heading>{tr.t('f_early')}</Heading>
              <View accessibilityRole="radiogroup" accessibilityLabel={tr.t('f_early')} style={s.wrap}>
                {EARLY.map((n) => <Chip key={n} pick="one" label={tr.early(n)} on={n === earlyOf({ early, kind, repeat })} onPress={() => setEarly(n)} />)}
              </View>
            </>
          )}
        </View>

        <Heading>{tr.t('f_kind')}</Heading>
        <View accessibilityRole="radiogroup" accessibilityLabel={tr.t('f_kind')} style={s.wrap}>{KIND_ORDER.map((k) => <Chip key={k} pick="one" label={tr.t(`k_${k}`)} on={k === kind} onPress={() => setKind(k)} />)}</View>

        <View onLayout={(e) => { top.current.amount = e.nativeEvent.layout.y; }}>
          <Heading>{tr.t('f_amount', { c: state.settings.currency })}</Heading>
          <TextInput value={amount} onChangeText={(v) => { setAmount(v); setError(null); }} onFocus={() => setFocus('amount')} onBlur={() => setFocus(null)} keyboardType="decimal-pad" maxLength={14} style={box('amount')} accessibilityLabel={tr.t('f_amount', { c: state.settings.currency })} />
          {error?.field === 'amount' && <ErrorText>{tr.t(error.text)}</ErrorText>}
        </View>

        {!habit && <Heading>{tr.t('f_repeat')}</Heading>}
        {!habit && <View accessibilityRole="radiogroup" accessibilityLabel={tr.t('f_repeat')} style={s.wrap}>{repeats.map((r) => <Chip key={tr.repeat(r)} pick="one" label={tr.repeat(r)} on={same(r, repeat)} onPress={() => setRepeat(r)} />)}</View>}

        {!habit && <Heading>{tr.t('f_remind')}</Heading>}
        {habit ? null : plus.active ? (
          <>
            <View style={s.wrap}>
              {LEADS.map((n) => {
                const on = shownLeads.includes(n);
                return <Chip key={n} pick="many" label={tr.lead(n)} on={on} onPress={() => setLeads(on ? shownLeads.filter((x) => x !== n) : [...shownLeads, n].sort((a, b) => b - a))} />;
              })}
            </View>
            {shownLeads.length === 0 && <Txt color={t.soft} style={{ marginTop: 10 }}>{tr.t('f_no_lead')}</Txt>}
          </>
        ) : (
          <View style={{ gap: 12 }}>
            <Txt color={t.soft}>{shownLeads.map(tr.lead).join(', ')}</Txt>
            <Button quiet label={tr.t('f_plus')} onPress={() => router.push('/plus')} />
          </View>
        )}

        <Heading>{tr.t('f_note')}</Heading>
        <TextInput multiline value={note} onChangeText={setNote} onFocus={() => setFocus('note')} onBlur={() => setFocus(null)} maxLength={500} style={[box('note'), { minHeight: 90, paddingVertical: 14, textAlignVertical: 'top' }]} accessibilityLabel={tr.t('f_note')} placeholder={tr.t('f_note_eg')} placeholderTextColor={t.soft} />

        {!isNew && cancel && <Button quiet icon="external-link" label={tr.t(cancel.known ? 'x_page' : 'x_find')} style={{ marginTop: 28 }} onPress={() => { Linking.openURL(cancel.url).catch(() => say(tr.t('x_link_f'))); }} />}
        {!isNew && <Button quiet icon="trash-2" label={tr.t('f_delete')} style={{ marginTop: 36 }} onPress={() => { removeItem(id); router.back(); }} />}
      </ScrollView>
      <View style={{ padding: 16, paddingBottom: inset.bottom + 12, backgroundColor: t.card }}>
        <Button label={tr.t(renewing ? 'f_save_new' : 'f_save')} onPress={save} style={{ justifyContent: 'center' }} />
      </View>
    </KeyboardAvoidingView>
  );
}
