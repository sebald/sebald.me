import type { Act, Arena, Fighter } from './arena';
import { type ArenaId, type DrawingId, TICKS } from './cast';
import { BREATH } from './guard';
import { breathe, glide, hold, jump, land, show } from './steps';

interface Entrance {
  /** Caught at it: what they do while nobody is looking */
  busy: DrawingId;
  /** After the start they get, until they answer */
  composed: DrawingId;
  /** Nothing startles them: they only turn round */
  calm?: boolean;
}

const ENTRANCES: Record<ArenaId, Entrance> = {
  'pm-jo': { busy: 'k3', composed: 'k2' },
  'pm-piet': { busy: 'k3', composed: 'a6' },
  'pm-nadia': { busy: 'k3', composed: 'k2' },
  'dev-sam': { busy: 'k6', composed: 'k2' },
  'dev-lena': { busy: 'k3', composed: 'k2' },
  'dev-bo': { busy: 'a6', composed: 'k2' },
  'designer-ines': { busy: 'k3', composed: 'k2' },
  'designer-theo': { busy: 'a6', composed: 'k2' },
  'designer-kim': { busy: 'k3', composed: 'k2' },
  boss: { busy: 'a6', composed: 'k1', calm: true },
};

/** On the way in, saying what they want, waiting: the ones who can be played */
const PLAYED: Partial<
  Record<ArenaId, { leap: DrawingId; asks: DrawingId; waits: DrawingId }>
> = {
  'pm-jo': { leap: 'a2', asks: 'e6', waits: 'k3' },
  'pm-piet': { leap: 'a2', asks: 'e6', waits: 'k3' },
  'dev-sam': { leap: 'a2', asks: 'k2', waits: 'a6' },
  'dev-lena': { leap: 'a2', asks: 'e6', waits: 'a6' },
  'designer-ines': { leap: 'k5', asks: 'k2', waits: 'e6' },
  'designer-theo': { leap: 'a2', asks: 'e6', waits: 'a6' },
};

const played = (f: Fighter) =>
  PLAYED[f.actor.id] ?? { leap: 'a2', asks: 'k2', waits: 'k3' };

/** How long the other one is seen alone, and the way in */
const ALONE = TICKS * 0.6;
const LEAP = TICKS * 0.3;
/** From their own place to well past the stage's edge */
const OUTSIDE = 80;

/** Held for as long as the script takes */
export function* stay(f: Fighter, id: DrawingId): Act {
  f.busy = false;
  show(f, id);
  for (;;) for (const [sink, ticks] of BREATH) yield* breathe(f, [sink], ticks);
}

export const busy = (f: Fighter): Act => stay(f, ENTRANCES[f.actor.id].busy);
export const asks = (f: Fighter): Act => stay(f, played(f).asks);

/** Outside, until the entrance: the first picture is the other one alone */
export function* outside(f: Fighter): Act {
  f.busy = false;
  f.x = -(f.base + OUTSIDE);
  for (;;) yield;
}

export const waits = (f: Fighter): Act => stay(f, played(f).waits);

export function* enter(arena: Arena, f: Fighter): Act {
  f.x = -(f.base + OUTSIDE);
  yield* hold(ALONE);
  show(f, played(f).leap);
  if (f.actor.seated) yield* glide(f, 0, LEAP);
  else yield* jump(f, 0, 22, LEAP);
  show(f, 'k1');
  f.sink = 2;
  land(arena, f, -10);
  arena.gesture(f.side ? 0 : 1, 'caught');
  yield* hold(5);
}

export function* caught(arena: Arena, f: Fighter): Act {
  const { calm, composed } = ENTRANCES[f.actor.id];
  f.busy = false;
  if (!calm) {
    show(f, 'k4');
    if (f.actor.seated) yield* glide(f, -6, 10);
    else {
      yield* jump(f, -6, 7, 12);
      land(arena, f);
    }
    yield* hold(30);
    f.x = 0;
  }
  yield* stay(f, composed);
}
