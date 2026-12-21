import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { View } from 'react-native';
import { addDays, addMonths, daysInMonth, make, parts, weekday, type Day } from '@/lib/dates.ts';
import { useStore, WEEK_START } from '@/lib/store';
import { dotColor, Press, Txt, useTheme } from './kit';

export function Calendar({ value, today, onChange }: { value?: Day; today: Day; onChange: (d: Day) => void }) {
  const t = useTheme();
  const { tr } = useStore();
  const start = parts(value ?? today);
  const [first, setFirst] = useState<Day>(make(start.y, start.m, 1));
  // Follow the date when it is changed from outside, e.g. by a shortcut button.
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (value) setFirst(make(parts(value).y, parts(value).m, 1));
  }
  const { y, m } = parts(first);
  // 2023-01-01 was a Sunday, so this names the seven columns.
  const names = Array.from({ length: 7 }, (_, i) => tr.weekdayShort(addDays('2023-01-01', (i + WEEK_START) % 7)));
  const lead = (weekday(first) - WEEK_START + 7) % 7;
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth(y, m) }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const nav = (icon: 'chevrons-left' | 'chevron-left' | 'chevron-right' | 'chevrons-right', label: string, months: number) => (
    <Press accessibilityLabel={label} onPress={() => setFirst(addMonths(first, months, 1))} style={{ width: 48, alignItems: 'center' }}>
      <Feather name={icon} size={22} color={t.ink} />
    </Press>
  );

  return (
    <View style={{ backgroundColor: t.card, borderRadius: 18, padding: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {nav('chevrons-left', tr.t('prev_y'), -12)}
        {nav('chevron-left', tr.t('prev_m'), -1)}
        <Txt accessibilityLiveRegion="polite" maxFontSizeMultiplier={1.3} f="label" size={20} style={{ flex: 1, textAlign: 'center' }}>{tr.cap(tr.monthYear(first))}</Txt>
        {nav('chevron-right', tr.t('next_m'), 1)}
        {nav('chevrons-right', tr.t('next_y'), 12)}
      </View>
      <View aria-hidden style={{ flexDirection: 'row' }}>
        {names.map((w) => <Txt key={w} numberOfLines={1} maxFontSizeMultiplier={1.3} f="label" size={15} color={t.soft} style={{ flex: 1, textAlign: 'center' }}>{w}</Txt>)}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row' }}>
          {cells.slice(r * 7, r * 7 + 7).map((d, c) => {
            if (!d) return <View key={c} style={{ flex: 1 }} />;
            const day = make(y, m, d);
            const on = day === value;
            const [bg, fg] = dotColor(day, t);
            return (
              <Press
                key={c} accessibilityState={{ selected: on }} aria-selected={on}
                accessibilityLabel={`${tr.fullDate(day)}${day === today ? `, ${tr.t('today')}` : ''}`}
                onPress={() => onChange(day)} style={{ flex: 1, alignItems: 'center' }}
              >
                <View style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? bg : 'transparent', borderWidth: day === today && !on ? 2 : 0, borderColor: t.ink }}>
                  <Txt maxFontSizeMultiplier={1.5} f={on ? 'strong' : 'body'} size={17} color={on ? fg : day < today ? t.soft : t.ink}>{d}</Txt>
                </View>
              </Press>
            );
          })}
        </View>
      ))}
    </View>
  );
}
