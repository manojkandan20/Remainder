import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { FREE_LIMIT } from '@/lib/model.ts';
import { LIFETIME, usePlus, YEARLY } from '@/lib/plus';
import { useStore } from '@/lib/store';
import { Button, ErrorText, s, Txt, useTheme } from '@/ui/kit';

export default function PlusScreen() {
  const plus = usePlus();
  const { state, tr } = useStore();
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
        {plus.active ? tr.t('p_thanks') : full ? tr.t('p_full', { n: FREE_LIMIT }) : tr.t('p_title')}
      </Txt>
      <View style={{ gap: 12 }}>
        {point(tr.t('p_1'))}
        {point(tr.t('p_2'))}
      </View>

      {plus.active ? <Button label={tr.t('back')} onPress={() => router.dismissTo('/')} /> : (
        <>
          {full && <Txt color={t.soft} style={{ lineHeight: 23 }}>{tr.t('p_room')}</Txt>}
          {lifetime && <Button label={tr.t('p_once', { x: lifetime.price })} disabled={plus.busy} onPress={() => plus.buy(LIFETIME)} />}
          {yearly && <Button quiet={!!lifetime} label={tr.t('p_yearly', { x: yearly.price })} disabled={plus.busy} onPress={() => plus.buy(YEARLY)} />}
          {yearly && <Txt size={14} color={t.soft} style={{ lineHeight: 20 }}>{tr.t('p_renews')}</Txt>}
          {!yearly && !lifetime && <Txt color={t.soft} style={{ lineHeight: 23 }}>{tr.t('p_na')}</Txt>}
          <Button quiet label={tr.t('p_restore')} disabled={plus.busy} onPress={plus.restore} />
        </>
      )}
      {plus.message && <ErrorText>{tr.t(plus.message)}</ErrorText>}
      {plus.devToggle && <Button quiet label="Test build: switch Plus on or off" onPress={plus.devToggle} />}
    </ScrollView>
  );
}
