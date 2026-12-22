import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { REVEAL_SCENES } from '../lib/incident';
import { MIN_DENSITY, REVEAL, SCENE } from './manifest';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  metadata: () => Promise<{ width?: number; height?: number }>;
};

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const sizeOfFile = async (name: string) => {
  const { width, height } = await sharp(
    here(`endings/${name}.webp`),
  ).metadata();
  return { width, height };
};

const POSES = 3;

describe('endings', () => {
  it('has every room, at MIN_DENSITY', async () => {
    for (const room of REVEAL_SCENES)
      assert.deepEqual(await sizeOfFile(`scene-${room}`), {
        width: SCENE.width * MIN_DENSITY,
        height: SCENE.height * MIN_DENSITY,
      });
  });

  it('has a sheet of three poses for every culprit there is', async () => {
    const folder = here('../incidents');
    const culprits = readdirSync(folder)
      .filter(file => /^inc-\d+\.json$/.test(file))
      .map(file => {
        const { cast, culprit } = JSON.parse(
          readFileSync(`${folder}/${file}`, 'utf8'),
        ) as {
          cast: { id: string; character: string }[];
          culprit: string;
        };
        return cast.find(({ id }) => id === culprit)?.character ?? culprit;
      });
    assert.ok(culprits.length > 0);
    for (const id of new Set(culprits))
      assert.deepEqual(
        await sizeOfFile(id),
        {
          width: REVEAL.width * POSES * MIN_DENSITY,
          height: REVEAL.height * MIN_DENSITY,
        },
        id,
      );
  });
});
