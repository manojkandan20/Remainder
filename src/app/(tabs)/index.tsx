import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Linking, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Tr } from '@/i18n/index.ts';
import { addDays, diffDays, parts, type Day } from '@/lib/dates.ts';
import { FREE_LIMIT, KINDS, type Action, type Item } from '@/lib/model.ts';
import { parse } from '@/lib/parse.ts';
import { usePlus } from '@/lib/plus';
import { MONTH_FIRST, newId, useStore } from '@/lib/store';
import { Button, Chip, DayDot, dotColor, F, Heading, Press, s, Txt, useTheme } from '@/ui/kit';
import { ToastBar } from '@/ui/ToastBar';

function headline(items: Item[], today: Day, tr: Tr): string {
  const late = items.filter((i) => i.due < today).length;
  const now = items.filter((i) => i.due === today).length;
  if (late && now) return tr.t('head_both', { n: now, m: late });
  if (late) return late === 1 ? tr.t('head_late_1') : tr.t('head_late_n', { n: late });
  if (now) return now === 1 ? tr.t('head_now_1') : tr.t('head_now_n', { n: now });
  const next = items.reduce<Item | null>((a, i) => (!a || i.due < a.due ? i : a), null);
  if (!next) return tr.t('head_empty');
  const n = diffDays(today, next.due);
  return n === 1 ? tr.t('clear_tomorrow') : n < 7 ? tr.t('clear_until', { day: tr.weekday(next.due) }) : tr.t('clear_week');
}

function WeekStrip({ items, today, picked, onPick }: { items: Item[]; today: Day; picked: Day | null; onPick: (d: Day | null) => void }) {
  const t = useTheme();
  const { tr } = useStore();
  return (
    <View style={{ flexDirection: 'row', marginTop: 16, marginHorizontal: -6 }}>
      {Array.from({ length: 7 }, (_, k) => {
        const day = addDays(today, k);
        const count = items.filter((i) => i.due === day).length;
        const [bg, fg] = dotColor(day, t);
        const on = picked === day;
        return (
          <Press
            key={day} accessibilityState={{ selected: on }} aria-selected={on} radius={16}
            accessibilityLabel={`${k === 0 ? tr.t('c_today') : tr.weekday(day)}, ${count === 0 ? tr.t('n_none') : tr.t('n_due', { n: count })}`}
            accessibilityHint={tr.t(on ? 'h_all' : 'h_day')}
            onPress={() => onPick(on ? null : day)}
            style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 8, backgroundColor: on ? t.tint : 'transparent' }}
          >
            <View style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: count ? bg : 'transparent', borderWidth: count ? 0 : 1.5, borderColor: t.edge }}>
              {count > 0 && <Txt allowFontScaling={false} f="display" size={22} color={fg}>{count}</Txt>}
            </View>
            <Txt maxFontSizeMultiplier={1.3} numberOfLines={1} f="label" size={16} color={k === 0 || on ? t.ink : t.soft}>{k === 0 ? tr.t('c_today') : tr.weekdayShort(day)}</Txt>
          </Press>
        );
      })}
    </View>
  );
}

function Row({ item, today, open, onToggle, onAct }: { item: Item; today: Day; open: boolean; onToggle: () => void; onAct: (a: Action) => void }) {
  const t = useTheme();
  const { tr } = useStore();
  const { actions } = KINDS[item.kind];
  const line = tr.cap(tr.due(item.kind, item.due, today));
  const guess = item.guessed ? tr.t('check_pack') : null;
  const cash = item.amount !== undefined ? tr.money(item.amount) : null;
  return (
    <View style={{ backgroundColor: open ? t.card : 'transparent', borderRadius: 18, marginHorizontal: -10, paddingHorizontal: 10 }}>
      <Press
        accessibilityState={{ expanded: open }} aria-expanded={open} onPress={onToggle} radius={16}
        accessibilityLabel={[item.name, line, cash, guess].filter(Boolean).join('. ')}
        accessibilityHint={tr.t(open ? 'h_close' : 'h_open')}
        // Screen-reader users can finish an item from its row, without opening it.
        accessibilityActions={actions.map((a) => ({ name: a.id, label: tr.t(a.label) }))}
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
          {actions.map((a, k) => <Button key={a.id} label={tr.t(a.label)} quiet={k > 0} onPress={() => onAct(a)} />)}
          <Button quiet icon="edit-2" label={tr.t('edit')} onPress={() => router.push(`/item/${item.id}`)} />
        </View>
      )}
    </View>
  );
}

export default function Home() {
  const { state, tr, today, act, saveItem, say, permission, askForReminders } = useStore();
  const plus = usePlus();
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<Day | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const { items } = state;

  const draft = useMemo(() => (text.trim() ? parse(text, today, { lang: tr.lang, monthFirst: MONTH_FIRST }) : null), [text, today, tr]);
  // Yesterday's filter would show an empty list after midnight.
  const filter = picked && picked >= today ? picked : null;
  const groups = useMemo(() => {
    const sorted = [...items].sort((a, b) => (a.due === b.due ? a.name.localeCompare(b.name) : a.due < b.due ? -1 : 1));
    if (filter) return [{ title: tr.cap(`${tr.weekday(filter)}, ${tr.date(filter, today)}`), items: sorted.filter((i) => i.due === filter) }];
    const week = addDays(today, 7);
    const month = addDays(today, 31);
    return [
      { title: tr.t('g_late'), items: sorted.filter((i) => i.due < today) },
      { title: tr.t('g_7'), items: sorted.filter((i) => i.due >= today && i.due < week) },
      { title: tr.t('g_30'), items: sorted.filter((i) => i.due >= week && i.due < month) },
      { title: tr.t('g_later'), items: sorted.filter((i) => i.due >= month) },
    ].filter((g) => g.items.length);
  }, [items, today, filter, tr]);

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
    say(tr.t('added', { name: draft.name, date: tr.date(due, today) }));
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
        <Txt accessibilityRole="header" maxFontSizeMultiplier={1.4} f="display" size={36} style={{ lineHeight: 40 }}>{headline(items, today, tr)}</Txt>

        {count > 0 ? <WeekStrip items={items} today={today} picked={filter} onPick={(d) => { setPicked(d); setOpen(null); }} /> : (
          <View style={{ marginTop: 14, gap: 18 }}>
            <Txt size={18} color={t.soft} style={{ lineHeight: 26 }}>
              {tr.t('intro')}
            </Txt>
            <Txt accessibilityRole="header" f="strong" size={17}>{tr.t('try_one')}</Txt>
            <View style={s.wrap}>{(['ex_food', 'ex_sub', 'ex_doc', 'ex_bill'] as const).map((k) => tr.example(k)).map((e) => <Chip key={e} label={e} onPress={() => setText(e)} />)}</View>
          </View>
        )}

        {count > 0 && permission !== 'granted' && (
          <View style={{ backgroundColor: t.tint, borderRadius: 18, padding: 16, marginTop: 20, gap: 12 }}>
            <Txt style={{ lineHeight: 23 }}>{tr.t(permission === 'ask' ? 'rem_off' : 'rem_blocked')}</Txt>
            <Button icon="bell" label={tr.t(permission === 'ask' ? 'rem_on' : 'rem_allow')} onPress={() => (permission === 'ask' ? askForReminders().catch(() => say(tr.t('rem_fail'))) : Linking.openSettings())} />
          </View>
        )}

        {groups.map((g) => (
          <View key={g.title}>
            <Heading>{g.title}</Heading>
            {g.items.length === 0 && <Txt color={t.soft}>{tr.t('none_day')}</Txt>}
            {g.items.map((i) => (
              <Row key={i.id} item={i} today={today} open={open === i.id} onToggle={() => setOpen(open === i.id ? null : i.id)} onAct={(a) => onAct(i, a)} />
            ))}
            {filter && <Button quiet label={tr.t('show_all')} style={{ marginTop: 14 }} onPress={() => setPicked(null)} />}
          </View>
        ))}
      </ScrollView>
      <ToastBar inline />

      <View style={{ backgroundColor: t.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingVertical: 12, paddingHorizontal: 16 }}>
        <View style={{ width: '100%', maxWidth: 640, alignSelf: 'center', gap: 10 }}>
          {draft && (
            <Press
              accessibilityLabel={`${draft.name || tr.t('no_name')}, ${draft.due ? tr.relative(draft.due, today) : tr.t('when_due')}. ${tr.t('change')}`} onPress={openForm}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <DayDot day={draft.due} today={today} size={46} />
              <View style={{ flex: 1 }}>
                <Txt f="strong" size={17} numberOfLines={2}>{draft.name || tr.t('no_name')}</Txt>
                <Txt size={15} color={t.soft}>
                  {[
                    tr.t(`k_${draft.kind}`),
                    draft.due ? `${tr.relative(draft.due, today)}${draft.guessed ? ` (${tr.t('guess')})` : ''}` : tr.t('when_due'),
                    draft.repeat && tr.repeat(draft.repeat).toLocaleLowerCase(tr.lang),
                    draft.amount !== undefined && tr.money(draft.amount),
                  ].filter(Boolean).join(', ')}
                </Txt>
              </View>
              <Feather name="edit-2" size={20} color={t.soft} />
            </Press>
          )}
          {draft?.name && !draft.due ? (
            <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, padding: 3 }}>
              <Chip label={tr.t('c_today')} onPress={() => add(today)} />
              <Chip label={tr.t('c_tomorrow')} onPress={() => add(addDays(today, 1))} />
              <Chip label={tr.t('c_week')} onPress={() => add(addDays(today, 7))} />
              <Chip label={tr.t('c_pick')} onPress={openForm} />
            </ScrollView>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              value={text} onChangeText={setText} onSubmitEditing={() => add()} submitBehavior="submit" returnKeyType="done" maxLength={120}
              onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} maxFontSizeMultiplier={1.6}
              placeholder={tr.t('add_hint')} placeholderTextColor={t.soft} accessibilityLabel={tr.t('add_label')} accessibilityHint={tr.t('ex_food')}
              style={{ flex: 1, minHeight: 52, borderRadius: 14, borderWidth: typing ? 2.5 : 1.5, borderColor: typing ? t.ink : t.edge, backgroundColor: t.bg, color: t.ink, fontFamily: F.body, fontSize: 17, paddingHorizontal: 14 }}
            />
            <Button label={tr.t('add')} disabled={!draft} onPress={() => add()} />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
