import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { FREE_LIMIT } from '@/lib/model.ts';
import { LIFETIME, usePlus, YEARLY } from '@/lib/plus';
import { useStore } from '@/lib/store';
import { Button, ErrorText, s, Txt, useTheme } from '@/ui/kit';

export default function PlusScreen() {
  const plus = usePlus();
  const { state } = useStore();
  const t = useTheme();
  const { yearly, lifetime } = plus.plans;
  const full = state.items.length >= FREE_LIMIT;

  const point = (text: string) => (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Feather name="check" size={22} color={t.ink} />
      <Txt size={17} style={{ flex: 1, lineHeight: 24 }}>{text}</Txt>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={[s.page, { gap: 16, paddingTop: 8 }]}>
      <Txt accessibilityRole="header" maxFontSizeMultiplier={1.4} f="display" size={34} style={{ lineHeight: 38 }}>
        {plus.active ? 'Plus is on. Thank you.' : full ? `Your free list is full at ${FREE_LIMIT} items` : 'Keep track of everything'}
      </Txt>
      <View style={{ gap: 12 }}>
        {point('As many items as you like')}
        {point('Choose which days you are reminded, for each item')}
      </View>

      {plus.active ? <Button label="Back to list" onPress={() => router.dismissTo('/')} /> : (
        <>
          {full && <Txt color={t.soft} style={{ lineHeight: 23 }}>You can also finish or delete something to make room. Nothing on your list is locked.</Txt>}
          {lifetime && <Button label={`Buy once for ${lifetime.price}`} disabled={plus.busy} onPress={() => plus.buy(LIFETIME)} />}
          {yearly && <Button quiet={!!lifetime} label={`Subscribe for ${yearly.price} a year`} disabled={plus.busy} onPress={() => plus.buy(YEARLY)} />}
          {yearly && <Txt size={14} color={t.soft} style={{ lineHeight: 20 }}>The yearly plan renews by itself until you cancel it in your store account. If you choose it, we suggest adding it to your list.</Txt>}
          {!yearly && !lifetime && <Txt color={t.soft} style={{ lineHeight: 23 }}>Plus can’t be bought right now because the store isn’t available on this phone. Check your connection, then open this page again.</Txt>}
          <Button quiet label="Restore purchase" disabled={plus.busy} onPress={plus.restore} />
        </>
      )}
      {plus.message && <ErrorText>{plus.message}</ErrorText>}
      {plus.devToggle && <Button quiet label="Test build: switch Plus on or off" onPress={plus.devToggle} />}
    </ScrollView>
  );
}
