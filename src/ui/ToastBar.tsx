import { Feather } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/lib/store';
import { Press, Txt, useTheme } from './kit';

/** The list places it above its input so it never hides the preview; other screens float it. */
export function ToastBar({ inline }: { inline?: boolean }) {
  const onList = usePathname() === '/';
  const { toast, undo, dismiss, tr } = useStore();
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  if (!toast || !!inline !== onList) return null;
  return (
    <View pointerEvents="box-none" style={inline ? { paddingHorizontal: 16, paddingBottom: 10, alignItems: 'center' } : { position: 'absolute', left: 16, right: 16, bottom: bottom + 92, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.ink, borderRadius: 14, paddingLeft: 16, paddingRight: 4, width: '100%', maxWidth: 608, minHeight: 52 }}>
        <Txt accessibilityLiveRegion="polite" f="medium" color={t.onInk} style={{ flex: 1, paddingVertical: 12, paddingRight: 8 }}>{toast.text}</Txt>
        {toast.undo && (
          <Press accessibilityLabel={tr.t('undo')} onPress={undo} style={{ paddingHorizontal: 14 }}>
            <Txt f="strong" color={t.onInk} style={{ textDecorationLine: 'underline' }}>{tr.t('undo')}</Txt>
          </Press>
        )}
        <Press accessibilityLabel={tr.t('dismiss')} onPress={dismiss} style={{ width: 48, alignItems: 'center' }}>
          <Feather name="x" size={20} color={t.onInk} />
        </Press>
      </View>
    </View>
  );
}
