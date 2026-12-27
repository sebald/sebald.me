import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CLOSING, CLOSING_CALM, MIN_DENSITY } from './manifest';
import { contrast, luminance, type Picture, readPicture } from './read-picture';

const at = ({ data, width }: Picture, x: number, y: number) => {
  const i = (y * width + x) * 4;
  return [data[i]!, data[i + 1]!, data[i + 2]!] as const;
};

/** Blip's `--bui-text-bright` is lighter still */
const TEXT = luminance([0xc9, 0xc4, 0xb4]);

/** The joints between the tiles are the lightest there */
const LARGE_TEXT = 3;

describe('the closing screen’s background', () => {
  for (const name of ['wide', 'tall'] as const) {
    it(`has the manifest's proportions, finely enough: ${name}`, async () => {
      const picture = await readPicture(`closing/${name}.webp`);
      const { width, height } = CLOSING[name];
      assert.equal(picture.width * height, picture.height * width);
      assert.ok(picture.width >= width * MIN_DENSITY);
    });

    it(`is the approved painting to the pixel, on the bottom edge: ${name}`, async () => {
      const [picture, painting] = await Promise.all([
        readPicture(`closing/${name}.webp`),
        readPicture(`sources/pixel/closing/fridge-${name}.png`),
      ]);
      const k = picture.width / painting.width;
      const from = picture.height / k - painting.height;
      for (let y = 0; y < painting.height; y++)
        for (let x = 0; x < painting.width; x++)
          assert.deepEqual(
            at(picture, x * k, (from + y) * k),
            at(painting, x, y),
          );
    });

    it(`is dark enough for text where it is calm: ${name}`, async () => {
      const picture = await readPicture(`closing/${name}.webp`);
      const k = picture.width / CLOSING[name].width;
      const { x, width, top, bottom } = CLOSING_CALM[name];
      const { height } = CLOSING[name];
      for (let row = (height - top) * k; row < (height - bottom) * k; row++)
        for (let col = x * k; col < (x + width) * k; col++) {
          const colour = at(picture, Math.floor(col), Math.floor(row));
          const reached = contrast(TEXT, luminance(colour));
          assert.ok(reached >= LARGE_TEXT, `${col} ${row}: ${reached}`);
        }
    });
  }
});
