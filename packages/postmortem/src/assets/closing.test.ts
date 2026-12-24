import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { CLOSING, CLOSING_CALM, MIN_DENSITY } from './manifest';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  removeAlpha: () => {
    raw: () => {
      toBuffer: (options: { resolveWithObject: true }) => Promise<{
        data: Buffer;
        info: { width: number; height: number };
      }>;
    };
  };
};

const read = (path: string) =>
  sharp(fileURLToPath(new URL(path, import.meta.url)))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

type Picture = Awaited<ReturnType<typeof read>>;

const at = ({ data, info }: Picture, x: number, y: number) => [
  ...data.subarray((y * info.width + x) * 3, (y * info.width + x) * 3 + 3),
];

const channel = (value: number) =>
  value / 255 <= 0.04045
    ? value / 255 / 12.92
    : ((value / 255 + 0.055) / 1.055) ** 2.4;

const luminance = ([r = 0, g = 0, b = 0]: number[]) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

/** Blip's `--bui-text-bright` is lighter still */
const TEXT = luminance([0xc9, 0xc4, 0xb4]);

/** The joints between the tiles are the lightest there */
const LARGE_TEXT = 3;

describe('the closing screen’s background', () => {
  for (const name of ['wide', 'tall'] as const) {
    it(`has the manifest's proportions, finely enough: ${name}`, async () => {
      const { info } = await read(`closing/${name}.webp`);
      const { width, height } = CLOSING[name];
      assert.equal(info.width * height, info.height * width);
      assert.ok(info.width >= width * MIN_DENSITY);
    });

    it(`is the approved painting to the pixel, on the bottom edge: ${name}`, async () => {
      const [picture, painting] = await Promise.all([
        read(`closing/${name}.webp`),
        read(`sources/pixel/closing/fridge-${name}.png`),
      ]);
      const k = picture.info.width / painting.info.width;
      const from = picture.info.height / k - painting.info.height;
      for (let y = 0; y < painting.info.height; y++)
        for (let x = 0; x < painting.info.width; x++)
          assert.deepEqual(
            at(picture, x * k, (from + y) * k),
            at(painting, x, y),
          );
    });

    it(`is dark enough for text where it is calm: ${name}`, async () => {
      const picture = await read(`closing/${name}.webp`);
      const k = picture.info.width / CLOSING[name].width;
      const { x, width, top, bottom } = CLOSING_CALM[name];
      const { height } = CLOSING[name];
      for (let row = (height - top) * k; row < (height - bottom) * k; row++)
        for (let col = x * k; col < (x + width) * k; col++) {
          const colour = at(picture, Math.floor(col), Math.floor(row));
          const contrast = (TEXT + 0.05) / (luminance(colour) + 0.05);
          assert.ok(contrast >= LARGE_TEXT, `${col} ${row}: ${contrast}`);
        }
    });
  }
});
