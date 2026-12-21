import { Feather } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, View } from 'react-native';
import { shield, unlock } from '@/lib/lock';
import { useStore } from '@/lib/store';
import { Button, Txt, useTheme } from './kit';

/** Leaving briefly, for example to read a code from a message, does not lock the app again. */
const GRACE = 30_000;

export function LockGate({ children }: { children: ReactNode }) {
  const { state, tr } = useStore();
  const t = useTheme();
  const on = !!state.settings.lock;
  const [locked, setLocked] = useState(on);
  const asking = useRef(false);
  const left = useRef<number | null>(null);

  const ask = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    try {
      if (await unlock(tr.t('l_prompt'))) setLocked(false);
    } catch {
      // Stays locked; the button tries again.
    } finally {
      asking.current = false;
      left.current = null;
    }
  }, [tr]);

  useEffect(() => { shield(on).catch(() => {}); }, [on]);
  useEffect(() => {
    if (!on) return;
    const sub = AppState.addEventListener('change', (s) => {
      // The phone's own PIN screen also sends the app to the background.
      if (asking.current) return;
      if (s === 'background') left.current = Date.now();
      if (s === 'active' && left.current !== null) {
        if (Date.now() - left.current > GRACE) setLocked(true);
        left.current = null;
      }
    });
    return () => sub.remove();
  }, [on]);

  const shut = on && locked;
  const askNow = useRef(ask);
  useEffect(() => { askNow.current = ask; }, [ask]);
  useEffect(() => { if (shut) askNow.current(); }, [shut]);

  return (
    <View style={{ flex: 1 }}>
      {/* Kept mounted, so a half-filled form survives a lock. */}
      <View style={{ flex: 1, display: shut ? 'none' : 'flex' }} importantForAccessibility={shut ? 'no-hide-descendants' : 'auto'}>{children}</View>
      {shut && (
        <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 20 }}>
          <Feather name="lock" size={44} color={t.ink} />
          <Txt accessibilityRole="header" f="display" size={30} style={{ textAlign: 'center' }}>{tr.t('l_title')}</Txt>
          <Button icon="unlock" label={tr.t('l_open')} onPress={ask} />
        </View>
      )}
    </View>
  );
}
