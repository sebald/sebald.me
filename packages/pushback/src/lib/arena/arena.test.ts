import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  type Actors,
  Arena,
  type StrikeKind,
  drawingOf,
  lengthOf,
} from './arena';
import { ARENA, type ArenaId, PORTRAIT, PORTRAITS } from './cast';
import { loadActor } from './load';
import { LIPS } from './mouths';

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
        assert.ok(f.y >= 0 || f.below, 'nobody sinks into the floor');
        assert.ok(drawingOf(f), 'a drawing there is');
      }
    }
    assert.equal(hits, 1, 'it lands once');
    // Everybody is back where they stood, in the light
    for (const f of arena.fighters)
      assert.deepEqual(
        [f.x, f.y, f.flip, f.stuck, f.below],
        [0, 0, false, false, false],
      );
    assert.equal(arena.dark, 0);
    for (let i = 0; i < 300; i++) arena.tick();
    assert.deepEqual(arena.effects, [], 'nothing is left lying about');
  });
});

describe('the deciding strike', () => {
  /** The whole end: the blow, then the verdict; what the loser is seen as */
  const ending = (cast: Actors, side: 0 | 1, kind: StrikeKind) => {
    const arena = new Arena(cast);
    const loser = arena.fighters[side ? 0 : 1];
    const seen: string[] = [];
    let hit = false;
    arena.listen({ onHit: () => (hit = true) });
    const tick = () => {
      arena.tick();
      if (hit && seen.at(-1) !== loser.drawing) seen.push(loser.drawing);
    };
    arena.strike(side, kind, false, true);
    let ticks = 0;
    let gap = 0;
    while (arena.busy) {
      if (loser.chair) gap = Math.abs(loser.chair.x - loser.x);
      tick();
      assert.ok(++ticks < 1200, 'it ends');
    }
    const down = loser.beaten;
    const at = loser.x;
    arena.gesture(loser.side, 'lose');
    for (let i = 0; i < 400; i++) tick();
    return { loser, seen, down, at, gap };
  };

  it('leaves whoever a finishing move knocks down where they fell', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const) {
        const { loser, seen, down, at } = ending(cast, side, 'epic');
        const who = `${loser.actor.id} after ${(side ? cast.right : cast.left).id}`;
        assert.ok(down, who);
        assert.equal(loser.drawing, 'k6', who);
        assert.equal(loser.x, at, who);
        // Never on their feet again: once seated, seated
        assert.equal(seen.indexOf('k6'), seen.length - 1, `${who}: ${seen}`);
        assert.ok(!seen.includes('k1'), `${who}: ${seen}`);
        // All of them in the picture
        const { anchor, width } = drawingOf(loser);
        const back = loser.base + loser.dir * (loser.x - anchor);
        for (const edge of [back, back + loser.dir * width])
          assert.ok(edge >= 0 && edge <= ARENA.width, `${who}: ${edge}`);
      }
  });

  it('rolls the chair back under whoever is beaten in one', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const) {
        const { loser, gap } = ending(cast, side, 'epic');
        if (loser.actor.seated) assert.ok(gap <= 4, `${gap}`);
      }
  });

  it('ends on the floor after an everyday attack too', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const)
        assert.equal(ending(cast, side, 'attack').loser.drawing, 'k6');
  });

  it('takes its time once they are down, however hurried the blow', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const) {
        const arena = new Arena(cast);
        const loser = arena.fighters[side ? 0 : 1];
        arena.strike(side, 'epic', false, true);
        arena.rush();
        let floor = 0;
        while (arena.busy) {
          arena.step();
          if (!loser.beaten && /^(h5|h6|w)/.test(loser.drawing)) floor++;
        }
        assert.ok(loser.beaten);
        assert.ok(floor >= 18, `${loser.actor.id} ${floor}`);
      }
  });

  it('shows what comes between, even to somebody who hurries', () => {
    for (const actor of people.filter(({ between }) => between)) {
      const arena = new Arena({ left: actor, right: JO_BO.right });
      const seen = new Map<string, number>();
      arena.strike(1, 'epic', false, true);
      while (arena.busy) {
        arena.rush();
        arena.step();
        const { drawing } = arena.fighters[0];
        seen.set(drawing, (seen.get(drawing) ?? 0) + 1);
      }
      for (const id of actor.between!)
        assert.ok(seen.get(id)! >= 2, `${actor.id} ${id} ${seen.get(id)}`);
    }
  });

  it('lets the next strike start from the guard', () => {
    const arena = new Arena(JO_BO);
    arena.strike(0, 'epic', false, true);
    while (arena.busy) arena.tick();
    arena.strike(0, 'attack', true);
    assert.equal(arena.fighters[1].beaten, false);
    while (arena.busy) arena.tick();
    assert.equal(arena.fighters[1].drawing, 'k1');
  });
});

describe('the pace', () => {
  it('hurries an everyday attack to under two seconds, and lands it within one', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const) {
        const short = played(cast, side, 'attack', true);
        const full = played(cast, side, 'attack', false);
        // The last opponent may take his time
        const { id } = side ? cast.right : cast.left;
        const most = id === 'boss' ? 192 : 150;
        assert.ok(short.steps <= most, `${id} ${short.steps}`);
        assert.ok(short.hit! <= 60, `${short.hit}`);
        assert.ok(short.steps < full.steps || full.steps <= most);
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

  it('opens and closes the mouth while talking, and only then', () => {
    const arena = new Arena(JO_BO);
    const talker = arena.fighters[1];
    arena.gesture(
      1,
      'talk',
      'I had a long look at it, and it is not on the roadmap. Not this year, and not the next one.',
    );
    const seen = new Set<string | null>();
    for (let i = 0; i < 220; i++) {
      arena.tick();
      if (talker.drawing === 'k2') seen.add(talker.mouth);
      assert.equal(arena.fighters[0].mouth, null);
    }
    assert.deepEqual([...seen].sort(), ['half', 'open', 'shut']);
    arena.hush();
    for (let i = 0; i < 10; i++) arena.tick();
    assert.equal(talker.mouth, null);
  });

  it('has a mouth that changes for everybody, inside the drawing', () => {
    for (const { id, drawings } of people) {
      for (const drawing of ['k2', 'k3'] as const) {
        const lips = LIPS[id][drawing];
        if (!lips) continue;
        const { width, height } = drawings[drawing];
        assert.ok(Object.keys(lips).length > 0, `${id} ${drawing}`);
        for (const [y, x, pixels] of Object.values(lips).flat()) {
          assert.ok(y < height && x + pixels.length <= width, `${id} ${y}`);
          for (const c of pixels) assert.ok(LIPS[id].colours[c], `${id} ${c}`);
        }
      }
    }
  });

  it('leaves the loser on the floor', () => {
    const arena = new Arena(JO_BO);
    arena.gesture(0, 'lose');
    for (let i = 0; i < 2000; i++) arena.tick();
    assert.equal(arena.fighters[0].drawing, 'k6');
  });
});

describe('who fights in the arena', () => {
  it('knows each face without the drawings, inside the guard', () => {
    for (const { id, drawings } of people) {
      const [x, y] = PORTRAITS[id];
      const { k1 } = drawings;
      assert.ok(x >= k1.x && x + PORTRAIT <= k1.x + k1.width, id);
      assert.ok(y >= k1.y && y + PORTRAIT <= k1.y + k1.height, id);
    }
  });
});
