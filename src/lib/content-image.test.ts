import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, it } from 'node:test';

// sharp is no direct dependency, resolve the copy that ships with Next
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const NOTES = 'content/notes';
const scenes = readdirSync(NOTES)
  .map(note => join(NOTES, note))
  .filter(dir => existsSync(join(dir, 'scene.webp')));

const pixels = (file: string, options = {}) =>
  sharp(readFileSync(file), options)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

describe('still.webp', () => {
  for (const dir of scenes) {
    it(`is the first frame of the scene in ${dir}`, async () => {
      const [still, scene] = await Promise.all([
        pixels(join(dir, 'still.webp')),
        pixels(join(dir, 'scene.webp'), { page: 0 }),
      ]);
      assert.deepEqual(
        [still.info.width, still.info.height],
        [scene.info.width, scene.info.height],
      );
      // The still merges colours: each of the frame's has exactly one in the
      // still. In another frame, or after an edit, some pixels break that
      const merged = new Map<number, number>();
      let wrong = 0;
      for (let i = 0; i < scene.data.length; i += 3) {
        const colour = scene.data.readUIntBE(i, 3);
        const shown = still.data.readUIntBE(i, 3);
        if (!merged.has(colour)) merged.set(colour, shown);
        else if (merged.get(colour) !== shown) wrong++;
      }
      assert.equal(wrong, 0, 'run still.mjs again');
      // The rule alone would accept a still in one flat colour
      let difference = 0;
      for (let i = 0; i < scene.data.length; i++)
        difference += Math.abs(scene.data[i] - still.data[i]);
      assert.ok(difference / scene.data.length < 1.5, 'run still.mjs again');
      assert.ok(statSync(join(dir, 'still.webp')).size <= 35_000);
    });
  }
});
