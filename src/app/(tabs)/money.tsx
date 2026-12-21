import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { forecast, money, monthSpend, priceRises, yearlyCost } from '@/lib/model.ts';
import { readNumber } from '@/lib/parse.ts';
import { useStore } from '@/lib/store';
import { Button, ErrorText, F, Heading, Press, s, Txt, useTheme } from '@/ui/kit';

export default function MoneyScreen() {
  const { state, tr, today, setSettings } = useStore();
  const [limit, setLimit] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const t = useTheme();
  const m = money(state, today);
  const cash = (n: number) => tr.money(Math.round(n));
  const food = m.usedCount + m.wastedCount;
  const { spent, toCome } = monthSpend(state, today);
  const total = spent + toCome;
  const { budget, currency } = state.settings;
  const over = budget !== undefined && total > budget;
  const rises = priceRises(state);
  const ahead = forecast(state, today);
  const peak = Math.max(1, ...ahead.map((a) => a.total));
  const saveLimit = () => {
    const n = limit?.trim() ? readNumber(limit) : undefined;
    if (n !== undefined && (!Number.isFinite(n) || n <= 0 || n > 1e9)) { setBad(true); return; }
    setSettings({ budget: n });
    setLimit(null);
    setBad(false);
  };
  const max = Math.max(1, ...m.subs.map(yearlyCost));

  // Read out as one sentence instead of three loose pieces.
  const line = (label: string, value: string, note: string) => (
    <View accessible accessibilityLabel={`${label}: ${value}. ${note}`} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 200 }}>
        <Txt f="medium" size={17}>{label}</Txt>
        <Txt size={15} color={t.soft}>{note}</Txt>
      </View>
      <Txt f="display" size={28}>{value}</Txt>
    </View>
  );

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
      {line(tr.t('m_month'), cash(total), tr.t('m_month_n', { a: cash(spent), b: cash(toCome) }))}
      <View style={{ paddingVertical: 14, gap: 12 }}>
        {budget !== undefined && (
          <>
            <View aria-hidden style={{ height: 12, borderRadius: 6, backgroundColor: t.line, overflow: 'hidden' }}>
              <View style={{ height: 12, width: `${Math.min(100, (total / budget) * 100)}%`, backgroundColor: over ? t.alert : t.ink }} />
            </View>
            <Txt f="medium" color={over ? t.alert : t.ink}>{tr.t(over ? 'm_over' : 'm_left', { x: cash(Math.abs(budget - total)), y: cash(budget) })}</Txt>
          </>
        )}
        {limit === null ? (
          <Button quiet icon="sliders" label={tr.t(budget === undefined ? 'm_limit' : 'm_limit_c')} onPress={() => setLimit(budget === undefined ? '' : String(budget))} />
        ) : (
          <>
            <Txt color={t.soft}>{tr.t('m_limit_f', { c: currency })}</Txt>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput
                autoFocus value={limit} onChangeText={(v) => { setLimit(v); setBad(false); }} onSubmitEditing={saveLimit} keyboardType="decimal-pad" maxLength={14} maxFontSizeMultiplier={1.6}
                accessibilityLabel={tr.t('m_limit_f', { c: currency })}
                style={{ flex: 1, minHeight: 52, borderRadius: 14, borderWidth: 1.5, borderColor: bad ? t.alert : t.edge, backgroundColor: t.card, color: t.ink, fontFamily: F.body, fontSize: 18, paddingHorizontal: 14 }}
              />
              <Button label={tr.t('f_save')} onPress={saveLimit} />
            </View>
            {bad && <ErrorText>{tr.t('e_amount')}</ErrorText>}
          </>
        )}
      </View>
      {line(tr.t('m_out'), cash(m.dueNext30), tr.t('m_out_n'))}
      {line(tr.t('m_saved'), cash(m.savedYearly), tr.t('m_saved_n'))}
      {line(tr.t('m_waste'), m.wasted ? cash(m.wasted) : String(m.wastedCount), food ? tr.t('m_waste_n', { n: m.usedCount, m: food }) : tr.t('m_waste_0'))}

      {rises.length > 0 && <Heading>{tr.t('m_rise')}</Heading>}
      {rises.map((r) => (
        <Press key={r.item.id} onPress={() => router.push(`/item/${r.item.id}`)} style={{ paddingVertical: 10 }} accessibilityHint={tr.t('edit')}>
          <Txt f="strong" size={17}>{r.item.name}</Txt>
          <Txt size={15} color={t.alert}>{tr.t('m_rise_n', { a: tr.money(r.was), b: tr.money(r.now), x: cash(r.yearly) })}</Txt>
        </Press>
      ))}

      {ahead.some((a) => a.total > 0) && <Heading>{tr.t('m_next')}</Heading>}
      {ahead.some((a) => a.total > 0) && ahead.map((a) => (
        <View key={a.month} accessible accessibilityLabel={`${tr.monthYear(a.month)}: ${cash(a.total)}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 7 }}>
          <Txt f="medium" numberOfLines={1} style={{ width: 52 }}>{tr.monthShort(a.month)}</Txt>
          <View style={{ flex: 1 }}><View style={{ height: 14, borderRadius: 7, width: `${(a.total / peak) * 100}%`, backgroundColor: budget !== undefined && a.total > budget ? t.alert : t.ink }} /></View>
          <Txt f="label" size={19} style={{ minWidth: 70, textAlign: 'right' }}>{cash(a.total)}</Txt>
        </View>
      ))}

      <Heading>{m.subs.length ? tr.t('m_subs_y', { x: cash(m.subsMonthly * 12) }) : tr.t('m_subs')}</Heading>
      {m.subs.length === 0 && <Txt color={t.soft} style={{ lineHeight: 23 }}>{tr.t('m_subs_0', { e: tr.example('ex_money') })}</Txt>}
      {m.subs.map((i) => {
        const price = i.amount === undefined ? tr.t('m_no_price') : `${tr.money(i.amount)}, ${tr.repeat(i.repeat).toLocaleLowerCase(tr.lang)}`;
        return (
          <Press
            key={i.id} onPress={() => router.push(`/item/${i.id}`)} style={{ paddingVertical: 10, gap: 8 }}
            accessibilityLabel={`${i.name}. ${price}${i.amount === undefined ? '' : `. ${tr.t('m_year', { x: cash(yearlyCost(i)) })}`}`} accessibilityHint={tr.t('edit')}
          >
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 12 }}>
              <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 160 }}>
                <Txt f="strong" size={17}>{i.name}</Txt>
                <Txt size={15} color={t.soft}>{price}</Txt>
              </View>
              {i.amount !== undefined && <Txt f="label" size={21}>{cash(yearlyCost(i))}</Txt>}
            </View>
            <View style={{ height: 8, borderRadius: 4, width: `${Math.max(2, (yearlyCost(i) / max) * 100)}%`, backgroundColor: t.ink }} />
          </Press>
        );
      })}

      <Heading>{tr.t('m_done')}</Heading>
      {state.log.length === 0 && <Txt color={t.soft}>{tr.t('m_done_0')}</Txt>}
      {state.log.slice(0, 15).map((l) => (
        <View key={l.id} accessible style={{ flexDirection: 'row', gap: 12, paddingVertical: 9 }}>
          <Txt style={{ flex: 1 }}>{`${tr.t(`o_${l.outcome}`, { name: l.name })}${l.amount !== undefined ? `, ${tr.money(l.amount)}` : ''}`}</Txt>
          <Txt color={t.soft}>{tr.date(l.day, today)}</Txt>
        </View>
      ))}
    </ScrollView>
  );
}
