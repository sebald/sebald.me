import { GHOST_THERE, ghostKeeps } from '../lib/buddy';
import type { Sprite } from './sheets';

/** Eyes and mouth are the only dark pixels in these rows of the figure, from its top */
const FACE = { top: 9, bottom: 24, dark: 70 } as const;

const cut = ({ canvas, meta }: Sprite, part: number): Sprite => {
  const { width, height } = canvas;
  const copy = document.createElement('canvas');
  copy.width = width;
  copy.height = height;
  const ctx = copy.getContext('2d');
  if (!ctx) throw new Error('No 2d context');
  ctx.drawImage(canvas, 0, 0);
  const image = ctx.getImageData(0, 0, width, height);
  const { data } = image;
  const dark = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    return (
      data[i + 3]! > 0 &&
      0.3 * data[i]! + 0.59 * data[i + 1]! + 0.11 * data[i + 2]! < FACE.dark
    );
  };
  const gone: number[] = [];
  meta.cells.forEach(({ box }, cell) => {
    // Each eye and the mouth keep a pixel of white round them: alone, dark
    // on a dark room or on the window, they could not be seen
    const face = new Set<number>();
    for (let y = box.y + FACE.top; y < box.y + FACE.bottom; y++)
      for (let x = box.x; x < box.x + box.width; x++) {
        const at = cell * meta.cell.width + x;
        if (!dark(at, y)) continue;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) face.add((y + dy) * width + at + dx);
      }
    for (let y = box.y; y < box.y + box.height; y++) {
      const up = (box.y + box.height - 1 - y) / box.height;
      for (let x = box.x; x < box.x + box.width; x++) {
        const i = y * width + cell * meta.cell.width + x;
        if (!face.has(i) && !ghostKeeps(part, up, x, y)) gone.push(i);
      }
    }
  });
  for (const i of gone) data[i * 4 + 3] = 0;
  ctx.putImageData(image, 0, 0);
  return { canvas: copy, meta };
};

const parts = new WeakMap<Sprite, Map<number, Sprite>>();

/** The ghost's sheet with only this part of it left */
export const ghostSheet = (sprite: Sprite, part: number): Sprite => {
  if (part >= GHOST_THERE) return sprite;
  const made = parts.get(sprite) ?? new Map<number, Sprite>();
  parts.set(sprite, made);
  const sheet = made.get(part) ?? cut(sprite, part);
  made.set(part, sheet);
  return sheet;
};
