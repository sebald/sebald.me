import sheet from '../../../assets/arena/boss.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Of } from '../effects';
import {
  ahead,
  breathe,
  dust,
  gaze,
  hold,
  home,
  jump,
  land,
  light,
  reel,
  show,
  showHere,
  squash,
} from '../steps';

const { floor: FLOOR } = ARENA;

/** Carried off the stage, a long silence, and back from above */
function* blasted(arena: Arena, f: Fighter): Act {
  showHere(f, reel(f, 'h1'));
  f.y = 0;
  f.x = -8;
  for (let i = 0; i < 15; i++) {
    if (i < 6 && i % 2 === 0) dust(arena, ahead(f, 30), f.dir);
    f.x -= 9 + i;
    f.y = Math.min(26, i * 3);
    yield;
  }
  f.x = -400;
  f.y = 0;
  yield* hold(74);

  f.x = -6;
  showHere(f, reel(f, 'h4'));
  const top = 215;
  f.y = top;
  for (let i = 1; i <= 17; i++) {
    f.y = Math.round(top * (1 - (i / 17) ** 2));
    yield;
  }
  f.y = 0;
  showHere(f, 'h5');
  f.sink = 2;
  land(arena, f);
  arena.add({ kind: 'ring', x: ahead(f, 20), life: 22 });
  yield;
  arena.freeze(5, f);
  yield* hold(3);
  f.sink = 0;
  yield* jump(f, -12, 12, 15);
  land(arena, f);
  yield* squash(f, 3);
  yield* jump(f, -15, 4, 8);
  yield* squash(f, 3, 1);
  yield* hold(40);
  show(f, 'h6');
  yield* hold(16);
  yield* home(arena, f);
}

/** The Stakeholder's one real swing: the room goes dark for it */
function* drive(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;
  yield* breathe(f, [1], 3);
  show(f, 'e1');
  yield* hold(14);
  yield* light(arena, 2, 6);
  yield* hold(6);
  show(f, 'e2');
  const x = ahead(f, 90);
  const y = FLOOR - 1;
  const ball = arena.add({
    kind: 'ball',
    x,
    y,
    life: Infinity,
  }) as Of<'ball'>;
  yield* breathe(f, [1, 0, 1, 0], 6);
  yield* hold(4);
  arena.dark = 3;
  show(f, 'e3');
  yield* breathe(f, [0], 12);
  gaze(arena, f, 'k4');
  yield* hold(8);
  yield* breathe(f, [1, 2], 8);
  show(f, 'e4');
  f.x = 6;
  arena.add({ kind: 'swing', x: ahead(f, 44), y: FLOOR - 46, d, life: 6 });
  dust(arena, ahead(f), -d, 2);
  ball.life = 0;
  yield;
  arena.add({ kind: 'pop', x, y: y - 6, big: true, life: 10 });
  arena.add({ kind: 'ring', x, life: 26 });
  arena.freeze(9, null);
  yield;

  const belly = foe.actor.seated ? 6 : 34;
  const toX = foe.base + foe.dir * belly;
  const toY = FLOOR - 56;
  const from = y - 5;
  const comet = arena.add({
    kind: 'comet',
    x,
    y: from,
    x0: x,
    y0: from,
    life: Infinity,
  }) as Of<'comet'>;
  for (let i = 1; i <= 8; i++) {
    comet.x = x + ((toX - x) * i) / 8;
    comet.y = from + ((toY - from) * i) / 8;
    if (i === 4) show(f, 'e5');
    yield;
  }
  arena.add({ kind: 'pop', x: toX, y: toY, big: true, life: 12 });
  arena.add({ kind: 'pop', x: toX, y: toY, life: 8 });
  arena.dark = 0;
  arena.hit(f, blasted, 16);
  yield;
  arena.dark = 2;
  for (let i = 0; i < 15; i++) {
    comet.x = ahead(foe, belly);
    comet.x0 = comet.x - d * 70;
    comet.y = comet.y0 = toY - foe.y;
    yield;
  }
  comet.life = 0;
  yield* hold(16);
  show(f, 'e6');
  yield* light(arena, 0, 7);
  yield* breathe(f, [1, 0, 1, 0], 13);
  yield* hold(24);
  arena.add({ kind: 'lost-ball', x: foe.base + foe.dir * 52, d, life: 70 });
  yield* hold(70);
  yield* home(arena, f);
}

function* win(_: Arena, f: Fighter): Act {
  show(f, 'k5');
  for (let i = 0; i < 4; i++) yield* breathe(f, [0, 1], 16);
}

const { d1, d2, d3, d4, d5, d6, ...drawings } = sheet;

export const actor: Actor = {
  id: 'boss',
  drawings: { ...drawings, e1: d1, e2: d2, e3: d3, e4: d4, e5: d5, e6: d6 },
  face: [46, 17],
  nape: [19, 14],
  bust: [40, 16, 18, 17],
  smug: 'a6',
  heavy: true,
  attack: drive,
  // The rules give the last opponent no mic drop
  epic: drive,
  win,
};
