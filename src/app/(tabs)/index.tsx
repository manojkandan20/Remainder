import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Linking, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addDays, diffDays, formatDay, parts, relative, weekday, WEEKDAYS, type Day } from '@/lib/dates.ts';
import { dueText, FREE_LIMIT, formatMoney, KINDS, repeatLabel, type Action, type Item } from '@/lib/model.ts';
import { parse } from '@/lib/parse.ts';
import { usePlus } from '@/lib/plus';
import { MONTH_FIRST, newId, useStore } from '@/lib/store';
import { Button, Chip, DayDot, dotColor, F, Heading, Press, s, Txt, useTheme } from '@/ui/kit';
import { ToastBar } from '@/ui/ToastBar';

const examples = (currency: string) => ['Milk 5 days', `Netflix ${currency === '₹' ? 649 : 18} monthly on 12`, 'Passport 14 Mar 2031', `Rent ${currency === '₹' ? 15000 : 1200} monthly on 1`];
const cap = (x: string) => x[0].toUpperCase() + x.slice(1);

function headline(items: Item[], today: Day): string {
  const late = items.filter((i) => i.due < today).length;
  const now = items.filter((i) => i.due === today).length;
  const things = (n: number) => (n === 1 ? '1 thing' : `${n} things`);
  if (late && now) return `${things(now)} today, ${late} late`;
  if (late) return `${things(late)} running late`;
  if (now) return `${things(now)} to handle today`;
  const next = items.reduce<Item | null>((a, i) => (!a || i.due < a.due ? i : a), null);
  if (!next) return 'What do you need to remember?';
  const n = diffDays(today, next.due);
  return n < 7 ? `Clear until ${n === 1 ? 'tomorrow' : WEEKDAYS[weekday(next.due)]}` : 'Clear all week';
}

function WeekStrip({ items, today, picked, onPick }: { items: Item[]; today: Day; picked: Day | null; onPick: (d: Day | null) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', marginTop: 16, marginHorizontal: -6 }}>
      {Array.from({ length: 7 }, (_, k) => {
        const day = addDays(today, k);
        const count = items.filter((i) => i.due === day).length;
        const [bg, fg] = dotColor(day, t);
        const name = WEEKDAYS[weekday(day)];
        const on = picked === day;
        return (
          <Press
            key={day} accessibilityState={{ selected: on }} aria-selected={on} radius={16}
            accessibilityLabel={`${k === 0 ? 'Today' : name}, ${count === 0 ? 'nothing due' : `${count} due`}`}
            accessibilityHint={on ? 'Shows the whole list again' : 'Shows only this day'}
            onPress={() => onPick(on ? null : day)}
            style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 8, backgroundColor: on ? t.tint : 'transparent' }}
          >
            <View style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: count ? bg : 'transparent', borderWidth: count ? 0 : 1.5, borderColor: t.edge }}>
              {count > 0 && <Txt allowFontScaling={false} f="display" size={22} color={fg}>{count}</Txt>}
            </View>
            <Txt maxFontSizeMultiplier={1.3} numberOfLines={1} f="label" size={16} color={k === 0 || on ? t.ink : t.soft}>{k === 0 ? 'Today' : name.slice(0, 3)}</Txt>
          </Press>
        );
      })}
    </View>
  );
}

function Row({ item, today, currency, open, onToggle, onAct }: { item: Item; today: Day; currency: string; open: boolean; onToggle: () => void; onAct: (a: Action) => void }) {
  const t = useTheme();
  const { actions } = KINDS[item.kind];
  const line = cap(dueText(item.kind, item.due, today));
  const guess = item.guessed ? 'Our guess, so check the pack' : null;
  const cash = item.amount !== undefined ? formatMoney(item.amount, currency) : null;
  return (
    <View style={{ backgroundColor: open ? t.card : 'transparent', borderRadius: 18, marginHorizontal: -10, paddingHorizontal: 10 }}>
      <Press
        accessibilityState={{ expanded: open }} aria-expanded={open} onPress={onToggle} radius={16}
        accessibilityLabel={[item.name, line, cash, guess].filter(Boolean).join('. ')}
        accessibilityHint={open ? 'Hides the choices' : 'Shows what you can do'}
        // Screen-reader users can finish an item from its row, without opening it.
        accessibilityActions={actions.map((a) => ({ name: a.id, label: a.label }))}
        onAccessibilityAction={(e) => { const a = actions.find((x) => x.id === e.nativeEvent.actionName); if (a) onAct(a); }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, paddingVertical: 10 }}
      >
        <DayDot day={item.due} today={today} />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, justifyContent: 'space-between' }}>
            <Txt f="strong" size={18} style={{ flexShrink: 1 }}>{item.name}</Txt>
            {cash && <Txt f="label" size={20}>{cash}</Txt>}
          </View>
          <Txt f={item.due < today ? 'medium' : 'body'} color={item.due < today ? t.alert : t.soft}>{line}</Txt>
          {guess && <Txt size={15} color={t.soft}>{guess}</Txt>}
        </View>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={20} color={t.soft} />
      </Press>
      {open && (
        <View style={{ gap: 10, paddingBottom: 14, paddingTop: 4 }}>
          {actions.map((a, k) => <Button key={a.id} label={a.label} quiet={k > 0} onPress={() => onAct(a)} />)}
          <Button quiet icon="edit-2" label="Edit" onPress={() => router.push(`/item/${item.id}`)} />
        </View>
      )}
    </View>
  );
}

export default function Home() {
  const { state, today, act, saveItem, say, permission, askForReminders } = useStore();
  const plus = usePlus();
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<Day | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const { items, settings } = state;

  const draft = useMemo(() => (text.trim() ? parse(text, today, MONTH_FIRST) : null), [text, today]);
  // Yesterday's filter would show an empty list after midnight.
  const filter = picked && picked >= today ? picked : null;
  const groups = useMemo(() => {
    const sorted = [...items].sort((a, b) => (a.due === b.due ? a.name.localeCompare(b.name) : a.due < b.due ? -1 : 1));
    if (filter) return [{ title: `${WEEKDAYS[weekday(filter)]}, ${formatDay(filter, today)}`, items: sorted.filter((i) => i.due === filter) }];
    const week = addDays(today, 7);
    const month = addDays(today, 31);
    return [
      { title: 'Late', items: sorted.filter((i) => i.due < today) },
      { title: 'Next 7 days', items: sorted.filter((i) => i.due >= today && i.due < week) },
      { title: 'Next 30 days', items: sorted.filter((i) => i.due >= week && i.due < month) },
      { title: 'Later', items: sorted.filter((i) => i.due >= month) },
    ].filter((g) => g.items.length);
  }, [items, today, filter]);

  // The typed line is kept while the full form is open, and cleared only if something was saved there.
  const countAtForm = useRef<number | null>(null);
  const count = items.length;
  useFocusEffect(useCallback(() => {
    if (countAtForm.current === null) return;
    if (count > countAtForm.current) setText('');
    countAtForm.current = null;
  }, [count]));
  const openForm = () => {
    Keyboard.dismiss();
    countAtForm.current = count;
    router.push({ pathname: '/item/[id]', params: { id: 'new', text } });
  };

  const add = (chosen?: Day) => {
    if (!draft) return;
    if (!plus.active && count >= FREE_LIMIT) { Keyboard.dismiss(); router.push('/plus'); return; }
    const due = chosen ?? draft.due;
    if (!draft.name || !due) { openForm(); return; }
    const monthly = draft.repeat?.unit === 'month' || draft.repeat?.unit === 'year';
    saveItem({ ...draft, due, anchor: monthly ? draft.anchor ?? parts(due).d : undefined, id: newId(), created: today });
    say(`Added ${draft.name}, ${formatDay(due, today)}`);
    setText('');
    setPicked(null);
  };

  const onAct = (item: Item, a: Action) => {
    setOpen(null);
    // A renewal is recorded only once the new date is saved.
    if (a.next === 'redate') router.push({ pathname: '/item/[id]', params: { id: item.id, renew: '1' } });
    else act(item.id, a);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page, { paddingTop: inset.top + 14 }]}>
        <Txt accessibilityRole="header" maxFontSizeMultiplier={1.4} f="display" size={36} style={{ lineHeight: 40 }}>{headline(items, today)}</Txt>

        {count > 0 ? <WeekStrip items={items} today={today} picked={filter} onPick={(d) => { setPicked(d); setOpen(null); }} /> : (
          <View style={{ marginTop: 14, gap: 18 }}>
            <Txt size={18} color={t.soft} style={{ lineHeight: 26 }}>
              Type anything with a date: food, bills, free trials, documents, chores. You get one reminder a day, and only when something needs you.
            </Txt>
            <Txt accessibilityRole="header" f="strong" size={17}>Tap one to try it</Txt>
            <View style={s.wrap}>{examples(settings.currency).map((e) => <Chip key={e} label={e} onPress={() => setText(e)} />)}</View>
          </View>
        )}

        {count > 0 && permission !== 'granted' && (
          <View style={{ backgroundColor: t.tint, borderRadius: 18, padding: 16, marginTop: 20, gap: 12 }}>
            <Txt style={{ lineHeight: 23 }}>{permission === 'ask' ? 'Reminders are off. Turn them on to get one message a day, only when something is due.' : 'Reminders are blocked for Before. Allow notifications in your phone settings.'}</Txt>
            <Button icon="bell" label={permission === 'ask' ? 'Turn on reminders' : 'Open phone settings'} onPress={() => (permission === 'ask' ? askForReminders().catch(() => say('Reminders could not be turned on. Try again.')) : Linking.openSettings())} />
          </View>
        )}

        {groups.map((g) => (
          <View key={g.title}>
            <Heading>{g.title}</Heading>
            {g.items.length === 0 && <Txt color={t.soft}>Nothing due this day.</Txt>}
            {g.items.map((i) => (
              <Row key={i.id} item={i} today={today} currency={settings.currency} open={open === i.id} onToggle={() => setOpen(open === i.id ? null : i.id)} onAct={(a) => onAct(i, a)} />
            ))}
            {filter && <Button quiet label="Show the whole list" style={{ marginTop: 14 }} onPress={() => setPicked(null)} />}
          </View>
        ))}
      </ScrollView>
      <ToastBar inline />

      <View style={{ backgroundColor: t.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingVertical: 12, paddingHorizontal: 16 }}>
        <View style={{ width: '100%', maxWidth: 640, alignSelf: 'center', gap: 10 }}>
          {draft && (
            <Press
              accessibilityLabel={`${draft.name || 'No name yet'}, ${draft.due ? relative(draft.due, today) : 'no date yet'}. Change details`} onPress={openForm}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <DayDot day={draft.due} today={today} size={46} />
              <View style={{ flex: 1 }}>
                <Txt f="strong" size={17} numberOfLines={2}>{draft.name || 'Add a name'}</Txt>
                <Txt size={15} color={t.soft}>
                  {[
                    KINDS[draft.kind].label,
                    draft.due ? `${relative(draft.due, today)}${draft.guessed ? ' (guess)' : ''}` : 'when is it due?',
                    draft.repeat && repeatLabel(draft.repeat).toLowerCase(),
                    draft.amount !== undefined && formatMoney(draft.amount, settings.currency),
                  ].filter(Boolean).join(', ')}
                </Txt>
              </View>
              <Feather name="edit-2" size={20} color={t.soft} />
            </Press>
          )}
          {draft?.name && !draft.due ? (
            <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, padding: 3 }}>
              <Chip label="Today" onPress={() => add(today)} />
              <Chip label="Tomorrow" onPress={() => add(addDays(today, 1))} />
              <Chip label="In a week" onPress={() => add(addDays(today, 7))} />
              <Chip label="Pick a date" onPress={openForm} />
            </ScrollView>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              value={text} onChangeText={setText} onSubmitEditing={() => add()} submitBehavior="submit" returnKeyType="done" maxLength={120}
              onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} maxFontSizeMultiplier={1.6}
              placeholder="Add: milk 5 days" placeholderTextColor={t.soft} accessibilityLabel="Add something with a date" accessibilityHint="For example, milk 5 days"
              style={{ flex: 1, minHeight: 52, borderRadius: 14, borderWidth: typing ? 2.5 : 1.5, borderColor: typing ? t.ink : t.edge, backgroundColor: t.bg, color: t.ink, fontFamily: F.body, fontSize: 17, paddingHorizontal: 14 }}
            />
            <Button label="Add" disabled={!draft} onPress={() => add()} />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
