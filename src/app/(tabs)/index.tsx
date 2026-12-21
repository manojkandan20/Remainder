import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Linking, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Tr } from '@/i18n/index.ts';
import { cancelLink } from '@/lib/cancel.ts';
import { at, minutesUntil, timeOf } from '@/lib/clock.ts';
import { addDays, diffDays, parts, type Day } from '@/lib/dates.ts';
import { nextSlot } from '@/lib/digest.ts';
import { actionsOf, FREE_LIMIT, type Action, type Item } from '@/lib/model.ts';
import { parse } from '@/lib/parse.ts';
import { usePlus } from '@/lib/plus';
import { MONTH_FIRST, newId, useStore } from '@/lib/store';
import { useNow } from '@/lib/useNow';
import { Button, Chip, DayDot, dotColor, F, Heading, Press, s, Txt, useTheme } from '@/ui/kit';
import { ToastBar } from '@/ui/ToastBar';

function headline(all: Item[], today: Day, tr: Tr): string {
  const items = all.filter((i) => !i.hours); // Habits run all day; they are not something to finish.
  const late = items.filter((i) => i.due < today).length;
  const now = items.filter((i) => i.due === today).length;
  if (late && now) return tr.t('head_both', { n: now, m: late });
  if (late) return late === 1 ? tr.t('head_late_1') : tr.t('head_late_n', { n: late });
  if (now) return now === 1 ? tr.t('head_now_1') : tr.t('head_now_n', { n: now });
  const next = items.reduce<Item | null>((a, i) => (!a || i.due < a.due ? i : a), null);
  if (!next) return tr.t(all.length ? 'clear_week' : 'head_empty');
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
        const count = items.filter((i) => i.due === day && !i.hours).length;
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

function Row({ item, today, now, open, onToggle, onAct }: { item: Item; today: Day; now: Date; open: boolean; onToggle: () => void; onAct: (a: Action) => void }) {
  const t = useTheme();
  const { tr, snooze, say } = useStore();
  const actions = actionsOf(item);
  const habit = item.hours && item.time ? { ...item.hours, from: item.time } : null;
  const slot = habit ? nextSlot(item, now, today) : undefined;
  const line = tr.cap(habit ? tr.t('h_line', { n: habit.n, a: tr.clock(habit.from), b: tr.clock(habit.until) }) : `${tr.due(item.kind, item.due, today)}${item.time ? `, ${tr.clock(item.time)}` : ''}`);
  const left = !habit && item.time && item.due === today ? minutesUntil(at(item.due, item.time), now) : null;
  const countdown = habit
    ? tr.cap(slot ? tr.t('h_next', { when: tr.countdown(minutesUntil(at(today, slot), now)) }) : tr.t('h_rest', { when: item.due > today ? tr.relative(item.due, today) : tr.t('tomorrow') }))
    : left === null ? null : tr.cap(tr.countdown(left));
  const late = (!habit && item.due < today) || (left !== null && left < 0);
  const quiet = item.snooze && item.snooze > today ? tr.t('z_quiet', { date: tr.date(item.snooze, today) }) : null;
  const near = !habit && diffDays(today, item.due) <= 7;
  const cancel = item.kind === 'subscription' || item.kind === 'trial' ? cancelLink(item.name) : null;
  const guess = item.guessed ? tr.t('check_pack') : null;
  const cash = item.amount !== undefined ? tr.money(item.amount) : null;
  return (
    <View style={{ backgroundColor: open ? t.card : 'transparent', borderRadius: 18, marginHorizontal: -10, paddingHorizontal: 10 }}>
      <Press
        accessibilityState={{ expanded: open }} aria-expanded={open} onPress={onToggle} radius={16}
        accessibilityLabel={[item.name, line, countdown, cash, guess, quiet].filter(Boolean).join('. ')}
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
          <Txt f={late ? 'medium' : 'body'} color={late ? t.alert : t.soft}>{line}</Txt>
          {countdown && <Txt f="strong" color={late ? t.alert : t.ink}>{countdown}</Txt>}
          {quiet && <Txt size={15} color={t.soft}>{quiet}</Txt>}
          {guess && <Txt size={15} color={t.soft}>{guess}</Txt>}
        </View>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={20} color={t.soft} />
      </Press>
      {open && (
        <View style={{ gap: 10, paddingBottom: 14, paddingTop: 4 }}>
          {item.note && <Txt selectable style={{ lineHeight: 23, paddingBottom: 4 }}>{item.note}</Txt>}
          {actions.map((a, k) => <Button key={a.id} label={tr.t(a.label)} quiet={k > 0} onPress={() => onAct(a)} />)}
          {left !== null && <Button quiet icon="clock" label={tr.t('z_hour_b')} onPress={() => { onToggle(); snooze(item.id, 'hour'); }} />}
          {near && <Button quiet icon="bell" label={tr.t('z_day_b')} onPress={() => { onToggle(); snooze(item.id, 'day'); }} />}
          {cancel && <Button quiet icon="external-link" label={tr.t(cancel.known ? 'x_page' : 'x_find')} onPress={() => { Linking.openURL(cancel.url).catch(() => say(tr.t('x_link_f'))); }} />}
          <Button quiet icon="edit-2" label={tr.t('edit')} onPress={() => router.push(`/item/${item.id}`)} />
        </View>
      )}
    </View>
  );
}

export default function Home() {
  const { state, tr, today, act, saveItem, say, permission, exact, askForReminders, askForExact } = useStore();
  const now = useNow();
  const plus = usePlus();
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<Day | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const openIdeas = () => { Keyboard.dismiss(); router.push('/ideas'); };
  const [query, setQuery] = useState('');
  const [typing, setTyping] = useState(false);
  const { items } = state;

  const draft = useMemo(() => (text.trim() ? parse(text, today, { lang: tr.lang, monthFirst: MONTH_FIRST, clock: timeOf(now) }) : null), [text, today, tr, now]);
  // Yesterday's filter would show an empty list after midnight.
  const filter = picked && picked >= today ? picked : null;
  const searchable = items.length >= 6;
  const q = searchable ? query.trim().toLocaleLowerCase(tr.lang) : '';
  const groups = useMemo(() => {
    const key = (i: Item) => `${i.due} ${i.time ?? '99'}`;
    const sorted = items
      .filter((i) => !q || [i.name, i.note ?? '', tr.t(`k_${i.kind}`)].some((v) => v.toLocaleLowerCase(tr.lang).includes(q)))
      .sort((a, b) => (key(a) === key(b) ? a.name.localeCompare(b.name) : key(a) < key(b) ? -1 : 1));
    if (filter) return [{ title: tr.cap(`${tr.weekday(filter)}, ${tr.date(filter, today)}`), items: sorted.filter((i) => i.due === filter) }];
    const week = addDays(today, 7);
    const month = addDays(today, 31);
    return [
      { title: tr.t('g_late'), items: sorted.filter((i) => i.due < today) },
      { title: tr.t('g_7'), items: sorted.filter((i) => i.due >= today && i.due < week) },
      { title: tr.t('g_30'), items: sorted.filter((i) => i.due >= week && i.due < month) },
      { title: tr.t('g_later'), items: sorted.filter((i) => i.due >= month) },
    ].filter((g) => g.items.length);
  }, [items, today, filter, tr, q]);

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
    setQuery('');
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
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <Txt accessibilityRole="header" maxFontSizeMultiplier={1.4} f="display" size={36} style={{ lineHeight: 40, flex: 1 }}>{headline(items, today, tr)}</Txt>
          {count > 0 && (
            <Press accessibilityLabel={tr.t('i_open')} onPress={openIdeas} radius={24} style={{ width: 48, height: 48, alignItems: 'center', backgroundColor: t.card }}>
              <Feather name="grid" size={22} color={t.ink} />
            </Press>
          )}
        </View>

        {count > 0 ? <WeekStrip items={items} today={today} picked={filter} onPick={(d) => { setPicked(d); setOpen(null); }} /> : (
          <View style={{ marginTop: 14, gap: 18 }}>
            <Txt size={18} color={t.soft} style={{ lineHeight: 26 }}>
              {tr.t('intro')} {tr.t('intro_time')}
            </Txt>
            <Txt accessibilityRole="header" f="strong" size={17}>{tr.t('try_one')}</Txt>
            <View style={s.wrap}>{(['ex_time', 'ex_food', 'ex_sub', 'ex_doc', 'ex_bill'] as const).map((k) => tr.example(k)).map((e) => <Chip key={e} label={e} onPress={() => setText(e)} />)}</View>
            <Button icon="grid" label={tr.t('i_open')} onPress={openIdeas} />
          </View>
        )}

        {count > 0 && permission !== 'granted' && (
          <View style={{ backgroundColor: t.tint, borderRadius: 18, padding: 16, marginTop: 20, gap: 12 }}>
            <Txt style={{ lineHeight: 23 }}>{tr.t(permission === 'ask' ? 'rem_off' : 'rem_blocked')}</Txt>
            <Button icon="bell" label={tr.t(permission === 'ask' ? 'rem_on' : 'rem_allow')} onPress={() => (permission === 'ask' ? askForReminders().catch(() => say(tr.t('rem_fail'))) : Linking.openSettings())} />
          </View>
        )}

        {permission === 'granted' && !exact && items.some((i) => i.time) && (
          <View style={{ backgroundColor: t.tint, borderRadius: 18, padding: 16, marginTop: 20, gap: 12 }}>
            <Txt style={{ lineHeight: 23 }}>{tr.t('s_exact_n')}</Txt>
            <Button icon="clock" label={tr.t('s_exact_b')} onPress={() => { askForExact().catch(() => Linking.openSettings()); }} />
          </View>
        )}

        {searchable && (
          <TextInput
            value={query} onChangeText={setQuery} maxLength={60} maxFontSizeMultiplier={1.6} returnKeyType="search" clearButtonMode="while-editing"
            placeholder={tr.t('q_find')} placeholderTextColor={t.soft} accessibilityLabel={tr.t('q_find')}
            style={{ minHeight: 50, marginTop: 20, borderRadius: 14, borderWidth: 1.5, borderColor: t.edge, backgroundColor: t.card, color: t.ink, fontFamily: F.body, fontSize: 17, paddingHorizontal: 14 }}
          />
        )}
        {q !== '' && groups.every((g) => !g.items.length) && <Txt color={t.soft} style={{ marginTop: 16 }}>{tr.t('q_none', { q: query.trim() })}</Txt>}

        {groups.map((g) => (
          <View key={g.title}>
            <Heading>{g.title}</Heading>
            {g.items.length === 0 && !q && <Txt color={t.soft}>{tr.t('none_day')}</Txt>}
            {g.items.map((i) => (
              <Row key={i.id} item={i} today={today} now={now} open={open === i.id} onToggle={() => setOpen(open === i.id ? null : i.id)} onAct={(a) => onAct(i, a)} />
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
                    draft.hours && draft.time ? tr.t('h_line', { n: draft.hours.n, a: tr.clock(draft.time), b: tr.clock(draft.hours.until) }) : draft.time && tr.clock(draft.time),
                    draft.repeat && !draft.hours && tr.repeat(draft.repeat).toLocaleLowerCase(tr.lang),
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
