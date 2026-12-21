import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, addMonths, formatDay, parts, relative, type Day } from '@/lib/dates.ts';
import { advance, FREE_LIMIT, KIND_ORDER, KINDS, leadsOf, repeatLabel, type Item, type Kind, type Repeat } from '@/lib/model.ts';
import { parse } from '@/lib/parse.ts';
import { usePlus } from '@/lib/plus';
import { MONTH_FIRST, newId, useStore } from '@/lib/store';
import { Calendar } from '@/ui/Calendar';
import { Button, Chip, ErrorText, F, Heading, s, Txt, useTheme } from '@/ui/kit';

const REPEATS: (Repeat | undefined)[] = [undefined, { unit: 'week', n: 1 }, { unit: 'month', n: 1 }, { unit: 'month', n: 3 }, { unit: 'month', n: 6 }, { unit: 'year', n: 1 }];
const LEADS = [0, 1, 2, 3, 7, 14, 30, 60];
const leadLabel = (n: number) => (n === 0 ? 'On the day' : n === 1 ? '1 day before' : `${n} days before`);
const same = (a?: Repeat, b?: Repeat) => a?.unit === b?.unit && a?.n === b?.n;
type Field = 'name' | 'due' | 'amount';

export default function EditItem() {
  const { id, text, renew } = useLocalSearchParams<{ id: string; text?: string; renew?: string }>();
  const { state, today, act, saveItem, removeItem, say } = useStore();
  const plus = usePlus();
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const header = useHeaderHeight();
  const existing = state.items.find((i) => i.id === id);
  const isNew = id === 'new';
  const renewing = renew === '1' && !!existing;

  const [start] = useState<Partial<Item> & { name: string; kind: Kind }>(() => existing ?? parse(text ?? '', today, MONTH_FIRST));
  const [name, setName] = useState(start.name);
  const [kind, setKind] = useState<Kind>(start.kind);
  // A yearly document is most likely renewed for another year, so offer that.
  const [due, setDue] = useState<Day | undefined>(() => (renewing && start.due && start.repeat ? advance(start.due, start.repeat, start.anchor) : start.due));
  const [amount, setAmount] = useState(start.amount === undefined ? '' : String(start.amount));
  const [repeat, setRepeat] = useState<Repeat | undefined>(start.repeat);
  const [leads, setLeads] = useState<number[] | undefined>(start.leads);
  const [error, setError] = useState<{ field: Field; text: string } | null>(null);
  const [focus, setFocus] = useState<Field | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const top = useRef<Record<Field, number>>({ name: 0, due: 0, amount: 0 });

  const box = (f: Field) => ({
    minHeight: 54, borderRadius: 14, backgroundColor: t.card, color: t.ink, fontFamily: F.body, fontSize: 18, paddingHorizontal: 14,
    borderWidth: focus === f || error?.field === f ? 2.5 : 1.5, borderColor: error?.field === f ? t.alert : focus === f ? t.ink : t.edge,
  } as const);
  const shownLeads = leadsOf({ kind, leads });
  const repeats = REPEATS.some((r) => same(r, repeat)) ? REPEATS : [...REPEATS, repeat];

  const fail = (field: Field, message: string) => {
    setError({ field, text: message });
    scroll.current?.scrollTo({ y: Math.max(0, top.current[field] - 10), animated: true });
  };
  const save = () => {
    const clean = amount.replace(/[,\s]/g, '');
    const value = clean === '' ? undefined : Number(clean);
    if (!name.trim()) return fail('name', 'Add a name.');
    if (!due) return fail('due', 'Pick a date.');
    if (renewing && due === start.due) return fail('due', 'Pick the new date.');
    if (value !== undefined && (!Number.isFinite(value) || value < 0 || value > 1e9)) return fail('amount', 'Enter the amount as a number, like 649.');
    if (isNew && !plus.active && state.items.length >= FREE_LIMIT) { router.push('/plus'); return; }
    const monthly = repeat?.unit === 'month' || repeat?.unit === 'year';
    // A bill moved from 31 Jan to 28 Feb still belongs to the 31st, unless the date was changed by hand.
    const anchor = !monthly ? undefined : due === start.due && start.anchor ? start.anchor : parts(due).d;
    const renewed = KINDS.document.actions.find((a) => a.next === 'redate');
    if (renewing && renewed) act(id, renewed);
    saveItem({
      id: existing?.id ?? newId(), created: existing?.created ?? today,
      name: name.trim(), kind, due, amount: value, repeat, anchor, leads,
      guessed: start.guessed && due === start.due ? true : undefined,
    });
    say(`${renewing ? 'Renewed' : 'Saved'} ${name.trim()}, ${formatDay(due, today)}`);
    router.back();
  };

  if (!isNew && !existing) {
    return <View style={[s.page, { paddingTop: 20, gap: 16 }]}><Txt>This item is no longer on your list.</Txt><Button label="Back to list" onPress={() => router.dismissTo('/')} /></View>;
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }} keyboardVerticalOffset={header}>
      <Stack.Screen options={{ title: isNew ? 'New item' : renewing ? 'Set the new date' : 'Edit item' }} />
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
        <View onLayout={(e) => { top.current.name = e.nativeEvent.layout.y; }}>
          <Heading>Name</Heading>
          <TextInput value={name} onChangeText={(v) => { setName(v); setError(null); }} onFocus={() => setFocus('name')} onBlur={() => setFocus(null)} maxLength={80} style={box('name')} accessibilityLabel="Name" placeholder="Car insurance" placeholderTextColor={t.soft} />
          {error?.field === 'name' && <ErrorText>{error.text}</ErrorText>}
        </View>

        <View onLayout={(e) => { top.current.due = e.nativeEvent.layout.y; }}>
          <Heading>{due ? `${formatDay(due, today)}, ${relative(due, today)}` : 'When?'}</Heading>
          {error?.field === 'due' && <View style={{ marginBottom: 10 }}><ErrorText>{error.text}</ErrorText></View>}
          <Calendar value={due} today={today} onChange={(d) => { setDue(d); setError(null); }} />
          <View style={[s.wrap, { marginTop: 12 }]}>
            {([['Tomorrow', addDays(today, 1)], ['In a week', addDays(today, 7)], ['In a month', addMonths(today, 1)], ['In a year', addMonths(today, 12)]] as const)
              .map(([label, d]) => <Chip key={label} label={label} onPress={() => { setDue(d); setError(null); }} />)}
          </View>
        </View>

        <Heading>What kind of thing is it?</Heading>
        <View accessibilityRole="radiogroup" accessibilityLabel="Kind" style={s.wrap}>{KIND_ORDER.map((k) => <Chip key={k} pick="one" label={KINDS[k].label} on={k === kind} onPress={() => setKind(k)} />)}</View>

        <View onLayout={(e) => { top.current.amount = e.nativeEvent.layout.y; }}>
          <Heading>{`Amount in ${state.settings.currency} (optional)`}</Heading>
          <TextInput value={amount} onChangeText={(v) => { setAmount(v); setError(null); }} onFocus={() => setFocus('amount')} onBlur={() => setFocus(null)} keyboardType="decimal-pad" maxLength={14} style={box('amount')} accessibilityLabel="Amount, optional" />
          {error?.field === 'amount' && <ErrorText>{error.text}</ErrorText>}
        </View>

        <Heading>Repeats</Heading>
        <View accessibilityRole="radiogroup" accessibilityLabel="Repeats" style={s.wrap}>{repeats.map((r) => <Chip key={repeatLabel(r)} pick="one" label={repeatLabel(r)} on={same(r, repeat)} onPress={() => setRepeat(r)} />)}</View>

        <Heading>Remind me</Heading>
        {plus.active ? (
          <>
            <View style={s.wrap}>
              {LEADS.map((n) => {
                const on = shownLeads.includes(n);
                return <Chip key={n} pick="many" label={leadLabel(n)} on={on} onPress={() => setLeads(on ? shownLeads.filter((x) => x !== n) : [...shownLeads, n].sort((a, b) => b - a))} />;
              })}
            </View>
            {shownLeads.length === 0 && <Txt color={t.soft} style={{ marginTop: 10 }}>No reminder before the date. You will still hear from us if it runs late.</Txt>}
          </>
        ) : (
          <View style={{ gap: 12 }}>
            <Txt color={t.soft}>{shownLeads.map(leadLabel).join(', ')}</Txt>
            <Button quiet label="Choose your own days with Plus" onPress={() => router.push('/plus')} />
          </View>
        )}

        {!isNew && <Button quiet icon="trash-2" label="Delete" style={{ marginTop: 36 }} onPress={() => { removeItem(id); router.back(); }} />}
      </ScrollView>
      <View style={{ padding: 16, paddingBottom: inset.bottom + 12, backgroundColor: t.card }}>
        <Button label={renewing ? 'Save new date' : 'Save'} onPress={save} style={{ justifyContent: 'center' }} />
      </View>
    </KeyboardAvoidingView>
  );
}
