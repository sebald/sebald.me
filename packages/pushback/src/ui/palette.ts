export const PALETTE = {
  bg: '#07080d',
  ink: '#0b0d16',

  frame: '#b7b09d',
  frameDim: '#4a5066',
  frameInner: '#1c2236',
  fill: '#131829',
  fillTop: '#232b4a',
  fillShade: '#0a0d1a',

  gold: '#f2c14e',
  goldLight: '#fff1b8',
  goldShade: '#b8871f',
  ember: '#f0a36f',
  emberLight: '#ffd6b8',
  emberShade: '#b86a35',
  time: '#6ec3f2',
  timeShade: '#3d8fc9',
  spark: '#fffdf2',

  stamp: '#d9483b',
  stampLight: '#f07a68',
  stampShade: '#9a2c24',
  stampRim: '#5e1a16',

  empty: '#0f1433',
  emptyDots: '#19224f',
  steel: '#8a92b8',
  steelLight: '#d5d9e6',

  text: '#c9c4b4',
  textBright: '#d6d1c2',
  heading: '#f3eedc',
  muted: '#8a92b8',
  dim: '#5c6488',

  ghost: '#bfe8ea',
  ghostLight: '#e8fbfb',
  ghostRim: '#2f5e60',
  ghostHole: '#05060a',

  paper: '#f6f3e8',
  paperShade: '#cfc9b6',
} as const;

export type PaletteKey = keyof typeof PALETTE;

export const pbVar = (name: PaletteKey): string =>
  `--pb-${name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}`;

export const paletteVars: Record<string, string> = Object.fromEntries(
  (Object.keys(PALETTE) as PaletteKey[]).map(key => [pbVar(key), PALETTE[key]]),
);
