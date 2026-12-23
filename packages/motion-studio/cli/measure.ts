import type { Drawing } from './art-set';
import { type Lab, distance, labOf, rgbAt } from './colour';

export interface Measures {
  /** Middle of the body, in the drawing's pixels */
  centre: { x: number; y: number };
  /** Share of colour edges with an in-between pixel, what blurring or shrinking leaves behind */
  halfTones: number;
  /** Colour steps too faint to read, for each one-pixel line: art that was softened gains the first and loses the second */
  smudge: number;
  /** Share of the drawing's edge that is dark */
  darkEdge: number;
  /** Pixels that are neither solid nor empty */
  translucent: number;
  /** Empty pixels closed in by the body */
  missing: number;
  /** 0 to 1, how much the drawing looks made of pixels of double size */
  doubled: number;
  /** How far the body's middle lies outside what stands on the floor */
  offBalance: number;
  /** Empty rows between the body's middle and the floor */
  gap: number;
}

// OKLab distances. Below the first two tones look the same at a glance; a line
// has to stand out from both sides by the second. The cast's order barely moves
// when either is a quarter larger or smaller
export const FAINT = 0.05;
const LINE = 0.08;

// Two feet stand at different depths, so the back one ends a few rows higher
const FOOT_DEPTH = 8;

/** An edge darker than this (OKLab lightness) counts as an outline */
export const DARK = 0.45;

export const edgePixels = ({ width, height, pixels }: Drawing) => {
  const on = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < width &&
    y < height &&
    pixels[(y * width + x) * 4 + 3] > 0;
  const edge: number[] = [];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (
        on(x, y) &&
        !(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1))
      )
        edge.push(y * width + x);
  return edge;
};

/** Empty pixels closed in by the body, up to five together: more is a gap that was drawn */
export const missingPixels = ({ width, height, pixels }: Drawing) => {
  const seen = new Uint8Array(width * height);
  const missing: number[] = [];
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || pixels[start * 4 + 3]) continue;
    const open = [start];
    const gap = [start];
    seen[start] = 1;
    let outside = false;
    while (open.length > 0) {
      const i = open.pop()!;
      const x = i % width;
      const y = (i / width) | 0;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1)
        outside = true;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const [nx, ny] = [x + dx, y + dy];
        const next = ny * width + nx;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        if (seen[next] || pixels[next * 4 + 3]) continue;
        seen[next] = 1;
        open.push(next);
        gap.push(next);
      }
    }
    if (!outside && gap.length <= 5) missing.push(...gap);
  }
  return missing;
};

/** 0 when colours change on odd and even lines alike, 1 when only on every second: pixels of double size */
const doubleSize = ({ width, height, pixels }: Drawing) => {
  const colour = (x: number, y: number) => {
    const i = y * width + x;
    return pixels[i * 4 + 3] ? rgbAt(pixels, i) : -1;
  };
  const columns = [0, 0];
  const rows = [0, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (x > 0 && colour(x, y) !== colour(x - 1, y)) columns[x & 1]++;
      if (y > 0 && colour(x, y) !== colour(x, y - 1)) rows[y & 1]++;
    }
  return (
    Math.max(...columns) / (columns[0] + columns[1]) +
    Math.max(...rows) / (rows[0] + rows[1]) -
    1
  );
};

/** Numbers for one drawing, no verdicts. A drawing's pixels never change in place, so they are measured once */
const known = new WeakMap<Buffer, { hang: number; measures: Measures }>();
export const measure = (drawing: Drawing): Measures => {
  const hit = known.get(drawing.pixels);
  if (hit?.hang === drawing.hang) return hit.measures;
  const measures = count(drawing);
  known.set(drawing.pixels, { hang: drawing.hang, measures });
  return measures;
};

function count(drawing: Drawing): Measures {
  const { width, height, pixels, hang } = drawing;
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
  let steps = 0;
  let faint = 0;
  let lines = 0;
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
        if (colours[i][0] < DARK) dark++;
      }
      for (const next of [right, down]) {
        if (next < 0) continue;
        const step = distance(colours[i], colours[next]);
        if (step === 0) continue;
        steps++;
        if (step < FAINT) faint++;
      }
      let line = false;
      for (const [p, q] of [
        [left, right],
        [up, down],
      ]) {
        if (p < 0 || q < 0) continue;
        const before = colours[i][0] - colours[p][0];
        const after = colours[i][0] - colours[q][0];
        // Lighter than both sides or darker than both
        if (
          before * after > 0 &&
          Math.min(Math.abs(before), Math.abs(after)) > LINE
        )
          line = true;
        const across = distance(colours[p], colours[q]);
        if (across <= 0.14) continue;
        contrasts++;
        const a = distance(colours[p], colours[i]);
        const b = distance(colours[i], colours[q]);
        // On the straight line between its two neighbours, and close to neither
        if (a + b < across * 1.06 && a > across * 0.25 && b > across * 0.25)
          between++;
      }
      if (line) lines++;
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
    smudge: faint / Math.max(1, steps) / (Math.max(1, lines) / area),
    darkEdge: dark / edge,
    translucent,
    missing: missingPixels(drawing).length,
    doubled: doubleSize(drawing),
    offBalance: x < from ? from - x : x > to ? x - to : 0,
    gap: Math.max(0, floor - under),
  };
}
