import { Feather } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, useColorScheme, View, type PressableProps, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { useStore } from '@/lib/store';
import { diffDays, parts, weekday, type Day } from '@/lib/dates.ts';
import { dark, DOTS, light, SUNDAY_DARK, type Theme } from './theme.ts';

export const F = {
  body: 'Barlow_400Regular',
  medium: 'Barlow_500Medium',
  strong: 'Barlow_600SemiBold',
  label: 'BarlowCondensed_600SemiBold',
  display: 'BarlowCondensed_700Bold',
};

export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
export const dotColor = (day: Day, t: Theme): [string, string] => (weekday(day) === 0 && t.dark ? SUNDAY_DARK : DOTS[weekday(day)]);

/** Text follows the phone's font size up to 2x. Very large headings pass a lower cap because they start big. */
export function Txt({ f = 'body', size = 16, color, style, ...rest }: TextProps & { f?: keyof typeof F; size?: number; color?: string }) {
  const t = useTheme();
  return <Text maxFontSizeMultiplier={2} {...rest} style={[{ fontFamily: F[f], fontSize: size, color: color ?? t.ink }, style]} />;
}

/** Every tappable thing: at least 48 high, dims when pressed, and shows a ring for keyboard and switch users. */
export function Press({ style, children, radius = 10, ...rest }: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children: ReactNode; radius?: number }) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button" {...rest}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        { minHeight: 48, justifyContent: 'center', borderRadius: radius, opacity: rest.disabled ? 0.45 : pressed ? 0.65 : 1 },
        style,
        focused && { outlineWidth: 3, outlineColor: t.dark ? '#8FB6FF' : '#2360C5', outlineStyle: 'solid', outlineOffset: 2 },
      ]}
    >
      {children}
    </Pressable>
  );
}

/** Filled in the weekday's colour within the coming week, an empty ring outside it. Always sits beside the same date in words. */
export function DayDot({ day, today, size = 50 }: { day?: Day; today: Day; size?: number }) {
  const t = useTheme();
  const { tr } = useStore();
  const n = day ? diffDays(today, day) : null;
  const near = n !== null && n >= 0 && n < 7;
  const late = n !== null && n < 0;
  const [bg, fg] = day && near ? dotColor(day, t) : ['transparent', late ? t.alert : t.ink];
  const p = day ? parts(day) : null;
  const top = !day ? '' : near ? tr.weekdayShort(day) : tr.monthShort(day);
  return (
    <View
      aria-hidden
      style={{
        width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center',
        borderWidth: near ? 0 : 2, borderColor: late ? t.alert : t.edge, borderStyle: day ? 'solid' : 'dashed',
      }}
    >
      {p ? (
        <>
          <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: F.label, fontSize: size * 0.27, lineHeight: size * 0.3, color: fg }}>{top}</Text>
          <Text allowFontScaling={false} style={{ fontFamily: F.display, fontSize: size * 0.43, lineHeight: size * 0.44, color: fg }}>{p.d}</Text>
        </>
      ) : <Text allowFontScaling={false} style={{ fontFamily: F.display, fontSize: size * 0.45, color: t.soft }}>?</Text>}
    </View>
  );
}

export function Button({ label, onPress, quiet, disabled, style, icon }: { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>; icon?: keyof typeof Feather.glyphMap }) {
  const t = useTheme();
  const color = quiet ? t.ink : t.onInk;
  return (
    <Press
      accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} radius={14}
      style={[s.button, quiet ? { borderWidth: 1.5, borderColor: t.edge } : { backgroundColor: t.ink }, style]}
    >
      {icon && <Feather name={icon} size={19} color={color} />}
      <Txt f="strong" size={17} color={color} style={{ textAlign: 'center', flexShrink: 1 }}>{label}</Txt>
    </Press>
  );
}

/** `one` is a pick-one choice, `many` is a tick box, and without either it is a plain shortcut. */
export function Chip({ label, on, onPress, pick }: { label: string; on?: boolean; onPress: () => void; pick?: 'one' | 'many' }) {
  const t = useTheme();
  return (
    <Press
      accessibilityRole={pick === 'one' ? 'radio' : pick === 'many' ? 'checkbox' : 'button'}
      accessibilityState={pick ? { checked: !!on } : undefined} aria-checked={pick ? !!on : undefined}
      accessibilityLabel={label} onPress={onPress} radius={24}
      style={[s.chip, { borderColor: on ? t.ink : t.edge, backgroundColor: on ? t.ink : t.card }]}
    >
      {on && <Feather name="check" size={16} color={t.onInk} />}
      <Txt f="medium" color={on ? t.onInk : t.ink}>{label}</Txt>
    </Press>
  );
}

/** A setting that is on or off, with a line saying what it does. */
export function Switch({ label, note, on, onPress }: { label: string; note: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press accessibilityRole="switch" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={label} accessibilityHint={note} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt f="medium" size={17}>{label}</Txt>
        <Txt size={15} color={t.soft} style={{ lineHeight: 21 }}>{note}</Txt>
      </View>
      <View style={{ width: 52, height: 32, borderRadius: 16, padding: 3, borderWidth: 1.5, borderColor: on ? t.ink : t.edge, backgroundColor: on ? t.ink : 'transparent', alignItems: on ? 'flex-end' : 'flex-start', justifyContent: 'center' }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: on ? t.onInk : t.edge }} />
      </View>
    </Press>
  );
}

export function Heading({ children }: { children: string }) {
  return <Txt accessibilityRole="header" f="label" size={22} style={{ marginTop: 28, marginBottom: 10 }}>{children}</Txt>;
}

export function ErrorText({ children }: { children: string }) {
  const t = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 8 }}>
      <Feather name="alert-circle" size={18} color={t.alert} />
      <Txt f="medium" color={t.alert} style={{ flex: 1 }}>{children}</Txt>
    </View>
  );
}

export const s = StyleSheet.create({
  button: { minHeight: 52, paddingHorizontal: 18, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  page: { paddingHorizontal: 20, paddingBottom: 40, width: '100%', maxWidth: 640, alignSelf: 'center' },
});
