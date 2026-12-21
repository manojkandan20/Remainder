import { Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold } from '@expo-google-fonts/barlow';
import { BarlowCondensed_600SemiBold, BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useState } from 'react';
import { PlusProvider } from '@/lib/plus';
import { StoreProvider } from '@/lib/store';
import { F, useTheme } from '@/ui/kit';
import { LockGate } from '@/ui/LockGate';
import { ToastBar } from '@/ui/ToastBar';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const t = useTheme();
  const [fonts, fontError] = useFonts({ Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold, BarlowCondensed_600SemiBold, BarlowCondensed_700Bold });
  const [loaded, setLoaded] = useState(false);
  const onReady = useCallback(() => setLoaded(true), []);
  const ready = loaded && (fonts || !!fontError);

  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  useEffect(() => { SystemUI.setBackgroundColorAsync(t.bg).catch(() => {}); }, [t.bg]);

  if (!fonts && !fontError) return null;
  return (
    <StoreProvider onReady={onReady}>
      <PlusProvider>
        <LockGate>
        <StatusBar style={t.dark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: t.bg },
            headerTintColor: t.ink,
            headerTitleStyle: { fontFamily: F.label, fontSize: 22 },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: t.bg },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Before' }} />
          <Stack.Screen name="item/[id]" options={{ title: '' }} />
          <Stack.Screen name="ideas" options={{ title: '' }} />
          <Stack.Screen name="plus" options={{ title: 'Before Plus' }} />
        </Stack>
        <ToastBar />
        </LockGate>
      </PlusProvider>
    </StoreProvider>
  );
}
