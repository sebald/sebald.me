import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { describe, it } from 'node:test';

import { PEOPLE } from '../lib/cast';
import { REVEAL_SCENES } from '../lib/incident';
import type { SheetMeta } from './art';
import { PORTRAIT, REVEAL, REVEAL_SPRITES, SCENE } from './manifest';
import { portraitBox } from './portrait';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const ASSETS = import.meta.dirname;

const meta = (id: string): SheetMeta =>
  JSON.parse(readFileSync(join(ASSETS, 'sheets', `${id}.json`), 'utf8'));

const size = async (file: string) => {
  const { width, height } = await sharp(file).metadata();
  return { width, height };
};

const assertInside = (m: SheetMeta) => {
  for (const [i, { box }] of m.cells.entries())
    assert.ok(
      box.x >= 0 &&
        box.y >= 0 &&
        box.x + box.width <= m.cell.width &&
        box.y + box.height <= m.cell.height,
      `cell ${i}`,
    );
};

const COPIED = PEOPLE.filter(
  id => !(REVEAL_SPRITES as readonly string[]).includes(id),
);

describe('sheets copied from Pushback', () => {
  for (const id of COPIED) {
    it(`${id}: six 72 by 112 cells with a face to talk with`, async () => {
      const m = meta(id);
      assert.deepEqual(m.cell, { width: 72, height: 112 });
      assert.equal(m.count, 6);
      assert.equal(m.cells.length, 6);
      assert.ok(m.features?.mouth, 'mouth');
      assert.deepEqual(await size(join(ASSETS, 'sheets', `${id}.png`)), {
        width: 72 * 6,
        height: 112,
      });
    });
  }

  it('ghost: three cells, hover, hover, point', async () => {
    const m = meta('ghost');
    assert.deepEqual(m.cell, REVEAL);
    assert.equal(m.count, 3);
    assertInside(m);
    assert.deepEqual(await size(join(ASSETS, 'sheets', 'ghost.png')), {
      width: m.cell.width * 3,
      height: m.cell.height,
    });
  });
});

const topRow = async (id: string, cell: SheetMeta['cell']) => {
  const { data, info } = await sharp(join(ASSETS, 'sheets', `${id}.png`))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let y = 0; y < cell.height; y++)
    for (let x = 0; x < cell.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > 0) return y;
  throw new Error(`${id} is empty`);
};

describe('portraits cut from the copied sheets', () => {
  for (const id of [...COPIED, 'ghost']) {
    it(`${id}: the whole head, inside the idle cell`, async () => {
      const m = meta(id);
      const box = portraitBox(m);
      assert.deepEqual({ width: box.width, height: box.height }, PORTRAIT);
      assert.ok(box.x >= 0 && box.x + box.width <= m.cell.width, 'x');
      assert.ok(box.y >= 0 && box.y + box.height <= m.cell.height, 'y');
      assert.ok(box.y < (await topRow(id, m.cell)), 'room above the head');
    });
  }
});

describe('reveal scenes', () => {
  const rooms: Record<string, number> = JSON.parse(
    readFileSync(join(ASSETS, 'scenes', 'rooms.json'), 'utf8'),
  );

  it('has a factor for each scene and nothing else', () => {
    assert.deepEqual(Object.keys(rooms).sort(), [...REVEAL_SCENES].sort());
  });

  for (const scene of REVEAL_SCENES) {
    it(`${scene}: a loop, its 1x frames, a poster and a factor`, async () => {
      const dir = resolve(ASSETS, 'scenes', scene);
      for (const file of ['scene.webp', 'scene-1x.webp', 'poster.png'])
        assert.ok(existsSync(join(dir, file)), file);
      assert.ok(rooms[scene]! > 0 && rooms[scene]! <= 1);
      assert.deepEqual(await size(join(dir, 'scene-1x.webp')), SCENE);
      const big = { width: SCENE.width * 8, height: SCENE.height * 8 };
      assert.deepEqual(await size(join(dir, 'scene.webp')), big);
      assert.deepEqual(await size(join(dir, 'poster.png')), big);
    });
  }
});
