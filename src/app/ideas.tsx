import { Feather } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { GROUPS, IDEAS, type Group, type Idea } from '@/lib/ideas.ts';
import { useStore } from '@/lib/store';
import { Heading, Press, s, Txt, useTheme } from '@/ui/kit';

const ICONS: Record<Group, keyof typeof Feather.glyphMap> = { health: 'heart', money: 'credit-card', home: 'home', family: 'users', vehicle: 'truck', papers: 'file-text' };

export default function IdeasScreen() {
  const { state, tr } = useStore();
  const t = useTheme();
  const names = new Set(state.items.map((i) => i.name));

  const when = (i: Idea) => {
    if (i.hours && i.time) return tr.cap(tr.t('h_line', { n: i.hours.n, a: tr.clock(i.time), b: tr.clock(i.hours.until) }));
    if (!i.repeat) return tr.t('c_pick');
    return `${tr.repeat(i.repeat)}${i.time ? `, ${tr.clock(i.time)}` : ''}`;
  };

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Stack.Screen options={{ title: tr.t('i_title') }} />
      <Txt color={t.soft} style={{ lineHeight: 23, marginTop: 4 }}>{tr.t('i_intro')}</Txt>
      {GROUPS.map((g) => (
        <View key={g}>
          <Heading>{tr.t(`i_${g}`)}</Heading>
          <View style={{ backgroundColor: t.card, borderRadius: 18, paddingHorizontal: 16 }}>
            {IDEAS[g].map((i, k) => {
              const name = tr.idea(i.id);
              const have = names.has(name);
              return (
                <View key={i.id} style={{ borderTopWidth: k ? 1 : 0, borderTopColor: t.line }}>
                  <Press
                    accessibilityLabel={[name, when(i), have && tr.t('i_have')].filter(Boolean).join('. ')}
                    onPress={() => router.push({ pathname: '/item/[id]', params: { id: 'new', idea: i.id } })}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 10 }}
                  >
                    <Feather name={ICONS[g]} size={20} color={t.soft} />
                    <View style={{ flex: 1 }}>
                      <Txt f="strong" size={17}>{name}</Txt>
                      <Txt size={15} color={t.soft}>{have ? tr.t('i_have') : when(i)}</Txt>
                    </View>
                    <Feather name={have ? 'check' : 'plus'} size={22} color={t.ink} />
                  </Press>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
