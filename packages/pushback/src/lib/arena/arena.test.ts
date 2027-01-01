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
import type { Of } from './effects';
import { loadActor } from './load';
import { LIPS } from './mouths';
import { BEHIND } from './steps';
import { stillFor } from './still';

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

describe('at rest', () => {
  /** From the drawing's back to the stage's edge, from its front to the middle */
  const gaps = (cast: Actors, side: 0 | 1) => {
    const f = new Arena(cast).fighters[side];
    const { anchor, width } = drawingOf(f);
    const place = side ? ARENA.width - f.base : f.base;
    return {
      edge: place - anchor,
      middle: ARENA.width / 2 - (place - anchor + width),
    };
  };

  it('has everybody clear of the edge and near the middle, on both sides', () => {
    for (const who of people)
      for (const side of [0, 1] as const) {
        const { edge, middle } = gaps({ left: who, right: who }, side);
        assert.ok(edge >= 50, `${who.id} to the edge: ${edge}`);
        assert.ok(middle >= 50 && middle <= 90, `${who.id}: ${middle}`);
      }
  });
});

describe('what crosses the whole stage', () => {
  /** How far short of the other one's place it is as it hits */
  const short = (cast: Actors, side: 0 | 1, kind: StrikeKind) => {
    const arena = new Arena(cast);
    const f = arena.fighters[side];
    const foe = arena.foe(f);
    let gap: number | null = null;
    arena.listen({
      onHit: () => {
        const thing = arena.effects.find(
          e => e.kind === 'wave' || e.kind === 'roller',
        ) as { x: number } | undefined;
        gap ??= (foe.base - (thing?.x ?? f.base + f.dir * f.x)) * f.dir;
      },
    });
    arena.start(side, kind);
    while (arena.busy) arena.tick();
    return gap!;
  };

  for (const [id, kind] of [
    ['dev-sam', 'attack'],
    ['pm-jo', 'epic'],
    ['pm-piet', 'epic'],
  ] as const)
    it(`hits everybody where they stand: ${id}'s ${kind}`, () => {
      const seen = CASTS.filter(({ left }) => left.id === id).flatMap(
        ({ left, right }) => [
          short({ left, right }, 0, kind),
          short({ left: right, right: left }, 1, kind),
        ],
      );
      // A step of the wave or the roller, no more
      assert.ok(Math.max(...seen) - Math.min(...seen) <= 7, `${seen}`);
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

  it('knocks down whoever it hits, with any move, and there they stay', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const)
        for (const kind of KINDS) {
          const { loser, seen, down, at } = ending(cast, side, kind);
          const who = `${loser.actor.id} after ${(side ? cast.right : cast.left).id}'s ${kind}`;
          assert.ok(down, who);
          assert.equal(loser.drawing, 'k6', who);
          assert.equal(loser.x, at, who);
          // Never on their feet again: once seated, seated
          assert.equal(seen.indexOf('k6'), seen.length - 1, `${who}: ${seen}`);
          const floor = seen.lastIndexOf('h5');
          assert.ok(!seen.slice(floor + 1).includes('k1'), `${who}: ${seen}`);
          // All of them in the picture
          const { anchor, width } = drawingOf(loser);
          const back = loser.base + loser.dir * (loser.x - anchor);
          for (const edge of [back, back + loser.dir * width])
            assert.ok(edge >= 0 && edge <= ARENA.width, `${who}: ${edge}`);
        }
  });

  it('rolls the chair back under whoever is beaten in one', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const)
        for (const kind of KINDS) {
          const { loser, gap } = ending(cast, side, kind);
          if (loser.actor.seated) assert.ok(gap <= 4, `${gap}`);
        }
  });

  it('drops whoever an everyday attack beats inside the smallest stage', () => {
    for (const cast of CASTS.filter(({ left }) => left.id !== 'boss')) {
      const arena = new Arena(cast);
      const [, loser] = arena.fighters;
      arena.strike(0, 'attack', false, true);
      while (arena.busy) {
        arena.tick();
        if (arena.down === null) continue;
        const out = drawingOf(loser).anchor - loser.x - BEHIND;
        assert.ok(out <= 0, `${loser.actor.id} after ${cast.left.id}: ${out}`);
      }
    }
  });

  it('throws nobody towards the one who hit them', () => {
    // Piet's rug and Ines's tape pull the loser forward, on purpose
    const pulls = ['pm-piet', 'designer-ines', 'boss'];
    for (const cast of CASTS.filter(({ left }) => !pulls.includes(left.id))) {
      const arena = new Arena(cast);
      const [, loser] = arena.fighters;
      arena.strike(0, 'attack', false, true);
      let from: number | null = null;
      while (arena.down === null) {
        arena.tick();
        if (!/^[hk]4$/.test(loser.drawing)) from = null;
        else from ??= loser.x;
        // Out of a chair one slips off the front of the seat
        const most = loser.actor.seated ? 12 : 0;
        if (from !== null)
          assert.ok(
            loser.x - from <= most,
            `${loser.actor.id} after ${cast.left.id}: ${from} to ${loser.x}`,
          );
      }
    }
  });

  /** The blow up to where it is called, and what is seen there */
  const called = (cast: Actors, side: 0 | 1, kind: StrikeKind) => {
    const arena = new Arena(cast);
    const winner = arena.fighters[side];
    const loser = arena.foe(winner);
    arena.strike(side, kind, false, true);
    let ticks = 0;
    let down: number | null = null;
    while (!arena.settled) {
      arena.tick();
      if (arena.down !== null) down ??= ticks;
      assert.ok(++ticks < 1200, 'it is called');
    }
    return { arena, winner, loser, breath: ticks - down! };
  };

  /** The longest the picture holds, and when the loser hits the floor */
  const weight = (cast: Actors, kind: StrikeKind, deciding: boolean) => {
    const arena = new Arena(cast);
    let held = 0;
    let thuds = 0;
    arena.listen({
      onLand: () => {
        thuds++;
        assert.equal(arena.fighters[1].y, 0);
      },
    });
    arena.strike(0, kind, false, deciding);
    while (arena.busy) {
      held = Math.max(held, arena.frozen);
      arena.tick();
    }
    return { held, thuds };
  };

  it('holds the picture on an everyday attack, and lands it once', () => {
    for (const cast of CASTS) {
      const { held, thuds } = weight(cast, 'attack', true);
      const who = `${cast.right.id} after ${cast.left.id}`;
      // Nadia's weight is in the pile and the fall, not in the first card
      assert.equal(held, cast.left.id === 'pm-nadia' ? 5 : 14, who);
      assert.equal(thuds, 1, who);
    }
  });

  it('holds on the blow itself, felt already', () => {
    for (const cast of CASTS) {
      const arena = new Arena(cast);
      const loser = arena.fighters[1];
      arena.strike(0, 'attack', false, true);
      while (arena.busy) {
        arena.tick();
        if (arena.frozen > 10)
          assert.notEqual(
            loser.drawing,
            'k1',
            `${loser.actor.id} after ${cast.left.id}`,
          );
      }
    }
  });

  it('tells a slam that shakes the room by itself from a landing', () => {
    // A wave and a slide end Jo's and Sam's: nobody comes down in them
    const silent = ['pm-jo', 'dev-sam'];
    const slams = ['pm-piet', 'pm-nadia'];
    for (const cast of CASTS) {
      const { id } = cast.left;
      const jolts: boolean[] = [];
      const arena = new Arena(cast);
      arena.listen({ onLand: jolt => jolts.push(jolt) });
      arena.strike(0, 'epic', false, true);
      while (arena.busy) arena.tick();
      assert.deepEqual(
        jolts,
        silent.includes(id) ? [] : [!slams.includes(id)],
        id,
      );
    }
  });

  it('leaves a finishing move its own holds, and lands it once at most', () => {
    for (const cast of CASTS) {
      const last = weight(cast, 'epic', true);
      assert.equal(last.held, weight(cast, 'epic', false).held);
      assert.ok(last.thuds <= 1, `${cast.left.id} ${last.thuds}`);
    }
  });

  it('gives no weight to a blow that decides nothing', () => {
    for (const cast of CASTS)
      for (const kind of KINDS) {
        const { held, thuds } = weight(cast, kind, false);
        // Finishing moves have holds of their own, and so has the
        // Stakeholder, whose everyday attack never ends a duel
        if (kind === 'attack' && cast.left.id !== 'boss')
          assert.ok(held < 14, `${cast.left.id} ${held}`);
        assert.equal(thuds, 0);
      }
  });

  it('is called a breath after the fall, once the winner has finished', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const)
        for (const kind of KINDS) {
          const { winner, loser, breath } = called(cast, side, kind);
          const who = `${loser.actor.id} after ${winner.actor.id}'s ${kind}`;
          assert.ok(breath >= 20, `${who}: ${breath}`);
          assert.match(loser.drawing, /^(h5|h6|w1|w2|k4|k6)$/, who);
          assert.ok(!winner.busy || winner.homeward, who);
        }
  });

  it('is called sooner than everybody is home', () => {
    for (const cast of CASTS) {
      const { arena } = called(cast, 0, 'attack');
      assert.ok(arena.busy, cast.left.id);
    }
  });

  it('lets the winner walk home and the loser lie, whenever it is called', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const)
        for (const kind of KINDS) {
          const { arena, winner, loser } = called(cast, side, kind);
          const at = [winner.x, winner.y];
          arena.gesture(winner.side, 'win');
          arena.gesture(loser.side, 'lose');
          assert.deepEqual([winner.x, winner.y], at);
          const seen = new Set<string>();
          for (let i = 0; i < 700; i++) {
            arena.tick();
            seen.add(winner.drawing);
            assert.ok(!/^(k1|h1|h2|h4)$/.test(loser.drawing), loser.drawing);
          }
          assert.ok(seen.has('k5'), `${winner.actor.id} cheers`);
          assert.deepEqual([winner.x, winner.y], [0, 0]);
          assert.equal(loser.drawing, 'k6');
        }
  });

  it('leaves the winner pleased after the dance, not on guard again', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const) {
        const { arena, winner, loser } = called(cast, side, 'attack');
        arena.gesture(winner.side, 'win');
        arena.gesture(loser.side, 'lose');
        while (arena.busy) arena.tick();
        for (let i = 0; i < 300; i++) {
          assert.equal(winner.drawing, winner.actor.smug ?? 'k3');
          arena.tick();
        }
      }
  });

  it('has nobody blink back on guard once they look pleased', () => {
    for (const cast of CASTS)
      for (const side of [0, 1] as const) {
        const { arena, winner } = called(cast, side, 'attack');
        const pleased = winner.actor.smug ?? 'k3';
        arena.gesture(winner.side, 'win');
        let seen = false;
        while (arena.busy) {
          arena.tick();
          seen ||= winner.drawing === pleased;
          if (seen) assert.equal(winner.drawing, pleased, winner.actor.id);
        }
        assert.ok(seen, winner.actor.id);
      }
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
    assert.deepEqual(lengthOf(JO_BO, 0, 'epic'), lengthOf(JO_BO, 0, 'epic'));
  });

  it('reports an unchanged visual key on idle ticks between breath and blink changes', () => {
    const arena = new Arena(JO_BO);
    arena.tick();
    const first = arena.visualKey();
    assert.notEqual(first, null);
    arena.tick();
    assert.equal(arena.visualKey(), first);
    // Once a strike spawns effects or moves fighters, visualKey is null (always repaint)
    arena.strike(0, 'attack', true);
    for (let i = 0; i < 40 && arena.effects.length === 0; i++) arena.tick();
    assert.equal(arena.visualKey(), null);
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

describe('the end of a duel', () => {
  it('darkens the room in steps, and it stays dark through a win of any length', () => {
    for (const cast of CASTS) {
      const arena = new Arena(cast);
      arena.fall(3);
      arena.gesture(0, 'win');
      arena.gesture(1, 'lose');
      const seen: number[] = [];
      for (let i = 0; i < 900; i++) {
        arena.tick();
        if (seen.at(-1) !== arena.dark) seen.push(arena.dark);
      }
      assert.equal(arena.dark, 3);
      assert.deepEqual(seen, [0, 1, 2, 3]);
    }
  });

  it('is dark at once under reduced motion', () => {
    const arena = new Arena(JO_BO);
    arena.fall(3, true);
    assert.equal(arena.dark, 3);
  });

  it('is light again for the next strike', () => {
    const arena = new Arena(JO_BO);
    arena.fall(2);
    for (let i = 0; i < 60; i++) arena.tick();
    assert.equal(arena.dark, 2);
    arena.strike(0, 'attack', true);
    assert.equal(arena.dark, 0);
    while (arena.busy) arena.tick();
    assert.equal(arena.dark, 0);
  });
});

describe('walking in', () => {
  it('starts with the other one alone, and ends with both at their places', () => {
    for (const cast of CASTS) {
      const arena = new Arena(cast);
      const [left, right] = arena.fighters;
      arena.expect();
      assert.ok(left.base + left.x < 0, 'not there yet');
      assert.notEqual(right.drawing, 'k1');
      arena.gesture(0, 'enter');
      let ticks = 0;
      let startled = false;
      while (arena.busy) {
        arena.tick();
        assert.ok(++ticks < 90, 'within a second and a half');
        assert.ok(Number.isInteger(left.x) && Number.isInteger(left.y));
        startled ||= right.doing === 'caught';
      }
      assert.ok(startled);
      for (let i = 0; i < 90; i++) arena.tick();
      for (const f of arena.fighters) assert.deepEqual([f.x, f.y], [0, 0]);
    }
  });

  it('skipped at any moment, has both where they belong and the other one caught', () => {
    for (let after = 0; after < 70; after++) {
      const arena = new Arena(JO_BO);
      arena.expect();
      arena.gesture(0, 'enter');
      for (let i = 0; i < after; i++) arena.tick();
      arena.arrive();
      arena.gesture(0, 'talk', 'Got a minute?');
      const [left, right] = arena.fighters;
      assert.deepEqual([left.x, left.y], [0, 0], `after ${after}`);
      assert.equal(right.doing, 'caught', `after ${after}`);
      arena.gesture(1, 'talk', 'No.');
      assert.deepEqual([right.x, right.y], [0, 0], `after ${after}`);
    }
  });

  it('is the left one alone in the middle, before the first duel', () => {
    const arena = new Arena(JO_BO);
    arena.alone();
    arena.fall(2);
    arena.gesture(0, 'waits');
    for (let i = 0; i < 200; i++) arena.tick();
    const [left, right] = arena.fighters;
    assert.equal(left.base, ARENA.width / 2);
    assert.ok(right.hidden);
    assert.equal(arena.dark, 2);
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

  it('resets a fighter waiting outside when a talk gesture takes over, but not on enter', () => {
    const arena = new Arena(JO_BO);
    arena.expect();
    const startX = arena.fighters[0].x;
    assert.ok(startX < 0);
    arena.gesture(0, 'enter');
    assert.equal(arena.fighters[0].x, startX);
    arena.gesture(0, 'talk', 'Got a minute?');
    arena.tick();
    assert.deepEqual([arena.fighters[0].x, arena.fighters[0].y], [0, 0]);
  });

  it('records sticky-note landing and paper-jet trail during tick without paint', async () => {
    const arena = new Arena(JO_BO);
    const note = arena.add({
      kind: 'bit',
      x: 100,
      y: ARENA.floor - 4,
      vx: 1,
      vy: 2,
      gravity: 0.2,
      colour: 0,
      seed: 0,
      life: 30,
    });
    const rising = arena.add({
      kind: 'bit',
      x: 100,
      y: ARENA.floor - 4,
      vx: 0,
      vy: -1,
      gravity: 0,
      colour: 1,
      seed: 0,
      rises: true,
      life: 30,
    });
    for (let i = 0; i < 10; i++) arena.tick();
    assert.equal(note.landedAt, 3);
    assert.equal(rising.landedAt, undefined);

    const theo = await loadActor('designer-theo');
    const jetArena = new Arena({ left: theo, right: JO_BO.right });
    jetArena.start(0, 'epic');
    let maxTrail = 0;
    for (let guard = 0; guard < 1000 && jetArena.busy; guard++) {
      jetArena.tick();
      const jet = jetArena.effects.find(
        (e): e is Of<'jet'> => e.kind === 'jet',
      );
      if (jet?.trail) maxTrail = Math.max(maxTrail, jet.trail.length);
    }
    assert.equal(maxTrail, 26);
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

describe('without movement', () => {
  it('leaves the winner as the dance would: pleased, and not in mid-jump', () => {
    for (const { left } of CASTS) {
      const drawing = stillFor(left, 'win');
      assert.equal(drawing, left.id === 'boss' ? 'a6' : 'k3');
      assert.ok(left.drawings[drawing], left.id);
    }
  });
});
