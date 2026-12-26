/**
 * How much of the ghost is drawn: nothing, its face alone, four pictures
 * between that are there from the head down, and the whole of it
 */
export type Level = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const GONE = 0 satisfies Level;
export const FACE = 1 satisfies Level;
export const WHOLE = 6 satisfies Level;

/** Shown from `at` on, in ms */
export interface Shown {
  level: Level;
  at: number;
}

const STEP_MS = 50;
/** Long enough to be seen without the rest */
const FACE_MS = 80;

export const ENTERS: readonly Shown[] = [
  { level: FACE, at: 0 },
  { level: 2, at: FACE_MS },
  { level: 3, at: FACE_MS + STEP_MS },
  { level: 4, at: FACE_MS + 2 * STEP_MS },
  { level: 5, at: FACE_MS + 3 * STEP_MS },
  { level: WHOLE, at: FACE_MS + 4 * STEP_MS },
];

/** Into its corner once the large one is halfway gone; at that size a face alone is a few dots */
export const RESTS: readonly Shown[] = [
  { level: 3, at: 150 },
  { level: 4, at: 200 },
  { level: 5, at: 250 },
  { level: WHOLE, at: 300 },
];

/** Out from what shows: the first step is there with the press */
export const leavesFrom = (from: Level): readonly Shown[] => {
  const steps: Shown[] = [];
  if (from === GONE) return steps;
  let at = 0;
  for (let level = Math.max(from - 1, FACE); level > GONE; level--) {
    steps.push({ level: level as Level, at });
    at += level === FACE ? FACE_MS : STEP_MS;
  }
  return [...steps, { level: GONE, at }];
};

/** Blip UI's dither (`foundations/dither.ts`), as in Pushback, whose ghost comes and goes in the same pictures (`lib/buddy.ts`) */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

/** Up to where it is gone at each level, from its tail (0) to the top of its head (1), and how far that edge frays */
const GONE_TO: Record<Level, number> = {
  0: Infinity,
  1: Infinity,
  2: 0.82,
  3: 0.52,
  4: 0.24,
  5: 0.04,
  6: -Infinity,
};
const FRAY = 0.2;

/** Its eyes and mouth: dark, with its white on both sides, in the upper part of it */
const FACE_ROWS = { from: 0.14, to: 0.44 };
const REACH = 10;

type Pixels = ArrayLike<number>;

const luminance = (data: Pixels, at: number) =>
  0.3 * data[at]! + 0.59 * data[at + 1]! + 0.11 * data[at + 2]!;

const paintedRows = (data: Pixels, width: number) => {
  let [top, bottom] = [Infinity, 0];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] === 0) continue;
    const y = Math.floor(i / 4 / width);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  return { top, bottom };
};

const isDark = (data: Pixels, x: number, y: number, width: number) => {
  const at = (y * width + x) * 4;
  if (!data[at + 3] || luminance(data, at) > 70) return false;
  return [-1, 1].every(side => {
    for (let n = 1; n <= REACH; n++) {
      const beside = at + side * n * 4;
      if (!data[beside + 3]) return false;
      if (luminance(data, beside) > 200) return true;
    }
    return false;
  });
};

/** Each eye and the mouth keep a pixel of white round them: alone, dark beside the dark statements, they could not be seen */
const faceOf = (data: Pixels, width: number) => {
  const { top, bottom } = paintedRows(data, width);
  const height = bottom - top + 1;
  const face = new Set<number>();
  const from = Math.ceil(top + FACE_ROWS.from * height);
  for (let y = from; y < top + FACE_ROWS.to * height; y++)
    for (let x = 1; x < width - 1; x++) {
      if (!isDark(data, x, y, width)) continue;
      for (const dy of [-1, 0, 1])
        for (const dx of [-1, 0, 1]) face.add((y + dy) * width + x + dx);
    }
  return face;
};

/** The ghost's picture (RGBA, `width` wide) with only what `level` leaves of it, in dots `dot` art pixels wide */
export const dissolved = (
  data: Pixels,
  width: number,
  level: Level,
  dot: number,
): Uint8ClampedArray<ArrayBuffer> => {
  const left = Uint8ClampedArray.from(data);
  const { top, bottom } = paintedRows(data, width);
  const height = bottom - top + 1;
  const face = level === GONE ? new Set<number>() : faceOf(data, width);
  for (let i = 0; i < data.length / 4; i++) {
    if (face.has(i)) continue;
    const column = Math.floor((i % width) / dot);
    const row = Math.floor(Math.floor(i / width) / dot);
    const up = (bottom - row * dot) / height;
    const share = BAYER[row % 4]![column % 4]! / 16;
    if (up - GONE_TO[level] <= share * FRAY) left[i * 4 + 3] = 0;
  }
  return left;
};

/**
 * How many art pixels wide a dot is, for one of `pixel` device pixels: on
 * a 1x screen that can be one and a half, and dots of one pixel came out in
 * two sizes. The small ghost has half of that
 */
export const dotFor = (pixel: number) =>
  [1, 2, 4].find(n => Math.abs(n * pixel - Math.round(n * pixel)) < 0.01) ?? 2;
