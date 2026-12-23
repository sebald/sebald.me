import drawings from '../../../assets/arena/boss.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Of } from '../effects';
import {
  ahead,
  bit,
  breathe,
  dust,
  easeIn,
  easeOut,
  gaze,
  hold,
  home,
  jump,
  land,
  light,
  pointOf,
  quake,
  reel,
  scare,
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
  show(f, 'd1');
  yield* hold(14);
  yield* light(arena, 2, 6);
  yield* hold(6);
  show(f, 'd2');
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
  show(f, 'd3');
  yield* breathe(f, [0], 12);
  gaze(arena, f, 'k4');
  yield* hold(8);
  yield* breathe(f, [1, 2], 8);
  show(f, 'd4');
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
    if (i === 4) show(f, 'd5');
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
  show(f, 'd6');
  yield* light(arena, 0, 7);
  yield* breathe(f, [1, 0, 1, 0], 13);
  yield* hold(24);
  arena.add({ kind: 'lost-ball', x: foe.base + foe.dir * 52, d, life: 70 });
  yield* hold(70);
  yield* home(arena, f);
}

/** Through the hatch, a long nothing, and up out of it again */
const demoted = (over: { yet: boolean }) =>
  function* (arena: Arena, f: Fighter): Act {
    showHere(f, reel(f, 'h2'));
    for (let i = 0; i < 26; i++) {
      f.sink = (i >> 1) % 2;
      yield;
    }
    f.sink = 0;
    f.below = true;
    for (let i = 1; f.y > -170; i++) {
      f.y = -Math.round(0.42 * i * i);
      yield;
    }
    while (!over.yet) yield;

    showHere(f, reel(f, 'h4'));
    for (let i = 1; i <= 16; i++) {
      f.y = Math.round(-150 + 214 * easeOut(i / 16));
      if (f.y > 0) f.below = false;
      yield;
    }
    const top = f.y;
    for (let i = 1; i <= 18; i++) {
      f.y = Math.round(top * (1 - (i / 18) ** 2));
      f.x = -Math.round((34 * i) / 18);
      yield;
    }
    f.y = 0;
    showHere(f, 'h5');
    land(arena, f);
    yield* squash(f, 4);
    yield* jump(f, -40, 10, 14);
    land(arena, f);
    yield* squash(f, 3);
    yield* hold(28);
    show(f, 'h6');
    yield* hold(18);
    yield* home(arena, f);
  };

/** One snap, and somebody has a new place: at the very bottom */
function* reorg(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const side = foe.side ? 1 : -1;
  yield* breathe(f, [1], 4);
  show(f, 'e1');
  arena.call('The Reorg');
  yield* light(arena, 1, 6);
  yield* breathe(f, [0, 1, 0], 12);

  showHere(f, 'e2');
  const [snapX, snapY] = pointOf(f, f.actor.drawings.e2.width * 0.86, 14);
  arena.add({ kind: 'pop', x: snapX, y: snapY, small: true, life: 9 });
  arena.dark = 3;
  yield;
  arena.freeze(8, null);
  yield* hold(20);
  scare(arena, foe);
  showHere(f, 'e3');
  for (let i = 0; i < 32; i++) {
    if (i % 3 === 0)
      bit(arena, 20 + ((i * 71) % 440), FLOOR - 1, 0, -1.3 - (i % 4) * 0.4, {
        gravity: -0.03,
        colour: i % 4,
        life: 60,
        rises: true,
      });
    f.sink = (i >> 3) % 2;
    yield;
  }

  showHere(f, 'e4');
  f.x = -14;
  dust(arena, ahead(f), -f.dir, 2);
  const HANGS = 240 + side * 46;
  const chart = arena.add({
    kind: 'chart',
    foe: foe.actor.id,
    side,
    y: -200,
    box: { x: HANGS, y: 67 },
    tied: true,
    line: 0,
    life: Infinity,
  }) as Of<'chart'>;
  for (let i = 1; i <= 9; i++) {
    chart.y = Math.round(-200 * (1 - (i / 9) ** 2));
    yield;
  }
  quake(arena, 240, 26);
  arena.freeze(9, null);
  yield;
  for (const y of [-7, -10, -9, -5, 0, -2, -3, -2, 0]) {
    chart.y = y;
    yield* hold(2);
  }
  yield* hold(16);

  showHere(f, 'e5');
  f.x = -18;
  dust(arena, ahead(f, 70), f.dir);
  yield* hold(12);
  chart.tied = false;
  for (let i = 0; i < 24; i++) {
    chart.box.x = HANGS + ((i >> 1) % 2 ? 1 : -1);
    yield;
  }
  const x = foe.base + foe.dir * (foe.actor.seated ? 2 : 30);
  const hatch = arena.add({
    kind: 'hatch',
    x,
    open: 0,
    life: Infinity,
  }) as Of<'hatch'>;
  const swing = function* (ticks: 1 | 2, ...stages: number[]): Act {
    for (const open of stages) {
      hatch.open = open;
      yield* hold(ticks);
    }
  };
  yield* swing(1, 1, 2, 3, 4);
  const over = { yet: false };
  arena.hit(f, demoted(over), 5);
  yield* hold(24);
  yield* swing(2, 3, 2, 1, 0);
  dust(arena, x - 20, -1);
  dust(arena, x + 20, 1);
  yield* hold(3);

  // The box follows: over the edge, onto the floor, along to the bottom
  const { box } = chart;
  const hop = function* (
    by: number,
    y: number,
    height: number,
    ticks: number,
  ): Act {
    const from = { ...box };
    const to = 240 + side * by;
    for (let i = 1; i <= ticks; i++) {
      const q = i / ticks;
      box.x = Math.round(from.x + (to - from.x) * q);
      box.y = Math.round(from.y + (y - from.y) * q - 4 * height * q * (1 - q));
      yield;
    }
  };
  box.x = HANGS;
  yield* hop(60, 73, 5, 12);
  arena.add({ kind: 'tick', x: box.x, y: 111, life: 8 });
  yield* hop(126, 154, 30, 30);
  dust(arena, box.x, side, 2);
  arena.add({ kind: 'tick', x: box.x, y: 188, life: 8 });
  yield* hop(76, 154, 24, 20);
  dust(arena, box.x, side);
  yield* hop(22, 154, 10, 14);
  yield* hop(0, 154, 3, 9);
  arena.add({ kind: 'pop', x: 240, y: 172, big: true, life: 12 });
  yield;
  arena.freeze(7, null);
  yield* hold(8);
  for (let i = 1; i <= 12; i++) {
    chart.line = i * 5;
    yield;
  }
  yield* hold(34);

  showHere(f, 'e6');
  f.x = 2;
  yield* breathe(f, [0, 1, 0], 9);
  for (let i = 1; i <= 16; i++) {
    chart.y = -Math.round(210 * easeIn(i / 16));
    yield;
  }
  chart.life = 0;
  arena.dark = 1;
  yield* hold(8);
  arena.dark = 0;
  yield* hold(8);
  yield* swing(1, 1, 2, 3, 4);
  over.yet = true;
  yield* hold(30);
  yield* swing(2, 3, 2, 1, 0);
  hatch.life = 0;
  yield* breathe(f, [0, 1, 0], 16);
  yield* home(arena, f);
}

function* win(_: Arena, f: Fighter): Act {
  show(f, 'k5');
  for (let i = 0; i < 4; i++) yield* breathe(f, [0, 1], 16);
}

export const actor: Actor = {
  id: 'boss',
  drawings,
  face: [46, 17],
  nape: [19, 14],
  bust: [40, 16, 18, 17],
  smug: 'a6',
  heavy: true,
  attack: drive,
  epic: reorg,
  win,
};
