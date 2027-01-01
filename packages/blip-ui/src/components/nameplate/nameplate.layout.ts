import type { NameplateProps } from './nameplate';

type Variant = NonNullable<NameplateProps['variant']>;

/** Of a letter's size: how wide one of a monospaced font is, and how high a plate */
const LETTER = 0.6;
const HEIGHT = 1.7;

/** Of the name's size: a second line's letters, and the room over and under it */
const INFO = 0.85;
const INFO_ROOM = 0.35;

/** Of a letter's size: the room left and right of the name, a screw's too, where there is enough of it */
const SIDE = {
  default: 0.5,
  badge: 0.5,
  place: 0.5,
  special: 0.85,
} as const satisfies Record<Variant, number>;

/** A name as its plate shows it: one line, whatever breaks and spaces it is written with */
export const oneLine = (name: string) => name.trim().replace(/\s+/g, ' ');

/**
 * How far below a plate's top a letter begins, of the letters' size: Fira Code's
 * baseline is 1.185 down, less the letter's height (0.688 for a capital). The
 * last is for all others, up to a capital with an accent
 */
const ABOVE = [
  { letters: /^[A-Zacegm-z\d]$/, above: 0.497 },
  { letters: /^[bdfhkl]$/, above: 0.436 },
  { letters: /^[ijäöü]$/, above: 0.412 },
  { letters: /^/, above: 0.27 },
];
const aboveOf = (letter = '') =>
  ABOVE.find(({ letters }) => letters.test(letter))!.above;

const widthOf = (words: string) => [...oneLine(words)].length * LETTER;

/** A plate's size in `em` of its name; `info` is the second line's width in its own */
export const plateOf = (name: string, variant: Variant, line = '') => {
  const letters = widthOf(name);
  const info = widthOf(line);
  const side = SIDE[variant];
  const shown = [...oneLine(name)];
  return {
    letters,
    info,
    side,
    above: Math.min(aboveOf(shown[0]), aboveOf(shown.at(-1))),
    width: Math.max(letters, info * INFO) + 2 * side,
    height: HEIGHT + (info ? INFO_ROOM + INFO : 0),
  };
};

export interface NameplateSizeOptions {
  variant?: Variant;
  /** The letters' size, `--bui-nameplate-letters` in stage pixels */
  letters?: number;
  /** What its `NameplateInfo` says */
  info?: string;
}

/**
 * How much room a plate without a key takes, to place it before it is drawn:
 * in stage pixels, or in whatever pixels `letters` counts. Letters are 5
 * stage pixels high unless a game says otherwise, 9 on a tall stage
 */
export const nameplateSize = (
  name: string,
  { variant = 'default', letters = 5, info }: NameplateSizeOptions = {},
) => {
  const { width, height } = plateOf(name, variant, info);
  return { width: width * letters, height: height * letters };
};
