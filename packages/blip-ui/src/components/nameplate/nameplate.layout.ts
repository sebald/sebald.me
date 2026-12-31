import type { NameplateProps } from './nameplate';

type Variant = NonNullable<NameplateProps['variant']>;

/** Of a letter's size: how wide one of a monospaced font is, and how high a plate */
const LETTER = 0.6;
const HEIGHT = 1.7;

/** Of a letter's size: the room left and right of the name, a screw's too, where there is enough of it */
const SIDE = {
  default: 0.5,
  place: 0.5,
  special: 0.85,
} as const satisfies Record<Variant, number>;

/** A name as its plate shows it: one line, whatever breaks and spaces it is written with */
export const oneLine = (name: string) => name.trim().replace(/\s+/g, ' ');

/** A plate's size in `em`, so all of it follows from how large its letters are */
export const plateOf = (name: string, variant: Variant) => {
  const letters = [...oneLine(name)].length * LETTER;
  const side = SIDE[variant];
  return { letters, side, width: letters + 2 * side, height: HEIGHT };
};

export interface NameplateSizeOptions {
  variant?: Variant;
  /** The letters' size, `--bui-nameplate-letters` in stage pixels */
  letters?: number;
}

/**
 * How much room a plate without a key takes, to place it before it is drawn:
 * in stage pixels, or in whatever pixels `letters` counts. Letters are 5
 * stage pixels high unless a game says otherwise, 9 on a tall stage
 */
export const nameplateSize = (
  name: string,
  { variant = 'default', letters = 5 }: NameplateSizeOptions = {},
) => {
  const { width, height } = plateOf(name, variant);
  return { width: width * letters, height: height * letters };
};
