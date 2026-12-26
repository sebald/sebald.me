import drawings from '../../../assets/arena/pm-piet.json';
import type { Act, Arena, Fighter } from '../arena';
import { type Actor, ARENA } from '../cast';
import type { Of } from '../effects';
import { hop } from '../gestures';
import {
  ahead,
  bit,
  breathe,
  drawing,
  dust,
  easeIn,
  easeOut,
  gaze,
  hold,
  home,
  jump,
  land,
  light,
  nod,
  pointOf,
  quake,
  scare,
  rise,
  show,
  showHere,
  squash,
  touchdown,
} from '../steps';
import { grab } from '../strings';

const { floor: FLOOR, width: WIDTH } = ARENA;

/** The plan is pulled away under both feet: flat on the back, two bounces */
function* swept(arena: Arena, f: Fighter): Act {
  show(f, 'h4');
  yield* jump(f, 12, 32, 26);
  show(f, 'h5');
  yield* touchdown(arena, f);
  yield* jump(f, 20, 9, 13);
  land(arena, f);
  yield* squash(f, 3);
  yield* jump(f, 23, 3, 7);
  yield* squash(f, 3, 1);
  yield* hold(24);
  yield* rise(arena, f, 10);
}

/** Piet bowls out his plan and pulls it away */
function* rug(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  show(f, 'a1');
  yield* hold(20);
  show(f, 'a2');
  dust(arena, ahead(f, 60), f.dir);
  const plan = arena.add({
    kind: 'plan',
    from: ahead(f, 78),
    to: ahead(f, 92),
    d: f.dir,
    life: Infinity,
  }) as Of<'plan'>;
  const grip = (x: number, y: number) => {
    const [from, hand] = pointOf(f, x, y);
    plan.from = Math.round(from);
    plan.hand = Math.round(hand);
  };
  const start = plan.to;
  const end = foe.base - foe.dir * 8;
  gaze(arena, f, 'k1');
  for (let i = 1; i <= 24; i++) {
    plan.to = Math.round(start + (end - start) * easeOut(i / 24));
    if (i === 12) {
      show(f, 'a3');
      grip(90, drawings.a3.height - 11);
    }
    yield;
  }
  yield* hold(11);
  show(f, 'a4');
  grip(99, 51);
  plan.pulled = true;
  arena.hit(f, swept, 6);
  yield;
  const out = plan.to;
  for (let i = 1; i <= 13; i++) {
    plan.to = Math.round(out + (plan.from - out) * easeIn(i / 13));
    yield;
  }
  plan.life = 0;
  show(f, 'a5');
  f.x = -4;
  yield* hold(18);
  show(f, 'a6');
  yield* hold(38);
  yield* home(arena, f);
}

/** Planned for months, and it arrives: the rolled-up plan, taller than anybody */
function* milestone(arena: Arena, f: Fighter): Act {
  const foe = arena.foe(f);
  const d = f.dir;
  const edge = d > 0 ? 0 : WIDTH;
  const at = (run: number) => edge + d * run;
  // The other one's place, as far from that edge
  const there = Math.abs(foe.base - edge);

  // The call
  yield* breathe(f, [1], 4);
  show(f, 'e1');
  arena.call('The Milestone');
  yield* light(arena, 1, 6);
  yield* nod(f, [0, 1, 0, 1, 0], 10);
  showHere(f, 'e2');
  yield* light(arena, 2, 4);
  for (let i = 0; i < 56; i++) {
    if (i % 14 === 0) {
      const [x, y] = pointOf(f, 92, 8);
      arena.add({ kind: 'sound', x, y, d, life: 24 });
    }
    f.sink = (i >> 2) % 2;
    yield;
  }
  f.sink = 0;
  showHere(f, 'e3');
  yield* hold(28);

  // It rolls in behind him, laying itself out as it comes
  const paper = arena.add({
    kind: 'paper',
    from: edge,
    to: edge,
    life: Infinity,
  }) as Of<'paper'>;
  const roller = arena.add({
    kind: 'roller',
    x: at(-60),
    run: -60,
    d,
    behind: true,
    life: Infinity,
  }) as Of<'roller'>;
  scare(arena, foe);
  for (let i = 0; i < 40; i++) {
    if (i % 7 === 0)
      arena.add({ kind: 'chips', x: 40 + ((i * 97) % 400), life: 34 });
    f.sink = (i >> 1) % 2;
    yield;
  }
  f.sink = 0;
  const roll = (by: number) => {
    roller.run += by;
    roller.x = Math.round(at(roller.run));
    paper.to = at(Math.max(0, Math.min(WIDTH, roller.run)));
    if (roller.run < 520 && roller.t % 4 === 0)
      dust(arena, roller.x - d * 14, d);
  };
  showHere(f, 'e4');
  f.x = -4;
  for (let i = 0; i < 26; i++) {
    roll(2.4);
    f.sink = (i >> 2) % 2;
    yield;
  }

  // He jumps it, the other one does not
  showHere(f, 'e5');
  f.sink = 0;
  for (let i = 1; i <= 44; i++) {
    roll(i < 14 ? 3.4 : 5.6);
    const q = i / 44;
    f.y = Math.round(4 * 94 * q * (1 - q));
    yield;
  }
  f.y = 0;
  show(f, 'e4');
  f.sink = 2;
  land(arena, f);
  roller.behind = false;
  for (let i = 0; roller.run < there - 72; i++) {
    roll(6);
    if (i === 4) f.sink = 0;
    yield;
  }
  arena.dark = 0;
  const x = roller.x + d * 44;
  arena.add({ kind: 'pop', x, y: FLOOR - 56, big: true, life: 14 });
  arena.add({ kind: 'pop', x, y: FLOOR - 56, life: 9 });
  const strings = grab(arena, f, 16);
  arena.front = foe;
  yield;
  arena.dark = 1;
  for (let i = 0; i < 5; i++) {
    roll(1);
    strings.x -= 2;
    yield;
  }
  strings.drawing = 'h5';
  strings.y = 0;
  for (let i = 0; roller.run < 580; i++) {
    roll(i < 24 ? 2.6 : 6.5);
    if (i % 5 === 0) arena.add({ kind: 'chips', x: roller.x, life: 24 });
    yield;
  }
  roller.life = 0;
  yield* hold(12);
  const wall = d > 0 ? WIDTH - 2 : 2;
  quake(arena, wall, 26);
  arena.slam();
  arena.add({ kind: 'burst', x: wall, life: 20 });
  arena.add({ kind: 'chips', x: wall, life: 50 });
  yield;
  arena.freeze(7, null);
  yield* hold(14);

  // On top of the flattened one: the milestone, and it is reached
  const flat = drawing(foe, foe.drawing);
  const mark = arena.add({
    kind: 'milestone',
    x: pointOf(foe, Math.round(flat.width * 0.6), 0)[0],
    y: -14,
    life: Infinity,
  }) as Of<'milestone'>;
  const top = FLOOR - flat.height - 15;
  for (let i = 1; i <= 12; i++) {
    mark.y = Math.round(-14 + (top + 14) * easeIn(i / 12));
    yield;
  }
  for (const up of [3, 5, 3, 0]) {
    mark.y = top - up;
    yield* hold(2);
  }
  arena.dark = 0;
  showHere(f, 'e6');
  f.x = 0;
  yield* hold(10);
  const [penX, penY] = pointOf(f, 122, 34);
  arena.add({ kind: 'check', x: penX, y: penY, life: 96 });
  yield* hold(12);
  mark.reachedAt = mark.t;
  mark.life = mark.t + 60;
  arena.add({ kind: 'pop', x: mark.x, y: mark.y, big: true, life: 9 });
  for (let i = 0; i < 4; i++)
    bit(arena, mark.x, mark.y, (i - 1.5) * 0.9, -1.6, { colour: i, life: 50 });
  yield* nod(f, [0, 1, 0], 12);
  for (let i = 1; i <= 22; i++) {
    paper.from = at(Math.round(WIDTH * easeIn(i / 22)));
    yield;
  }
  paper.life = 0;
  strings.rest = 20;
  strings.cut = true;
  yield* nod(f, [0, 1, 0], 16);
  yield* home(arena, f);
}

function* win(arena: Arena, f: Fighter): Act {
  yield* hop(arena, f, 8, 15, 'k2');
  yield* hold(12);
  yield* hop(arena, f, 8, 15, 'k2');
  yield* hold(8);
  show(f, 'k5');
  yield* hold(34);
}

export const actor: Actor = {
  id: 'pm-piet',
  drawings,
  face: [33, 14],
  nape: [43, 16],
  bust: [22, 17, 22, 18],
  between: ['w1', 'w2'],
  heavy: true,
  attack: rug,
  epic: milestone,
  win,
};
