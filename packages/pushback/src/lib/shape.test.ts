import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { ARENA, type ArenaId, PORTRAITS } from './arena/cast';
import { loadActor } from './arena/load';
import { LEAST, shapeFor } from './shape';
import { LAYOUT } from './stage';

const people = await Promise.all(
  (Object.keys(PORTRAITS) as ArenaId[]).map(loadActor),
);

/** Every stage from the least up, to a very wide and a very tall one */
const everyShape = (
  check: (
    shape: ReturnType<typeof shapeFor>,
    at: { columns: number; rows: number; name: string },
  ) => void,
) => {
  for (let columns = LEAST.width; columns <= 700; columns += 7)
    for (let rows = LEAST.height; rows <= 420; rows++)
      check(shapeFor(columns, rows), {
        columns,
        rows,
        name: `${columns} by ${rows}`,
      });
};

describe('the stage in the window’s shape', () => {
  it('hides nobody’s head behind the names', () => {
    const under = LAYOUT.names.y + LAYOUT.names.height;
    everyShape(({ feet }, { name }) => {
      for (const { id, drawings } of people)
        for (const { height, down } of [drawings.k1, drawings.k2])
          assert.ok(feet - (height - down) > under, `${id} on ${name}`);
    });
  });

  it('keeps both fighters in the picture, but for a chair’s back', () => {
    everyShape(({ room, frame }, { name }) => {
      for (const { id, drawings } of people) {
        const { anchor, width } = drawings.k1;
        // The left one stands at 90, the right one, turned round, at 390
        const back = room.left + 90 - anchor;
        const front = room.left + 390 + anchor;
        assert.ok(back >= frame.left - 10, `${id} on ${name}: ${back}`);
        assert.ok(front <= frame.left + frame.width + 10, `${id} on ${name}`);
        assert.ok(room.left + 90 + width < room.left + 390, id);
      }
    });
  });

  it('keeps whoever is down in the picture, lying and beaten', () => {
    everyShape(({ room, feet, frame }, { name }) => {
      for (const { id, drawings, back = 0 } of people)
        for (const [drawing, by] of [
          [drawings.h5, 0],
          [drawings.k6, back],
        ] as const) {
          const from = room.left + 90 - by - drawing.anchor;
          assert.ok(from >= frame.left - 20, `${id} on ${name}: ${from}`);
          const top = feet - (drawing.height - drawing.down);
          assert.ok(top > LAYOUT.names.y + LAYOUT.names.height, id);
        }
    });
  });

  it('leaves the replies room under the feet, inside the frame', () => {
    everyShape(({ feet, reply, frame }, { rows, name }) => {
      assert.ok(reply.height >= 62, `${name}: ${reply.height}`);
      assert.ok(reply.top > feet && reply.top + reply.height < rows, name);
      assert.ok(reply.left > frame.left, name);
      assert.ok(reply.left + reply.width < frame.left + frame.width, name);
    });
  });

  it('covers the frame with the paintings, down to the box', () => {
    everyShape(({ room, picture, frame, reply }, { rows, name }) => {
      for (const { left, width, top } of [room, picture]) {
        assert.ok(left <= frame.left, name);
        assert.ok(left + width >= frame.left + frame.width, name);
        assert.ok(top <= 0, name);
      }
      assert.ok(room.top + room.height >= reply.top, name);
      if (rows <= picture.height)
        assert.ok(picture.top + picture.height >= rows, name);
    });
  });

  it('fills a window up to the paintings’ width, and stays calm beyond', () => {
    assert.deepEqual(shapeFor(411, 225).frame, { left: 0, width: 411 });
    assert.deepEqual(shapeFor(ARENA.width, 242).frame, {
      left: 0,
      width: ARENA.width,
    });
    assert.deepEqual(shapeFor(573, 216).frame, { left: 46, width: 480 });
  });
});
