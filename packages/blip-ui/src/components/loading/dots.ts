import { type LoadingPicture, type Shape, boxPath } from './picture.ts';

const DOT: Shape = [
  ['ink', boxPath(-1, -1, 7, 8)],
  ['neutral', boxPath(0, 0, 5, 6)],
  ['neutral-light', boxPath(0, 0, 5, 1)],
  ['neutral-shade', boxPath(0, 5, 5, 1)],
];
const HOP = [2, 4, 2];

/** Three dots that hop one after another: what a `Loading` shows without a picture */
export const DOTS: LoadingPicture = {
  // Most of it empty: the dots are small beside a picture
  width: 80,
  height: 64,
  length: 12,
  still: 11,
  at: t =>
    [0, 1, 2].map(i => ({
      shape: DOT,
      x: 28 + i * 10,
      y: 29 - (HOP[t - i * 2] ?? 0),
    })),
};
