// Colours only, with no React Native imports, so tests/contrast.test.ts can check every pair.
// `line` separates rows and is decoration. `edge` outlines controls and must reach 3:1.
export const light = {
  dark: false, bg: '#EDF2F3', card: '#FFFFFF', ink: '#17233A', soft: '#4D5B73', line: '#C9D4DA', edge: '#6E7E93', onInk: '#FFFFFF',
  alert: '#B3261E', tint: '#D9E4F7',
};
export type Theme = typeof light;
export const dark: Theme = {
  dark: true, bg: '#121A29', card: '#1D283B', ink: '#EEF3F6', soft: '#A9B7C9', line: '#36455E', edge: '#7F90A9', onInk: '#17233A',
  alert: '#FFB4AB', tint: '#2B4064',
};

// "Day dots": the weekday-coloured stickers commercial kitchens put on food. Sunday first.
export const DOTS: [string, string][] = [
  ['#1B1B1D', '#FFFFFF'], ['#2360C5', '#FFFFFF'], ['#F5C52C', '#17233A'], ['#CC2F2F', '#FFFFFF'],
  ['#80502F', '#FFFFFF'], ['#1F7D47', '#FFFFFF'], ['#F2852B', '#17233A'],
];
/** Sunday's black sticker would vanish on the dark theme. */
export const SUNDAY_DARK: [string, string] = ['#EEF3F6', '#17233A'];
