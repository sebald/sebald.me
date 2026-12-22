import type { Drawing } from './art-set';
import { type Lab, distance, labOf, rgbAt } from './colour';

export interface Measures {
  /** Middle of the body, in the drawing's pixels */
  centre: { x: number; y: number };
  /** Share of colour edges with an in-between pixel, what blurring or shrinking leaves behind */
  halfTones: number;
  /** Share of the drawing's edge that is dark */
  darkEdge: number;
  /** Pixels that are neither solid nor empty */
  translucent: number;
  /** How far the body's middle lies outside what stands on the floor */
  offBalance: number;
  /** Empty rows between the body's middle and the floor */
  gap: number;
}

// Two feet stand at different depths, so the back one ends a few rows higher
const FOOT_DEPTH = 8;

/** Numbers for one drawing, no verdicts. A drawing's pixels never change in place, so they are measured once */
const known = new WeakMap<Buffer, { hang: number; measures: Measures }>();
export const measure = (drawing: Drawing): Measures => {
  const hit = known.get(drawing.pixels);
  if (hit?.hang === drawing.hang) return hit.measures;
  const measures = count(drawing);
  known.set(drawing.pixels, { hang: drawing.hang, measures });
  return measures;
};

function count({ width, height, pixels, hang }: Drawing): Measures {
  const size = width * height;
  const on = (i: number) => pixels[i * 4 + 3] > 0;
  const seen = new Map<number, Lab>();
  const colours: Lab[] = [];
  for (let i = 0; i < size; i++) {
    if (!on(i)) continue;
    const rgb = rgbAt(pixels, i);
    let value = seen.get(rgb);
    if (!value) seen.set(rgb, (value = labOf(rgb)));
    colours[i] = value;
  }

  let area = 0;
  let sumX = 0;
  let sumY = 0;
  let edge = 0;
  let dark = 0;
  let translucent = 0;
  let contrasts = 0;
  let between = 0;
  const lowest = Array.from({ length: width }, () => -1);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (!on(i)) continue;
      area++;
      sumX += x;
      sumY += y;
      lowest[x] = y;
      if (pixels[i * 4 + 3] !== 255) translucent++;

      const left = x > 0 && on(i - 1) ? i - 1 : -1;
      const right = x < width - 1 && on(i + 1) ? i + 1 : -1;
      const up = y > 0 && on(i - width) ? i - width : -1;
      const down = y < height - 1 && on(i + width) ? i + width : -1;
      if (left < 0 || right < 0 || up < 0 || down < 0) {
        edge++;
        if (colours[i][0] < 0.45) dark++;
      }
      for (const [p, q] of [
        [left, right],
        [up, down],
      ]) {
        if (p < 0 || q < 0) continue;
        const across = distance(colours[p], colours[q]);
        if (across <= 0.14) continue;
        contrasts++;
        const a = distance(colours[p], colours[i]);
        const b = distance(colours[i], colours[q]);
        // On the straight line between its two neighbours, and close to neither
        if (a + b < across * 1.06 && a > across * 0.25 && b > across * 0.25)
          between++;
      }
    }
  }

  const x = sumX / area;
  const y = sumY / area;
  const floor = height - 1 - hang;
  const standing = lowest.flatMap((row, column) =>
    row >= floor - FOOT_DEPTH ? [column] : [],
  );
  const from = standing[0] ?? 0;
  const to = standing.at(-1) ?? 0;
  const under = Math.max(
    0,
    ...lowest.slice(Math.max(0, Math.round(x) - 6), Math.floor(x + 4) + 1),
  );
  return {
    centre: { x, y },
    halfTones: between / Math.max(1, contrasts),
    darkEdge: dark / edge,
    translucent,
    offBalance: x < from ? from - x : x > to ? x - to : 0,
    gap: Math.max(0, floor - under),
  };
}
