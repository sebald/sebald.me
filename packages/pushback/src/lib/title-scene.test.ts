import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  TITLE_PICTURES,
  type TitleShape,
  createTitleScene,
  tallShift,
} from './title-scene';

const SHAPES = Object.keys(TITLE_PICTURES) as TitleShape[];

const looks = (shape: TitleShape, ticks: number, strike = false) => {
  const scene = createTitleScene(shape);
  if (strike) scene.strike();
  return Array.from({ length: ticks }, () => {
    const { rain, rings, ...rest } = scene.look();
    const look = {
      ...rest,
      rain: rain.map(({ x, y }) => ({ x, y })),
      rings: rings.map(({ x, y }) => ({ x, y })),
    };
    scene.step();
    return look;
  });
};

describe('the main screen’s picture', () => {
  it('moves the same way every time', () => {
    for (const shape of SHAPES)
      assert.deepEqual(looks(shape, 900), looks(shape, 900));
  });

  it('lets the rain land on the street', () => {
    for (const shape of SHAPES) {
      const { from, to } = TITLE_PICTURES[shape].ground;
      const rings = looks(shape, 600).flatMap(look => look.rings);
      assert.ok(rings.length > 0);
      assert.ok(rings.every(({ y }) => y >= from && y < to));
    }
  });

  it('strikes once, brightest first, and is calm within 350 ms', () => {
    const flashes = looks('wide', 60, true).map(look => look.flash);
    assert.equal(flashes[0], 1);
    assert.ok(flashes.slice(21).every(flash => flash === 0));
    // It grows brighter again only once: a flash and its echo
    const rises = flashes.filter((f, i) => i > 0 && f > flashes[i - 1]!);
    assert.equal(rises.length, 1);
  });

  it('shows the bolt for less time than its light', () => {
    const struck = looks('wide', 60, true);
    const bolt = struck.filter(look => look.bolt).length;
    const light = struck.filter(look => look.flash > 0).length;
    assert.ok(bolt > 0 && bolt < light);
  });

  it('shows the boss for longer than the light on the sky', () => {
    const struck = looks('wide', 60, true);
    const seen = struck.filter(look => look.seen > 0).length;
    const light = struck.filter(look => look.flash > 0).length;
    assert.ok(seen >= 36 && seen > light);
    assert.equal(struck.at(-1)!.seen, 0);
  });

  it('rains from the top of a higher stage too', () => {
    const scene = createTitleScene('tall', 130);
    let highest = 0;
    for (let i = 0; i < 300; i++) {
      scene.step();
      for (const { y } of scene.look().rain) highest = Math.min(highest, y);
    }
    assert.ok(highest <= -130);
  });

  it('stands its street over the bar, the logo on the stage', () => {
    // A phone's rows: an SE's, a common one's, a tall one's
    assert.deepEqual([468, 568, 710].map(tallShift), [-62, 0, 130]);
  });

  it('has no lightning of its own, and none left once calmed', () => {
    assert.ok(looks('wide', 2000).every(look => look.flash === 0));
    const scene = createTitleScene('wide');
    scene.strike();
    scene.calm();
    assert.equal(scene.look().flash, 0);
    assert.equal(scene.look().seen, 0);
    assert.equal(scene.look().bolt, false);
  });
});
