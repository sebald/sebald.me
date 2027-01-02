import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';

// sharp is no direct dependency, resolve the copy that ships with Next
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const DIR = 'src/app/_river';
const BLOCK = 16;

describe('stills', () => {
  for (const sky of ['day', 'dawn', 'night', 'blue']) {
    it(`shows the ${sky} scene with its sun or moon`, async () => {
      const file = `${DIR}/stills/${sky}.avif`;
      const scene = await sharp(`${DIR}/${sky}.webp`)
        .composite([{ input: `${DIR}/${sky}-light.webp` }])
        .png()
        .toBuffer();
      const [a, b] = await Promise.all(
        [scene, file].map(image =>
          sharp(image)
            .removeAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true }),
        ),
      );
      const { width, height } = a.info;
      assert.deepEqual([b.info.width, b.info.height], [width, height]);
      // By block, as a missing sun or moon vanishes in the whole picture's
      // average. Lossy, so the worst block is off by 2 to 4 of 255, without
      // the sun or moon by 15 or more
      const blocks = new Map<string, number>();
      for (let i = 0; i < a.data.length; i++) {
        const pixel = Math.floor(i / 3);
        const x = Math.floor((pixel % width) / BLOCK);
        const y = Math.floor(pixel / width / BLOCK);
        const off = Math.abs(a.data[i] - b.data[i]) / (BLOCK * BLOCK * 3);
        blocks.set(`${x},${y}`, (blocks.get(`${x},${y}`) ?? 0) + off);
      }
      assert.ok(
        Math.max(...blocks.values()) < 6,
        'run scripts/river-stills.mjs',
      );
      assert.ok(statSync(file).size <= 33_000);
    });
  }
});
