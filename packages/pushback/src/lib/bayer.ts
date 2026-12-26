const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

/** The kit's dot pattern as a threshold for a pixel, from 0 up to 1 */
export const bayer = (x: number, y: number): number =>
  BAYER[y % 4]![x % 4]! / 16;
