// WCAG 2.1 AA: 4.5:1 for text (1.4.3), 3:1 for the outline of controls (1.4.11).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dark, DOTS, light, SUNDAY_DARK } from '../src/ui/theme.ts';

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const check = (what: string, a: string, b: string, min: number) =>
  assert.ok(ratio(a, b) >= min, `${what}: ${ratio(a, b).toFixed(2)}:1, needs ${min}:1`);

for (const t of [light, dark]) {
  test(`contrast: ${t.dark ? 'dark' : 'light'} theme`, () => {
    for (const bg of ['bg', 'card'] as const) {
      for (const fg of ['ink', 'soft', 'alert'] as const) check(`${fg} text on ${bg}`, t[fg], t[bg], 4.5);
      check(`edge on ${bg}`, t.edge, t[bg], 3);
    }
    check('button text', t.onInk, t.ink, 4.5);
    check('text on tint', t.ink, t.tint, 4.5);
  });
}
test('contrast: numbers on every day dot', () => {
  for (const [bg, fg] of [...DOTS, SUNDAY_DARK]) check(`dot ${bg}`, fg, bg, 4.5);
});
