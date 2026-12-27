/**
 * The reveal scene as a list of parts, each a number of the game's steps
 * long: the lights go on, the excuse, a silence, one flash. In full for the
 * first cases a player solves, shorter after that
 */
export type RevealPart =
  | 'dark'
  | 'half'
  | 'calm'
  | 'talk'
  | 'rest'
  | 'flash'
  | 'fading';

export type RevealPace = 'full' | 'short';

/** How long the board's lights take to go out, before the scene */
export const LIGHTS_OUT_STEPS: Record<RevealPace, number> = {
  full: 4,
  short: 2,
};

type Timed = Exclude<RevealPart, 'talk'>;

/**
 * Three seconds for the whole line, at both paces: the show around the joke
 * gets shorter once a player knows it, but the joke is new each time
 */
const READING_STEPS = 24;

/** `talk` takes as long as the line */
export const PART_STEPS: Record<RevealPace, Record<Timed, number>> = {
  full: { dark: 5, half: 1, calm: 3, rest: READING_STEPS, flash: 1, fading: 1 },
  short: {
    dark: 3,
    half: 1,
    calm: 1,
    rest: READING_STEPS,
    flash: 1,
    fading: 1,
  },
};

const ORDER: readonly RevealPart[] = [
  'dark',
  'half',
  'calm',
  'talk',
  'rest',
  'flash',
  'fading',
];

/** What follows by itself; null is the card */
export const partAfter = (part: RevealPart): RevealPart | null =>
  ORDER[ORDER.indexOf(part) + 1] ?? null;

/** A press finishes what is running, and the next one goes on */
const PRESSED: Record<RevealPart, RevealPart | null> = {
  dark: 'talk',
  half: 'talk',
  calm: 'talk',
  talk: 'rest',
  rest: 'flash',
  flash: null,
  fading: null,
};

export const pressedAt = (part: RevealPart) => PRESSED[part];

/** How dark the room is, 0 to 1; people are all black in the `dark` */
export const shadeAt = (part: RevealPart) =>
  part === 'dark' ? 0.84 : part === 'half' ? 0.5 : 0;

/** The flash over everything, 0 to 1 */
export const flashAt = (part: RevealPart) =>
  part === 'flash' ? 0.85 : part === 'fading' ? 0.4 : 0;

/** The row of the room's picture the culprit's feet stand on */
export const FEET_ROW = 232;

/** Floor that always shows under their feet on a wide stage, in art pixels */
const FLOOR = 6;

/**
 * CSS pixels per pixel of the room, so that it covers the window: up to
 * whole device pixels, since down would leave a gap at the edge
 */
export const coveringPixel = ({
  width,
  height,
  scale,
  dpr,
}: {
  /** The stage and the room, in stage and art pixels */
  width: number;
  height: number;
  scale: number;
  dpr: number;
}) => Math.ceil(Math.max(1, width, height) * scale * dpr - 1e-6) / dpr;

/**
 * How far under a wide window's top their feet stand, `rows` art pixels
 * high: where the picture has them, or higher in a low window, whose
 * room is then cut off at the top
 */
export const feetAt = (rows: number) => Math.min(FEET_ROW, rows - FLOOR);

/**
 * A line in two of nearly the same length, so its bubble can be as wide as
 * the longer one from the start: the browser keeps a wrapped text's box
 * as wide as it may get
 */
export const inTwoLines = (line: string): readonly [string, string] => {
  const words = line.split(' ');
  const splits = words
    .slice(1)
    .map((_, i): readonly [string, string] => [
      words.slice(0, i + 1).join(' '),
      words.slice(i + 1).join(' '),
    ]);
  const longest = (split: readonly string[]) =>
    Math.max(...split.map(({ length }) => length));
  return splits.reduce(
    (best, split) => (longest(split) < longest(best) ? split : best),
    splits[0] ?? [line, ''],
  );
};
