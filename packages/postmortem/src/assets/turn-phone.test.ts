import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  MIN_DENSITY,
  TURN_PHONE,
  TURN_PHONE_POSES,
  TURN_PHONE_STEPS,
} from './manifest';
import { readPicture } from './read-picture';

const picture = await readPicture('turn-phone.webp');

/** An image pixel's colour, 0 where nothing is painted */
const at = (x: number, y: number) => {
  const { data, width } = picture;
  const i = (y * width + x) * 4;
  return data[i + 3] === 0 ? 0 : data.readUInt32BE(i);
};

describe('the phone that turns upright', () => {
  it('has whole art pixels, each inside one picture', () => {
    const boxes = TURN_PHONE_POSES.map(pose => TURN_PHONE[pose]);
    const right = Math.max(...boxes.map(({ x, width }) => x + width));
    assert.equal(picture.width, right * MIN_DENSITY);
    for (let y = 0; y < picture.height; y++)
      for (let x = 0; x < picture.width; x++) {
        const [artX, artY] = [x, y].map(n => Math.floor(n / MIN_DENSITY)) as [
          number,
          number,
        ];
        assert.equal(at(x, y), at(artX * MIN_DENSITY, artY * MIN_DENSITY));
        if (at(x, y))
          assert.ok(
            boxes.some(
              box =>
                artX >= box.x && artX < box.x + box.width && artY < box.height,
            ),
            `${artX},${artY}`,
          );
      }
  });

  it('paints every picture', () => {
    for (const pose of TURN_PHONE_POSES) {
      const { x, width, height } = TURN_PHONE[pose];
      const middle = (Math.floor(height / 2) + 4) * MIN_DENSITY;
      const painted = Array.from({ length: width }, (_, column) =>
        at((x + column) * MIN_DENSITY, middle),
      ).filter(Boolean);
      assert.ok(painted.length >= 20, pose);
    }
  });

  it('turns from sideways to upright and rests there', () => {
    const poses = TURN_PHONE_STEPS.map(({ pose }) => pose);
    assert.deepEqual(poses, ['sideways', 'tilted', 'rising', 'upright']);
    assert.ok(TURN_PHONE_STEPS.at(-1)!.ms >= 1000);
  });
});
