import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { MIN_DENSITY, TITLE } from './manifest';
import { contrast, luminance, type Picture, readPicture } from './read-picture';

type Name = keyof typeof TITLE;
type Box = { x: number; y: number; width: number; height: number };

/**
 * Where text may lie, in stage pixels. Photos and thread may hang there too.
 * On a tall stage of any height the text moves over the photos' whole layer
 */
const TEXT_PLACES: Record<Name, Box[]> = {
  wide: [
    { x: 100, y: 90, width: 120, height: 80 },
    { x: 20, y: 196, width: 280, height: 18 },
  ],
  tall: [{ x: 0, y: 186, width: 320, height: 614 }],
  'tall-photos': [{ x: 0, y: 0, width: 320, height: 384 }],
};

/** Blip's `--bui-text`, #c9c4b4 */
const TEXT = luminance([0xc9, 0xc4, 0xb4]);

const read = (name: Name | `${Name}-lit`) => readPicture(`title/${name}.webp`);

/** Calls back for each image pixel of a box given in stage pixels */
const visit = (
  picture: Picture,
  name: Name,
  { x, y, width, height }: Box,
  each: (at: number) => void,
) => {
  const k = picture.width / TITLE[name].width;
  for (let row = Math.ceil(y * k); row < Math.floor((y + height) * k); row++)
    for (let col = Math.ceil(x * k); col < Math.floor((x + width) * k); col++)
      each((row * picture.width + col) * 4);
};

const at = ({ data }: Picture, i: number) => [
  data[i] ?? 0,
  data[i + 1] ?? 0,
  data[i + 2] ?? 0,
  data[i + 3] ?? 0,
];

const NAMES = Object.keys(TITLE) as Name[];

describe('the title’s background', () => {
  for (const name of NAMES) {
    it(`has the manifest's proportions, finely enough: ${name}`, async () => {
      const picture = await read(name);
      const { width, height } = TITLE[name];
      assert.equal(picture.width * height, picture.height * width);
      assert.ok(picture.width >= width * MIN_DENSITY);
    });

    it(`is only ever brightened by the lamp, pixel on pixel: ${name}`, async () => {
      const [wall, lit] = await Promise.all([read(name), read(`${name}-lit`)]);
      assert.deepEqual([lit.width, lit.height], [wall.width, wall.height]);
      for (let i = 0; i < lit.data.length; i += 4) {
        const [r = 0, g = 0, b = 0, alpha = 0] = at(lit, i);
        const [wr = 0, wg = 0, wb = 0, there = 0] = at(wall, i);
        if (alpha === 0) continue;
        assert.ok(r + g + b > wr + wg + wb && alpha === there, `at ${i / 4}`);
      }
    });

    it(`is dark enough for text without a veil: ${name}`, async () => {
      const picture = await read(name);
      for (const box of TEXT_PLACES[name])
        visit(picture, name, box, i => {
          const [r = 0, g = 0, b = 0, alpha = 0] = at(picture, i);
          if (alpha === 0) return;
          const reached = contrast(TEXT, luminance([r, g, b]));
          assert.ok(reached >= 4.5, `at ${i / 4}: ${reached.toFixed(1)}`);
        });
    });
  }
});
