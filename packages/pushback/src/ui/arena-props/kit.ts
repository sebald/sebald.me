import type { Fighter } from '../../lib/arena/arena';
import type { ArenaId, Drawing } from '../../lib/arena/cast';
import type { Effect } from '../../lib/arena/effects';
import type { SceneId } from '../../lib/characters';

export const INK = '#211a36';
export const LIGHT = '#fff3c4';
export const GLOW = '#ffb63d';

/** A sticky note's paper and its shaded corner: gold, orange, pink, blue */
export const NOTES = [
  ['#ffd84f', '#ecaa34'],
  ['#ff7b3d', '#c9512a'],
  ['#e8468f', '#a82c6c'],
  ['#35b8d0', '#22809c'],
] as const;

export type Colours = Record<string, string>;

const context = (canvas: HTMLCanvasElement, readback: boolean) => {
  const ctx = readback
    ? canvas.getContext('2d', { willReadFrequently: true })
    : canvas.getContext('2d');
  if (!ctx) throw new Error('No 2d context');
  ctx.imageSmoothingEnabled = false;
  return ctx;
};

export const canvasOf = (width: number, height: number, readback = false) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: context(canvas, readback) };
};

/** Pre-bakes a pixel-art sprite with its 1px ink outline onto a cached canvas */
export const bakeArt = (
  rows: readonly string[],
  c: Colours,
): HTMLCanvasElement => {
  const w = rows[0]!.length;
  const h = rows.length;
  const { canvas, ctx } = canvasOf(w + 2, h + 2);
  const on = (i: number, j: number) => {
    const cell = rows[j]?.[i];
    return cell !== undefined && cell !== '.';
  };
  for (let j = -1; j <= h; j++) {
    for (let i = -1; i <= w; i++) {
      if (on(i, j)) {
        ctx.fillStyle = c[rows[j]![i]!]!;
        ctx.fillRect(i + 1, j + 1, 1, 1);
      } else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) {
        ctx.fillStyle = INK;
        ctx.fillRect(i + 1, j + 1, 1, 1);
      }
    }
  }
  return canvas;
};

export const lazy = <T>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};

/** One effect of each kind, painted from its age */
export type Effects = {
  [K in Effect['kind']]?: (e: Extract<Effect, { kind: K }>) => void;
};

/** What every painter draws with: whole pixels on the arena's canvas */
export interface Kit {
  ctx: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, colour: string) => void;
  /** A small picture written as text, with an ink line round it */
  art: (rows: readonly string[], x: number, y: number, c: Colours) => void;
  /** Draws a pre-baked sprite canvas centred on `(x, y)` */
  stamp: (sprite: HTMLCanvasElement, x: number, y: number) => void;
  /** A sticky note in one of its four folds: in one of `NOTES`, or a paper and shade of its own */
  note: (
    fold: number,
    x: number,
    y: number,
    colour?: number | readonly [string, string],
  ) => void;
  line: (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    dot: (x: number, y: number, i: number) => void,
  ) => void;
  scene: SceneId;
  /** Anybody's sheet, for what is made of the other one */
  sheetOf: (id: ArenaId) => HTMLImageElement;
  disc: (x: number, y: number, r: number, colour: string) => void;
}

/** A drawing of the person's own sheet, standing on `y` */
export const sprite = (
  ctx: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  from: Omit<Drawing, 'foot'>,
  x: number,
  y: number,
  d: number,
) => {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(d, 1);
  ctx.drawImage(
    sheet,
    from.x,
    from.y,
    from.width,
    from.height,
    -from.anchor,
    -from.height,
    from.width,
    from.height,
  );
  ctx.restore();
};

/** What only one person brings along, loaded with them */
export interface Props {
  /** Drawn under the fighters, and over them */
  under?: Effects;
  over?: Effects;
  /** The empty chair, behind whoever fell out of it */
  chair?: (x: number, f: Fighter, sheet: CanvasImageSource) => void;
  /** Another sheet with the same drawings */
  dye?: (f: Fighter) => CanvasImageSource;
  /** Another picture in place of the drawing: a square, centred on its place */
  instead?: (f: Fighter) => HTMLCanvasElement | null;
}

export type MakeProps = (kit: Kit, sheet: HTMLImageElement) => Props;
