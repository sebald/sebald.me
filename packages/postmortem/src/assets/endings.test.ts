import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { REVEAL_SCENES } from '../lib/incident';
import { GHOST_CELLS, MIN_DENSITY, POSE_CELL, REVEAL, SCENE } from './manifest';

interface Picture {
  data: Buffer;
  info: { width: number; height: number };
}

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  ensureAlpha: () => {
    raw: () => {
      toBuffer: (options: { resolveWithObject: true }) => Promise<Picture>;
    };
  };
};

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const read = (path: string) =>
  sharp(here(path)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

/** One value per art pixel, 0 where nothing is painted */
const artPixels = (
  { data, info }: Picture,
  step: number,
  { x, width }: { x: number; width: number },
): number[][] =>
  Array.from({ length: info.height / step }, (_, row) =>
    Array.from({ length: width }, (_, column) => {
      const at = (row * step * info.width + (x + column) * step) * 4;
      return data[at + 3] === 0 ? 0 : data.readUInt32BE(at);
    }),
  );

/** Cuts the empty rows above and the empty columns beside a figure */
const trimmed = (rows: number[][]): number[][] => {
  const painted = rows.filter(row => row.some(Boolean));
  const columns = painted[0]!
    .map((_, x) => x)
    .filter(x => painted.some(row => row[x]));
  return painted.map(row => row.slice(columns[0], columns.at(-1)! + 1));
};

const culprits = [
  ...new Set(
    readdirSync(here('../incidents'))
      .filter(file => /^inc-\d+\.json$/.test(file))
      .map(file => {
        const { cast, culprit } = JSON.parse(
          readFileSync(here(`../incidents/${file}`), 'utf8'),
        ) as {
          cast: { id: string; character: string }[];
          culprit: string;
        };
        return cast.find(({ id }) => id === culprit)?.character ?? culprit;
      }),
  ),
];

describe('endings', () => {
  for (const room of REVEAL_SCENES)
    it(`packs the ${room} scene from its source, at MIN_DENSITY`, async () => {
      const packed = await read(`endings/scene-${room}.webp`);
      const source = await read(`sources/pixel/endings/scene-${room}.png`);
      assert.equal(packed.info.width, SCENE.width * MIN_DENSITY);
      assert.equal(packed.info.height, SCENE.height * MIN_DENSITY);
      const whole = { x: 0, width: SCENE.width };
      assert.deepEqual(
        artPixels(packed, MIN_DENSITY, whole),
        artPixels(source, 1, whole),
      );
    });

  for (const id of culprits)
    it(`packs every pose of ${id} into its own cell, on the ground`, async () => {
      const packed = await read(`endings/${id}.webp`);
      const cells = Object.entries(POSE_CELL);
      assert.equal(
        packed.info.width,
        REVEAL.width * cells.length * MIN_DENSITY,
      );
      assert.equal(packed.info.height, REVEAL.height * MIN_DENSITY);
      for (const [pose, cell] of cells) {
        const source = await read(`sources/pixel/endings/${id}-${pose}.png`);
        const drawn = artPixels(packed, MIN_DENSITY, {
          x: cell * REVEAL.width,
          width: REVEAL.width,
        });
        assert.ok(drawn.at(-1)!.some(Boolean), `${pose} floats`);
        assert.deepEqual(
          trimmed(drawn),
          trimmed(artPixels(source, 1, { x: 0, width: source.info.width })),
          pose,
        );
      }
    });

  it('packs the ghost, its head at the same height in every cell', async () => {
    const packed = await read('endings/ghost.webp');
    const cells = [
      ['hover-1', GHOST_CELLS.hover[0]],
      ['hover-2', GHOST_CELLS.hover[1]],
      ['point', GHOST_CELLS.point],
    ] as const;
    const tops: number[] = [];
    for (const [pose, cell] of cells) {
      const source = await read(`sources/pixel/endings/ghost-${pose}.png`);
      const drawn = artPixels(packed, MIN_DENSITY, {
        x: cell * REVEAL.width,
        width: REVEAL.width,
      });
      tops.push(drawn.findIndex(row => row.some(Boolean)));
      assert.deepEqual(
        trimmed(drawn),
        trimmed(artPixels(source, 1, { x: 0, width: source.info.width })),
        pose,
      );
    }
    assert.equal(new Set(tops).size, 1);
  });

  // Node cannot import the pictures, so this reads the list as text.
  it('hands every culprit and every room their own picture', () => {
    const code = readFileSync(here('art.ts'), 'utf8');
    const handsOut = (key: string, file: string) => {
      const name = code.match(
        new RegExp(`import (\\w+) from './endings/${file}\\.webp'`),
      )?.[1];
      assert.ok(name, `${file} is not imported`);
      const entry =
        key === name ? `\n  ${key},` : `\n  (?:'${key}'|${key}): ${name},`;
      assert.match(code, new RegExp(entry), key);
    };
    for (const id of culprits) handsOut(id, id);
    for (const room of REVEAL_SCENES) handsOut(room, `scene-${room}`);
    assert.match(code, /import ghost from '.\/endings\/ghost\.webp'/);
  });
});
