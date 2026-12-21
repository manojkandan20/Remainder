import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { formatDay } from '@/lib/dates.ts';
import { formatMoney, money, OUTCOMES, repeatLabel, yearlyCost } from '@/lib/model.ts';
import { useStore } from '@/lib/store';
import { Heading, Press, s, Txt, useTheme } from '@/ui/kit';

export default function MoneyScreen() {
  const { state, today } = useStore();
  const t = useTheme();
  const { currency } = state.settings;
  const m = money(state, today);
  const cash = (n: number) => formatMoney(Math.round(n), currency);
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
      {line('Going out in the next 30 days', cash(m.dueNext30), 'Bills, subscriptions and trials on your list')}
      {line('Saved by cancelling', cash(m.savedYearly), 'What those plans would have cost over a year')}
      {line('Food thrown away', m.wasted ? cash(m.wasted) : String(m.wastedCount), food ? `You used ${m.usedCount} of ${food} food items in the past year` : 'Fills in as you mark food used or thrown away')}

      <Heading>{m.subs.length ? `Subscriptions cost ${cash(m.subsMonthly * 12)} a year` : 'Subscriptions'}</Heading>
      {m.subs.length === 0 && <Txt color={t.soft} style={{ lineHeight: 23 }}>{`Add one from My list, like “Spotify ${currency === '₹' ? 119 : 12} monthly on 8”, to see what it costs over a year.`}</Txt>}
      {m.subs.map((i) => {
        const price = i.amount === undefined ? 'Add the price to see the yearly cost' : `${formatMoney(i.amount, currency)} ${repeatLabel(i.repeat).toLowerCase()}`;
        return (
          <Press
            key={i.id} onPress={() => router.push(`/item/${i.id}`)} style={{ paddingVertical: 10, gap: 8 }}
            accessibilityLabel={`${i.name}. ${price}${i.amount === undefined ? '' : `. ${cash(yearlyCost(i))} a year`}`} accessibilityHint="Opens the item"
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

      <Heading>Recently done</Heading>
      {state.log.length === 0 && <Txt color={t.soft}>Things you finish show up here.</Txt>}
      {state.log.slice(0, 15).map((l) => (
        <View key={l.id} accessible style={{ flexDirection: 'row', gap: 12, paddingVertical: 9 }}>
          <Txt style={{ flex: 1 }}>{`${OUTCOMES[l.outcome]}: ${l.name}${l.amount !== undefined ? `, ${formatMoney(l.amount, currency)}` : ''}`}</Txt>
          <Txt color={t.soft}>{formatDay(l.day, today)}</Txt>
        </View>
      ))}
    </ScrollView>
  );
}
