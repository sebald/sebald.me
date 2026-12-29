import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { GHOST } from '../assets/manifest';
import { around, floatSpot } from './float-spot';
import { area } from './room-signs';

const stages = {
  desktop: { stage: { width: 960, height: 642 }, art: 3, px: 3 },
  phone: { stage: { width: 375, height: 553 }, art: 2, px: 1.17 },
};

describe('where the floating ghost goes', () => {
  for (const [name, { stage, art, px }] of Object.entries(stages)) {
    const cell = { width: 24 * art, height: 22 * art };
    const bubble = { width: 100 * px + 120, height: 110 };
    const ghostSize = { width: GHOST.width * art, height: GHOST.height * art };

    it(`${name}: points at any cell of the board, hiding neither it nor itself, all on the stage`, () => {
      for (let row = 0; row < 6; row++)
        for (let column = 0; column < 6; column++) {
          const target = {
            x: 10 + column * cell.width,
            y: 40 + row * cell.height,
            ...cell,
          };
          const at = floatSpot({
            stage,
            art,
            px,
            bubble,
            targets: [target],
            obstacles: [{ box: target, weight: 50 }],
          });
          assert.ok(at, `${row} ${column}`);
          const ghost = { ...at.ghost, ...ghostSize };
          const words = { ...at.bubble, ...bubble };
          assert.equal(area(words, target), 0, `${row} ${column}`);
          assert.equal(area(words, ghost), 0, `${row} ${column}`);
          assert.ok(area(ghost, target) < area(target, target) * 0.1);
          for (const box of [ghost, words]) {
            assert.ok(box.x >= 0 && box.x + box.width <= stage.width);
            assert.ok(box.y >= 0 && box.y + box.height <= stage.height);
          }
        }
    });

    it(`${name}: the tail comes from the ghost`, () => {
      const target = { x: stage.width / 2, y: stage.height / 2, ...cell };
      const at = floatSpot({
        stage,
        art,
        px,
        bubble,
        targets: [target],
        obstacles: [{ box: target, weight: 50 }],
      })!;
      assert.notEqual(at.bubble.side, null);
      const middle = at.ghost.x + ghostSize.width / 2;
      assert.ok(Math.abs(at.bubble.x + at.bubble.tail - middle) < 1e-6);
    });
  }

  it('points at a whole room from outside it, wherever the room is on a small phone', () => {
    // The stage of a phone 320 wide, its board from edge to edge
    const stage = { width: 320, height: 568 };
    const art = 2;
    const cell = { width: 24 * art, height: 22 * art };
    const bubble = { width: 262, height: 120 };
    const ghostSize = { width: GHOST.width * art, height: GHOST.height * art };
    for (let wide = 1; wide <= 4; wide++)
      for (let high = 1; high <= 4; high++)
        for (let left = 0; left + wide <= 6; left++)
          for (let top = 0; top + high <= 6; top++) {
            const cells = Array.from({ length: wide * high }, (_, i) => ({
              x: 16 + (left + (i % wide)) * cell.width,
              y: 58 + (top + Math.floor(i / wide)) * cell.height,
              ...cell,
            }));
            const at = floatSpot({
              stage,
              art,
              px: 1,
              bubble,
              targets: around(cells),
              obstacles: cells.map(box => ({ box, weight: 500 })),
            });
            const place = `${wide} by ${high} at ${left} ${top}`;
            assert.ok(at, place);
            const body = { ...at.ghost, ...ghostSize };
            for (const box of cells)
              assert.ok(area(body, box) < area(box, box) * 0.1, place);
          }
  });

  it('keeps off what matters most', () => {
    const { stage, art, px } = stages.desktop;
    const target = { x: 400, y: 300, width: 72, height: 66 };
    const statement = { x: 400, y: 0, width: 560, height: 290 };
    const at = floatSpot({
      stage,
      art,
      px,
      bubble: { width: 300, height: 120 },
      targets: [target],
      obstacles: [
        { box: target, weight: 50 },
        { box: statement, weight: 50 },
      ],
    })!;
    const words = { ...at.bubble, width: 300, height: 120 };
    assert.equal(area(words, statement), 0);
  });

  it('only talks where there is no room beside what it should point at', () => {
    const { stage, art, px } = stages.phone;
    const at = floatSpot({
      stage,
      art,
      px,
      bubble: { width: 250, height: 110 },
      targets: [{ x: 0, y: stage.height + 40, width: stage.width, height: 40 }],
      obstacles: [],
    });
    assert.equal(at?.ghost.pose, 'talk');
  });

  it('points only the way it may, over whatever that hides', () => {
    const { stage, art, px } = stages.phone;
    const target = { x: 0, y: 360, width: 44, height: 0 };
    const room = {
      stage,
      art,
      px,
      bubble: { width: 250, height: 110 },
      targets: [target],
      obstacles: [{ box: { x: 0, y: 0, width: 375, height: 360 }, weight: 50 }],
    };
    assert.notEqual(floatSpot(room)?.ghost.pose, 'down');
    assert.equal(floatSpot({ ...room, only: 'down' })?.ghost.pose, 'down');
  });

  it('stands just so high that its bubble ends over the bar, where the steps between are too wide', () => {
    const { stage, px } = stages.phone;
    const bubble = { width: 309, height: 148 };
    const face = { x: 72, y: 307, width: 46, height: 46 };
    const hint = { x: 188, y: 509, width: 94, height: 44 };
    const room = {
      stage,
      art: 2.55,
      px,
      bubble,
      targets: [],
      obstacles: [
        { box: { x: 65, y: 1, width: 245, height: 295 }, weight: 50 },
        { box: face, weight: 500 },
        { box: hint, weight: 500 },
      ],
    };
    const at = floatSpot({ ...room, snug: true, noTail: 1000 });
    assert.ok(at?.bubble.side);
    for (const box of [face, hint])
      assert.equal(area({ ...at.bubble, ...bubble }, box), 0);
    const without = floatSpot({ ...room, noTail: 1000 });
    assert.ok(area({ ...without!.bubble, ...bubble }, hint) > 0);
  });

  it('finds a gap just high enough for the ghost with its bubble beside it', () => {
    const { stage, art, px } = stages.phone;
    const bubble = { width: 250, height: 110 };
    const list = { x: 0, y: 0, width: 375, height: 317 };
    const bar = { x: 0, y: 433, width: 375, height: 120 };
    const at = floatSpot({
      stage,
      art,
      px,
      bubble,
      targets: [],
      obstacles: [
        { box: list, weight: 8 },
        { box: bar, weight: 8 },
      ],
    })!;
    const words = { ...at.bubble, ...bubble };
    assert.equal(area(words, list) + area(words, bar), 0);
  });
});
