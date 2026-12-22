import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  GHOST,
  GHOST_POSES,
  GHOST_TIP,
  type GhostPose,
  MIN_DENSITY,
} from './manifest';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  ensureAlpha: () => { raw: () => { toBuffer: () => Promise<Buffer> } };
};

const WIDTH = GHOST.width * MIN_DENSITY;
const HEIGHT = GHOST.height * MIN_DENSITY;

/** Whether a pose paints an art pixel */
const painted = async (pose: GhostPose) => {
  const path = fileURLToPath(
    new URL(`sources/pixel/ghost/${pose}.png`, import.meta.url),
  );
  const data = await sharp(path).ensureAlpha().raw().toBuffer();
  assert.equal(data.length, WIDTH * HEIGHT * 4, pose);
  return (x: number, y: number) =>
    x >= 0 && x < WIDTH && y >= 0 && data[(y * WIDTH + x) * 4 + 3] === 255;
};

const BEYOND = {
  left: [-1, 0],
  right: [1, 0],
  up: [0, -1],
  down: [0, 1],
} as const;

describe('the floating ghost', () => {
  it('keeps its head in one place, with nothing above it', async () => {
    for (const pose of GHOST_POSES) {
      const on = await painted(pose);
      const row = (y: number) =>
        Array.from({ length: WIDTH }, (_, x) => x).filter(x => on(x, y));
      const top = Array.from({ length: HEIGHT }, (_, y) => y).find(
        y => row(y).length > 0,
      )!;
      assert.equal(top, 12, pose);
      // At the brow, above every arm but the raised one
      const brow = row(18).filter(x => x > 20 && x < 46);
      assert.ok(Math.abs(brow[0]! - 22) <= 1, `${pose} ${brow[0]}`);
      assert.ok(Math.abs(brow.at(-1)! - 43) <= 1, `${pose} ${brow.at(-1)}`);
    }
  });

  it('ends its finger at the tip the manifest names', async () => {
    for (const direction of ['left', 'right', 'up', 'down'] as const) {
      const on = await painted(direction);
      const [dx, dy] = BEYOND[direction];
      const { x, y } = GHOST_TIP[direction];
      const at = (step: number) =>
        on(
          Math.floor(x * MIN_DENSITY + dx * step),
          Math.floor(y * MIN_DENSITY + dy * step),
        );
      assert.ok(at(-0.5), `${direction}: the tip is on the finger`);
      for (const step of [0.5, 1.5, 2.5])
        assert.ok(!at(step), `${direction}: nothing beyond the tip`);
      const beside = (step: number) =>
        on(
          Math.floor(x * MIN_DENSITY - dx * 0.5 + dy * step),
          Math.floor(y * MIN_DENSITY - dy * 0.5 + dx * step),
        );
      assert.ok(
        !beside(-3) && !beside(3),
        `${direction}: as thin as a finger there`,
      );
    }
  });
});
