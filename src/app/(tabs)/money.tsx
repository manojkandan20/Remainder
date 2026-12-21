import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { money, yearlyCost } from '@/lib/model.ts';
import { useStore } from '@/lib/store';
import { Heading, Press, s, Txt, useTheme } from '@/ui/kit';

export default function MoneyScreen() {
  const { state, tr, today } = useStore();
  const t = useTheme();
  const m = money(state, today);
  const cash = (n: number) => tr.money(Math.round(n));
  const food = m.usedCount + m.wastedCount;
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
    <ScrollView contentContainerStyle={s.page}>
      {line(tr.t('m_out'), cash(m.dueNext30), tr.t('m_out_n'))}
      {line(tr.t('m_saved'), cash(m.savedYearly), tr.t('m_saved_n'))}
      {line(tr.t('m_waste'), m.wasted ? cash(m.wasted) : String(m.wastedCount), food ? tr.t('m_waste_n', { n: m.usedCount, m: food }) : tr.t('m_waste_0'))}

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
