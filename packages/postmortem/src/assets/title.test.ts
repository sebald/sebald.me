import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { MIN_DENSITY, TITLE } from './manifest';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  ensureAlpha: () => {
    raw: () => {
      toBuffer: (options: { resolveWithObject: true }) => Promise<{
        data: Buffer;
        info: { width: number; height: number };
      }>;
    };
  };
};

type Name = keyof typeof TITLE;
type Box = { x: number; y: number; width: number; height: number };

/** Free of photos, thread and lamp, in stage pixels: for logo and menu, and the fiction line */
const FREE: Record<Name, Box[]> = {
  wide: [
    { x: 56, y: 28, width: 208, height: 114 },
    { x: 104, y: 142, width: 112, height: 72 },
    { x: 0, y: 191, width: 320, height: 23 },
  ],
  tall: [{ x: 0, y: 86, width: 320, height: 714 }],
  'tall-photos': [
    { x: 0, y: 0, width: 320, height: 8 },
    { x: 0, y: 188, width: 320, height: 68 },
  ],
};

const channel = (value: number) =>
  value / 255 <= 0.04045
    ? value / 255 / 12.92
    : ((value / 255 + 0.055) / 1.055) ** 2.4;

const luminance = (r: number, g: number, b: number) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

/** Blip's `--bui-text`, #c9c4b4 */
const TEXT = luminance(0xc9, 0xc4, 0xb4);

const read = (name: Name) =>
  sharp(fileURLToPath(new URL(`title/${name}.webp`, import.meta.url)))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

type Picture = Awaited<ReturnType<typeof read>>;

/** Calls back for each image pixel of a box given in stage pixels */
const visit = (
  { info }: Picture,
  name: Name,
  { x, y, width, height }: Box,
  each: (at: number) => void,
) => {
  const k = info.width / TITLE[name].width;
  for (let row = Math.ceil(y * k); row < Math.floor((y + height) * k); row++)
    for (let col = Math.ceil(x * k); col < Math.floor((x + width) * k); col++)
      each((row * info.width + col) * 4);
};

const at = ({ data }: Picture, i: number) => [
  data[i] ?? 0,
  data[i + 1] ?? 0,
  data[i + 2] ?? 0,
  data[i + 3] ?? 0,
];

/** More than the cork's own specks and fade differ from one pixel to the next */
const EDGE = 20;

const NAMES = Object.keys(TITLE) as Name[];

describe('the title’s background', () => {
  for (const name of NAMES) {
    it(`has the manifest's proportions, finely enough: ${name}`, async () => {
      const { info } = await read(name);
      const { width, height } = TITLE[name];
      assert.equal(info.width * height, info.height * width);
      assert.ok(info.width >= width * MIN_DENSITY);
    });

    it(`hangs nothing where logo, menu and text go: ${name}`, async () => {
      const picture = await read(name);
      for (const box of FREE[name])
        visit(picture, name, box, i => {
          const [r = 0, g = 0, b = 0, alpha = 0] = at(picture, i);
          if (alpha === 0) return;
          assert.equal(alpha, 255, `a shadow at ${i / 4}`);
          const [r2 = 0, g2 = 0, b2 = 0] = at(picture, i + 4);
          if ((i / 4 + 1) % picture.info.width === 0) return;
          const step = Math.max(
            Math.abs(r - r2),
            Math.abs(g - g2),
            Math.abs(b - b2),
          );
          assert.ok(step < EDGE, `an edge at ${i / 4}: ${step}`);
        });
    });
  }

  it('is dark enough for text without a veil', async () => {
    for (const name of ['wide', 'tall'] as const) {
      const picture = await read(name);
      for (const box of FREE[name])
        visit(picture, name, box, i => {
          const [r = 0, g = 0, b = 0] = at(picture, i);
          const contrast = (TEXT + 0.05) / (luminance(r, g, b) + 0.05);
          assert.ok(contrast >= 4.5, `${name}: ${contrast.toFixed(1)}`);
        });
    }
  });
});
