import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  type Actors,
  Arena,
  type StrikeKind,
  drawingOf,
  lengthOf,
} from './arena';
import { type ArenaId, PORTRAIT, PORTRAITS, arenaCast } from './cast';
import { loadActor } from './load';

const people = await Promise.all(
  (Object.keys(PORTRAITS) as ArenaId[]).map(loadActor),
);
const CASTS: Actors[] = people.flatMap(left =>
  people.map(right => ({ left, right })),
);
const JO_BO: Actors = {
  left: await loadActor('pm-jo'),
  right: await loadActor('dev-bo'),
};
const KINDS: StrikeKind[] = ['attack', 'epic'];

const everyStrike = (
  check: (cast: Actors, side: 0 | 1, kind: StrikeKind) => void,
) => {
  for (const cast of CASTS)
    for (const side of [0, 1] as const)
      for (const kind of KINDS)
        it(`${(side ? cast.right : cast.left).id} against ${(side ? cast.left : cast.right).id}, ${side ? 'from the right' : 'from the left'}: ${kind}`, () =>
          check(cast, side, kind));
};

/** Sixtieths of a second a strike takes in the game, to its hit and to its end */
const played = (
  cast: Actors,
  side: 0 | 1,
  kind: StrikeKind,
  short: boolean,
  rush = false,
) => {
  const arena = new Arena(cast);
  let steps = 0;
  let hit: number | null = null;
  arena.listen({ onHit: () => (hit ??= steps) });
  arena.strike(side, kind, short);
  if (rush) arena.rush();
  while (arena.busy && steps < 2000) {
    steps++;
    arena.step();
  }
  return { hit, steps };
};

describe('a strike', () => {
  everyStrike((cast, side, kind) => {
    const arena = new Arena(cast);
    let hits = 0;
    arena.listen({ onHit: () => hits++ });
    arena.start(side, kind);
    let ticks = 0;
    while (arena.busy) {
      arena.tick();
      assert.ok(++ticks < 1200, 'it ends');
      for (const f of arena.fighters) {
        assert.ok(
          Number.isInteger(f.x) && Number.isInteger(f.y),
          'whole pixels',
        );
        assert.ok(f.y >= 0, 'nobody sinks into the floor');
        assert.ok(drawingOf(f), 'a drawing there is');
      }
    }
    assert.equal(hits, 1, 'it lands once');
    // Everybody is back where they stood, in the light
    for (const f of arena.fighters)
      assert.deepEqual([f.x, f.y, f.flip, f.stuck], [0, 0, false, false]);
    assert.equal(arena.dark, 0);
    for (let i = 0; i < 300; i++) arena.tick();
    assert.deepEqual(arena.effects, [], 'nothing is left lying about');
  });
});

describe('the pace', () => {
  it('hurries an everyday attack to under two seconds, and lands it within one', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const) {
        const short = played(cast, side, 'attack', true);
        const full = played(cast, side, 'attack', false);
        assert.ok(short.steps <= 150, `${short.steps}`);
        assert.ok(short.hit! <= 60, `${short.hit}`);
        assert.ok(short.steps < full.steps || full.steps <= 150);
      }
  });

  it('runs a full one as it is drawn', () => {
    assert.equal(
      played(JO_BO, 0, 'epic', false).steps,
      lengthOf(JO_BO, 0, 'epic').length,
    );
  });

  it('hurries on when asked, and still lands', () => {
    const rushed = played(JO_BO, 0, 'epic', false, true);
    assert.ok(rushed.steps < 130, `${rushed.steps}`);
    assert.notEqual(rushed.hit, null);
  });
});

describe('a finishing move', () => {
  it('says its name, and takes it down again', () => {
    const arena = new Arena(JO_BO);
    const said: (string | null)[] = [];
    arena.listen({ onTitle: title => said.push(title) });
    arena.strike(0, 'epic', false);
    while (arena.busy) arena.tick();
    assert.deepEqual(said, ['The Backlog', null]);
  });

  it('gives way to the next thing: a new strike starts from the guard', () => {
    const arena = new Arena(JO_BO);
    arena.strike(0, 'epic', false);
    for (let i = 0; i < 200; i++) arena.tick();
    arena.strike(1, 'attack', true);
    assert.equal(arena.fighters[0].x, 0);
    assert.equal(arena.dark, 0);
    assert.deepEqual(arena.effects, []);
  });
});

describe('a gesture', () => {
  it('talks until it is hushed', () => {
    const arena = new Arena(JO_BO);
    arena.gesture(1, 'talk');
    for (let i = 0; i < 500; i++) arena.tick();
    assert.equal(arena.fighters[1].drawing, 'k2');
    arena.hush();
    for (let i = 0; i < 10; i++) arena.tick();
    assert.equal(arena.busy, false);
  });

  it('leaves the loser on the floor', () => {
    const arena = new Arena(JO_BO);
    arena.gesture(0, 'lose');
    for (let i = 0; i < 2000; i++) arena.tick();
    assert.equal(arena.fighters[0].drawing, 'k6');
  });
});

describe('who fights in the arena', () => {
  it('takes a duel only when both are drawn for it', () => {
    assert.deepEqual(arenaCast('pm-jo', 'dev-bo', 'meeting'), {
      left: 'pm-jo',
      right: 'dev-bo',
      scene: 'meeting',
    });
    assert.equal(arenaCast('pm-jo', 'boss', 'office'), null);
    assert.equal(arenaCast('boss', 'dev-bo', 'floor'), null);
  });

  it('knows each face without the drawings, inside the guard', () => {
    for (const { id, drawings } of people) {
      const [x, y] = PORTRAITS[id];
      const { k1 } = drawings;
      assert.ok(x >= k1.x && x + PORTRAIT <= k1.x + k1.width, id);
      assert.ok(y >= k1.y && y + PORTRAIT <= k1.y + k1.height, id);
    }
  });
});
