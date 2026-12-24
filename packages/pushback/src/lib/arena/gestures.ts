import type { Act, Arena, Fighter } from './arena';
import type { DrawingId } from './cast';
import { BREATH } from './guard';
import { LIPS, mouthAt } from './mouths';
import { breathe, hold, home, jump, land, show } from './steps';

/** Breathing and, now and then, a blink: what a fighter does between things */
export function* idle(arena: Arena, f: Fighter): Act {
  f.doing = 'idle';
  f.busy = false;
  show(f, 'k1');
  for (;;) {
    for (const [sink, ticks] of BREATH) {
      for (let i = 0; i < ticks; i++) {
        f.sink = sink;
        f.drawing = --f.blink < 0 ? 'blink' : 'k1';
        if (f.blink < -6) f.blink = 130 + Math.floor(arena.random() * 170);
        yield;
      }
    }
  }
}

/** Up and down in the rhythm of speech: ticks up, ticks down */
const SPEECH = [
  [7, 5],
  [10, 4],
  [6, 5],
  [14, 6],
  [7, 5],
  [12, 4],
] as const;

/** For as long as the line types (`Arena.hush`) */
function* speak(f: Fighter, drawing: DrawingId): Act {
  yield* breathe(f, [2], 3);
  show(f, drawing);
  f.talking = true;
  let tick = 0;
  for (let i = 0; f.talking; i++) {
    const beat = SPEECH[i % SPEECH.length]!;
    for (const sink of [0, 1] as const) {
      f.sink = sink;
      for (let j = 0; j < beat[sink] && f.talking; j++) {
        f.mouth = mouthAt(tick++);
        yield;
      }
    }
  }
  f.mouth = null;
  show(f, 'k1');
  yield* breathe(f, [1], 3);
}

/** Up with both arms, and down into a crouch */
export function* hop(
  arena: Arena,
  f: Fighter,
  height: number,
  ticks: number,
  then: DrawingId,
): Act {
  show(f, 'k5');
  const { drop } = f.actor.drawings.k5;
  yield* jump(f, 0, height, ticks, Math.round(drop * 0.6));
  show(f, then);
  f.sink = 2;
  land(arena, f, -10);
  yield* hold(6);
  f.sink = 0;
}

function* win(arena: Arena, f: Fighter): Act {
  yield* breathe(f, [2], 6);
  yield* f.actor.win(arena, f);
  yield* home(arena, f);
}

/** Down on the floor, and there to stay: the duel is over */
function* lose(arena: Arena, f: Fighter): Act {
  show(f, 'k4');
  yield* hold(16);
  if (!f.actor.seated) {
    show(f, 'h4');
    yield* jump(f, 0, 8, 13);
  }
  show(f, 'k6');
  f.sink = 2;
  land(arena, f);
  yield* hold(4);
  for (;;) yield* breathe(f, [0, 1], 30);
}

export type GestureId = 'talk' | 'boast' | 'win' | 'lose';

export const GESTURES: Record<GestureId, (arena: Arena, f: Fighter) => Act> = {
  talk: (_, f) => speak(f, 'k2'),
  // A finishing line is said looking pleased, if the mouth shows
  boast: (_, f) => speak(f, LIPS[f.actor.id].k3 ? 'k3' : 'k2'),
  win,
  lose,
};
