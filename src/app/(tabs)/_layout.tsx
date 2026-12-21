import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/lib/store';
import { F, Txt, useTheme } from '@/ui/kit';

export default function TabsLayout() {
  const t = useTheme();
  const { tr } = useStore();
  const { bottom } = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();

  const tab = (label: string, icon: keyof typeof Feather.glyphMap) => ({
    title: label,
    tabBarAccessibilityLabel: label,
    // The current tab is marked by a filled pill and heavier text, not by colour alone.
    tabBarIcon: ({ focused }: { focused: boolean; color: ColorValue; size: number }) => (
      <View style={{ width: 60, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? t.tint : 'transparent' }}>
        <Feather name={icon} size={21} color={focused ? t.ink : t.soft} />
      </View>
    ),
    tabBarLabel: ({ focused }: { focused: boolean }) => (
      <Txt numberOfLines={1} maxFontSizeMultiplier={1.5} f={focused ? 'strong' : 'medium'} size={14} color={focused ? t.ink : t.soft} style={{ marginTop: 3 }}>{label}</Txt>
    ),
  });

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: t.bg },
        headerTitleStyle: { fontFamily: F.display, fontSize: 28, color: t.ink },
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: t.bg },
        tabBarHideOnKeyboard: true,
        tabBarStyle: { backgroundColor: t.card, borderTopWidth: 0, elevation: 0, height: 68 + bottom + (Math.min(fontScale, 1.5) - 1) * 18, paddingTop: 6 },
      }}
    >
      <Tabs.Screen name="index" options={{ ...tab(tr.t('tab_list'), 'list'), headerShown: false }} />
      <Tabs.Screen name="money" options={tab(tr.t('tab_money'), 'pie-chart')} />
      <Tabs.Screen name="settings" options={tab(tr.t('tab_settings'), 'settings')} />
    </Tabs>
  );
}
