import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  GHOST,
  GHOST_POSES,
  type GhostPose,
  MIN_DENSITY,
} from '../assets/manifest';
import {
  dissolved,
  dotFor,
  ENTERS,
  FACE,
  GONE,
  type Level,
  leavesFrom,
  RESTS,
  WHOLE,
} from './ghost-dissolve';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  ensureAlpha: () => { raw: () => { toBuffer: () => Promise<Buffer> } };
};

const WIDTH = GHOST.width * MIN_DENSITY;

const pixels = (pose: GhostPose) =>
  sharp(
    fileURLToPath(
      new URL(`../assets/sources/pixel/ghost/${pose}.png`, import.meta.url),
    ),
  )
    .ensureAlpha()
    .raw()
    .toBuffer();

const LEVELS: readonly Level[] = [0, 1, 2, 3, 4, 5, 6];

/** The indices of the art pixels that show */
const shownAt = (data: Buffer, level: Level, dot = 1) => {
  const left = dissolved(data, WIDTH, level, dot);
  return Array.from({ length: left.length / 4 }, (_, i) => i).filter(
    i => left[i * 4 + 3] !== 0,
  );
};

const rows = (shown: number[]) => shown.map(i => Math.floor(i / WIDTH));

describe('the ghost dissolving', () => {
  it('leaves in under 300 ms, its face alone for the last 80', () => {
    const steps = leavesFrom(WHOLE);
    assert.deepEqual(steps[0], { level: 5, at: 0 });
    assert.deepEqual(
      steps.map(({ level }) => level),
      [5, 4, 3, 2, FACE, GONE],
    );
    const [face, gone] = steps.slice(-2);
    assert.equal(gone!.at - face!.at, 80);
    assert.ok(gone!.at < 300);
  });

  it('enters as it leaves, the other way round', () => {
    const end = ENTERS.at(-1)!;
    assert.deepEqual(end, { level: WHOLE, at: leavesFrom(WHOLE).at(-1)!.at });
    assert.deepEqual(ENTERS[0], { level: FACE, at: 0 });
    assert.deepEqual(
      ENTERS.slice(0, -1).map(({ level }) => level),
      leavesFrom(WHOLE)
        .slice(0, -1)
        .map(({ level }) => level)
        .toReversed(),
    );
  });

  it('leaves from the picture it had come to, never showing more again', () => {
    for (const level of LEVELS) {
      const steps = leavesFrom(level);
      if (level === GONE) {
        assert.deepEqual(steps, []);
        continue;
      }
      assert.equal(steps[0]!.at, 0);
      assert.equal(steps[0]!.level, Math.max(level - 1, FACE));
      assert.equal(steps.at(-1)!.level, GONE);
    }
  });

  it('comes into the corner 150 to 300 ms after the press', () => {
    assert.equal(RESTS[0]!.at, 150);
    assert.deepEqual(RESTS.at(-1), { level: WHOLE, at: 300 });
  });

  it('goes from the tail up, each picture a part of the one before', async () => {
    for (const pose of GHOST_POSES) {
      const data = await pixels(pose);
      for (const dot of [1, 2]) {
        const shown = LEVELS.map(level => shownAt(data, level, dot));
        assert.deepEqual(shown[GONE], []);
        for (const level of LEVELS.slice(1)) {
          const more = new Set(shown[level]);
          assert.ok(more.size > shown[level - 1]!.length, `${pose} ${level}`);
          assert.ok(shown[level - 1]!.every(i => more.has(i)));
        }
        const lowest = (level: Level) => Math.max(...rows(shown[level]!));
        assert.ok(lowest(4) > lowest(3) && lowest(3) > lowest(2), pose);
        // Its brow is there until the last picture before the face
        assert.equal(Math.min(...rows(shown[2]!)) < 18, true, pose);
      }
    }
  });

  it('keeps both eyes and the mouth with white round them, in every pose, and nothing else', async () => {
    for (const pose of GHOST_POSES) {
      const data = await pixels(pose);
      const face = shownAt(data, FACE);
      const spots = face.map(i => [i % WIDTH, Math.floor(i / WIDTH)] as const);
      for (const [x, y] of spots)
        assert.ok(x > 20 && x < 45 && y > 18 && y < 37, `${pose} ${x},${y}`);
      const white = face.filter(i => data[i * 4]! > 200);
      assert.ok(white.length > 20, `${pose}: seen on dark ground`);
      const eyes = spots.filter(([, y]) => y < 30).map(([x]) => x);
      const mouth = spots.filter(([, y]) => y >= 30);
      assert.ok(Math.max(...eyes) - Math.min(...eyes) > 8, `${pose}: two eyes`);
      assert.ok(mouth.length > 3, `${pose}: a mouth`);
    }
  });

  it('draws in dots of whole device pixels', () => {
    // An art pixel of 1.5 device pixels has dots two of them wide
    assert.equal(dotFor(1.5), 2);
    assert.equal(dotFor(3), 1);
    assert.equal(dotFor(0.75), 4);
    assert.equal(dotFor(1.0000001), 1);
  });
});
