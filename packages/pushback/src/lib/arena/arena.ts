import { type Actor, ARENA, type DrawingId, placeOf } from './cast';
import { rollChair } from './chair';
import type { Effect, EffectInit, Of } from './effects';
import { type GestureId, GESTURES, beaten, idle } from './gestures';
import { DUSK_TICKS, type Dark } from './light';
import type { Mouth } from './mouths';
import { reel } from './steps';

/**
 * What a fighter does, one `yield` a tick. The rules every move keeps:
 * only whole drawings are shown, at whole pixels, never turned, stretched
 * or faded, and the room never moves.
 */
export type Act = Generator<undefined, void, undefined>;

export interface Fighter {
  actor: Actor;
  side: 0 | 1;
  /** Which way it faces: 1 right, -1 left; `x` counts that way */
  dir: 1 | -1;
  base: number;
  x: number;
  /** Above the floor */
  y: number;
  drawing: DrawingId;
  flip: boolean;
  /** Rows the breath takes out: 0, 1 or 2 */
  sink: number;
  /** Where the next jump starts from, when the last drawing stood higher */
  from: number;
  /** Bo's cannonball, in quarter turns */
  turns: number;
  /** The chair of whoever sat in it a moment ago, rolling on its own */
  chair: { x: number; ticks: number; turned: boolean } | null;
  /** In completely wrong colours */
  dyed: boolean;
  /** Inside something: not drawn, casts no shadow */
  hidden: boolean;
  /** Down a hole: cut off at the floor's edge, casts no shadow */
  below: boolean;
  /** A note sticks to the face */
  stuck: boolean;
  /** Knocked down by the blow that ended the duel, and not getting up */
  beaten: boolean;
  /** Done with the move, on the way back to their place */
  homeward: boolean;
  act: Act | null;
  busy: boolean;
  doing: string;
  talking: boolean;
  /** While talking, over the drawing's own */
  mouth: Mouth | null;
  blink: number;
}

const fighter = (actor: Actor, side: 0 | 1): Fighter => ({
  actor,
  side,
  dir: side ? -1 : 1,
  base: side ? ARENA.width - placeOf(actor) : placeOf(actor),
  x: 0,
  y: 0,
  drawing: 'k1',
  flip: false,
  sink: 0,
  from: 0,
  turns: 0,
  chair: null,
  dyed: false,
  hidden: false,
  below: false,
  stuck: false,
  beaten: false,
  homeward: false,
  act: null,
  busy: false,
  doing: 'idle',
  talking: false,
  mouth: null,
  blink: 60 + side * 47,
});

export interface Actors {
  left: Actor;
  right: Actor;
}

function* inTurn(first: Act, then: Act): Act {
  yield* first;
  yield* then;
}

export type StrikeKind = 'attack' | 'epic';

/** While frozen, only the flash of the hit goes on */
const THROUGH_FREEZE = new Set<Effect['kind']>(['pop', 'tick', 'burst']);

/** How long a finishing move's name stays up, in ticks */
const TITLE_TICKS = 84;

/**
 * An everyday attack hurries up to the hit and home again (never through
 * the hit itself), so it stays under the line it belongs to: the ticks
 * the way there and back are brought down to, and the most they are sped
 * up by.
 */
const SHORT = { before: 42, hit: 26, after: 54, most: 2 } as const;

/** From the fall that ends the duel to its call, in ticks: long enough to see it */
const BREATHER = 22;

/**
 * The picture holds this long on the everyday attack that ends the duel, in
 * ticks: longer than a colleague's other hits (Bo's 11 at most), and hardly longer than its
 * flash. At 24, with the music running on, the game seemed to hang
 */
const HOLD = 14;

/** Confirm during an attack hurries it, rather than cutting it off */
const RUSH = 5;

interface Strike {
  by: Fighter;
  epic: boolean;
  short: boolean;
  /** Ticks to the hit and to the end, from a run without a picture */
  toHit: number;
  length: number;
  hitAt: number | null;
  ticks: number;
}

interface ArenaEvents {
  onHit?: () => void;
  /**
   * The loser of the deciding strike comes down on the floor; `jolt` when
   * nothing else shakes the room
   */
  onLand?: (jolt: boolean) => void;
  onTitle?: (title: string | null) => void;
}

export class Arena {
  readonly fighters: readonly [Fighter, Fighter];
  effects: Effect[] = [];
  private events: ArenaEvents = {};
  /** Ticks everything still holds after a hit, and who trembles in it */
  frozen = 0;
  shaken: Fighter | null = null;
  /** Who is drawn over the other */
  front: Fighter | null = null;
  /** The room's light: 0 as it is, 3 the darkest */
  dark = 0;
  /** How dark it stays once the duel is over, whatever a move does with it */
  private night: Dark = 0;
  /** Ticks since it got darker or lighter on the way there */
  private dusk = 0;
  /** Rows over the floor a move wants seen, more than anybody jumps */
  reach = 0;
  spot: Fighter | null = null;
  /** The strike now is the duel's last */
  deciding = false;
  /** Ticks since the deciding strike put the loser on the floor */
  down: number | null = null;
  /** Nothing hurries it, for a moment */
  steady = false;
  /** Ticks since a finishing move's name came up, while it is there */
  private titled: number | null = null;
  private strikeNow: Strike | null = null;
  private rushed = false;
  private rate = 0;
  private seed = 7;
  /** Only the left one, in the middle: the run's first scene */
  private solo = false;

  /** Who is told of a hit and a title: one listener each, the last to ask */
  listen(events: ArenaEvents) {
    Object.assign(this.events, events);
  }

  constructor(readonly actors: Actors) {
    this.fighters = [fighter(actors.left, 0), fighter(actors.right, 1)];
  }

  foe(f: Fighter): Fighter {
    return this.fighters[f.side ? 0 : 1];
  }

  get busy(): boolean {
    return this.fighters.some(f => f.busy);
  }

  /**
   * The strike has been seen: everybody is back, or, after the deciding one,
   * the loser is down and the winner has finished the move to its last joke
   */
  get settled(): boolean {
    const { down } = this;
    const striker = this.strikeNow?.by;
    if (!this.deciding || !striker) return !this.busy;
    return (
      down !== null && down >= BREATHER && (!striker.busy || striker.homeward)
    );
  }

  /** They come down on it with all their weight: once, on the first bounce */
  thud() {
    if (this.deciding) this.events.onLand?.(true);
  }

  /** Flattened by something that shakes the room by itself */
  slam() {
    if (this.deciding) this.events.onLand?.(false);
  }

  /** How long a blow holds the picture: longer when it is the last */
  weigh(ticks: number): number {
    return this.deciding && !this.strikeNow?.epic ? HOLD : ticks;
  }

  /** The loser of the deciding strike is on the floor, from here on */
  floored() {
    if (this.deciding) this.down ??= 0;
  }

  /** Even, repeatable: only the blinking uses it */
  random(): number {
    this.seed = (this.seed * 16_807) % 2_147_483_647;
    return this.seed / 2_147_483_647;
  }

  add<E extends EffectInit>(effect: E): Of<E['kind']> {
    const added = { t: 0, ...effect } as unknown as Of<E['kind']>;
    this.effects.push(added);
    return added;
  }

  run(f: Fighter, act: Act, doing: string) {
    f.busy = true;
    f.doing = doing;
    f.stuck = false;
    f.homeward = false;
    f.act = act;
  }

  freeze(ticks: number, who: Fighter | null) {
    this.frozen = ticks;
    this.shaken = who;
  }

  call(text: string) {
    this.titled = 0;
    this.events.onTitle?.(text);
  }

  /**
   * The other one is hit: from this very tick it does what the move does to
   * it. `last`: the attack's weight is in this blow, not in what follows
   */
  hit(
    by: Fighter,
    reaction: (arena: Arena, f: Fighter) => Act,
    ticks: number,
    last = true,
  ) {
    const f = this.foe(by);
    f.y = 0;
    this.run(f, reaction(this, f), 'hit');
    f.act?.next();
    rollChair(f, this.deciding);
    const held = last ? this.weigh(ticks) : ticks;
    if (held) this.freeze(held, f);
    if (this.strikeNow && this.strikeNow.hitAt === null)
      this.strikeNow.hitAt = this.strikeNow.ticks;
    this.events.onHit?.();
  }

  /** `line` is what is said, for the gestures that talk */
  gesture(side: 0 | 1, id: GestureId, line = '') {
    const f = this.fighters[side];
    // Down already, by the blow itself
    if (this.down !== null && id === 'lose') return;
    f.talking = id === 'talk' || id === 'boast';
    // Cut short on the way in, waiting outside, or by a start: at their place, on the floor
    if (
      id !== 'enter' &&
      id !== 'outside' &&
      (f.doing === 'enter' || f.doing === 'caught' || f.doing === 'outside')
    )
      f.x = f.y = f.from = 0;
    f.mouth = null;
    const act = GESTURES[id](this, f, line);
    // Called while still on the way home: that first, it may be in mid-hop
    this.run(f, f.busy && f.homeward && f.act ? inTurn(f.act, act) : act, id);
  }

  /** Whoever talks closes their mouth and goes back to their guard */
  hush() {
    for (const f of this.fighters) f.talking = false;
  }

  /**
   * One side attacks. A short one hurries to the hit and home; the full
   * one takes its time (a finishing move, or the blow that ends a duel).
   * After the `deciding` one whoever fell stays down.
   */
  strike(side: 0 | 1, kind: StrikeKind, short: boolean, deciding = false) {
    this.reset();
    this.deciding = deciding;
    const { toHit, length } = short
      ? lengthOf(this.actors, side, kind)
      : { toHit: 0, length: 0 };
    this.strikeNow = {
      by: this.fighters[side],
      epic: kind === 'epic',
      short,
      toHit,
      length,
      hitAt: null,
      ticks: 0,
    };
    this.start(side, kind);
  }

  start(side: 0 | 1, kind: StrikeKind) {
    const f = this.fighters[side];
    this.front = f;
    const move = kind === 'epic' ? f.actor.epic : f.actor.attack;
    this.run(f, move(this, f), 'attack');
  }

  rush() {
    this.rushed = true;
  }

  unrush() {
    this.rushed = false;
  }

  /** Nobody but the left one is there, in the middle of the room */
  alone() {
    this.solo = true;
    for (const f of this.fighters) this.place(f);
  }

  /** The other one is busy with something, the left one not there yet */
  expect() {
    this.gesture(0, 'outside');
    this.gesture(1, 'busy');
    for (const f of this.fighters) f.act?.next();
  }

  /** The left one is there and the other one has noticed, however far that was */
  arrive() {
    const [left, right] = this.fighters;
    if (left.doing === 'enter' || left.doing === 'outside')
      Object.assign(left, fighter(left.actor, left.side));
    if (right.doing === 'busy') this.gesture(1, 'caught');
  }

  private place(f: Fighter) {
    Object.assign(f, fighter(f.actor, f.side));
    if (!this.solo) return;
    if (f.side) f.hidden = true;
    else f.base = ARENA.width / 2;
  }

  /** Everybody at their place, nothing in the air */
  reset() {
    for (const f of this.fighters) this.place(f);
    this.effects = [];
    this.frozen = 0;
    this.shaken = null;
    this.front = null;
    this.dark = 0;
    this.night = 0;
    this.dusk = 0;
    this.reach = 0;
    this.spot = null;
    this.deciding = false;
    this.down = null;
    this.steady = false;
    this.strikeNow = null;
    this.rushed = false;
    this.rate = 0;
    if (this.titled !== null) {
      this.titled = null;
      this.events.onTitle?.(null);
    }
  }

  /** The duel is over and its room gets dark, at once for reduced motion */
  fall(night: Dark, still = false) {
    this.night = night;
    if (still) this.dark = night;
  }

  /** One drawing held still, for reduced motion */
  pose(side: 0 | 1, drawing: DrawingId) {
    const f = this.fighters[side];
    this.place(f);
    f.drawing = drawing.startsWith('h') ? reel(f, drawing) : drawing;
  }

  private pace(): number {
    const s = this.strikeNow;
    if (!s || !this.busy || this.steady) return 1;
    if (this.rushed) return RUSH;
    if (!s.short) return 1;
    const by = (ticks: number, target: number) =>
      Math.min(SHORT.most, Math.max(1, ticks / target));
    if (s.hitAt === null) return by(s.toHit, SHORT.before);
    if (s.ticks - s.hitAt < SHORT.hit) return 1;
    return by(s.length - s.toHit - SHORT.hit, SHORT.after);
  }

  /** One sixtieth of a second of the game: a tick, or more in a hurry */
  step() {
    this.rate += this.pace();
    while (this.rate >= 1) {
      this.rate -= 1;
      this.tick();
    }
  }

  tick() {
    if (this.strikeNow) this.strikeNow.ticks++;
    if (this.frozen > 0) {
      this.frozen--;
      for (const e of this.effects) if (THROUGH_FREEZE.has(e.kind)) e.t++;
      return;
    }
    if (this.titled !== null && ++this.titled > TITLE_TICKS) {
      this.titled = null;
      this.events.onTitle?.(null);
    }
    if (this.down !== null) this.down++;
    this.shaken = null;
    const [left, right] = this.fighters;
    if (this.front === left) {
      this.advance(right);
      this.advance(left);
    } else {
      this.advance(left);
      this.advance(right);
    }
    if (!this.busy) this.front = null;
    if (this.effects.length > 0) {
      let write = 0;
      for (let i = 0; i < this.effects.length; i++) {
        const e = this.effects[i]!;
        e.t++;
        if (e.kind === 'bit' && !e.rises && e.landedAt === undefined) {
          const ground = ARENA.floor + 1 + (e.seed % 4) * 2;
          const y = e.y + e.vy * e.t + (e.gravity * e.t * e.t) / 2;
          if (y >= ground) e.landedAt = e.t;
        }
        if (e.t < e.life) this.effects[write++] = e;
      }
      this.effects.length = write;
    }
    if (this.night) {
      if (this.dark !== this.night && ++this.dusk % DUSK_TICKS === 0)
        this.dark += Math.sign(this.night - this.dark);
    }
    if (!this.busy) {
      if (!this.night) this.dark = 0;
      this.reach = 0;
      this.spot = null;
    }
  }

  /**
   * Key for skipping redundant paints on static idle ticks; null whenever
   * effects or freeze-shake are active so animated frames always paint.
   */
  visualKey(): string | null {
    if (this.effects.length > 0 || this.frozen > 0) return null;
    const [l, r] = this.fighters;
    return `${l.x},${l.y},${l.base},${l.drawing},${l.flip ? 1 : 0},${l.sink},${l.turns},${l.dyed ? 1 : 0},${l.hidden ? 1 : 0},${l.below ? 1 : 0},${l.stuck ? 1 : 0},${l.doing === 'attack' ? 1 : 0},${l.mouth ?? ''},${l.chair ? `${l.chair.x}:${l.chair.turned ? 1 : 0}` : ''}|${r.x},${r.y},${r.base},${r.drawing},${r.flip ? 1 : 0},${r.sink},${r.turns},${r.dyed ? 1 : 0},${r.hidden ? 1 : 0},${r.below ? 1 : 0},${r.stuck ? 1 : 0},${r.mouth ?? ''},${r.chair ? `${r.chair.x}:${r.chair.turned ? 1 : 0}` : ''}|${this.dark},${this.spot?.side ?? -1},${this.front?.side ?? -1}`;
  }

  private advance(f: Fighter) {
    if (!f.act || f.act.next().done) {
      f.act = f.beaten ? beaten(f) : idle(this, f);
      f.act.next();
    }
    rollChair(f, this.deciding);
  }
}

type MoveLength = Readonly<{ toHit: number; length: number }>;
const LENGTHS = new WeakMap<Actor, WeakMap<Actor, Map<string, MoveLength>>>();

/** A move's ticks to the hit and to the end, measured by running it once */
export const lengthOf = (
  actors: Actors,
  side: 0 | 1,
  kind: StrikeKind,
): MoveLength => {
  let byRight = LENGTHS.get(actors.left);
  if (!byRight) {
    byRight = new WeakMap();
    LENGTHS.set(actors.left, byRight);
  }
  let byMove = byRight.get(actors.right);
  if (!byMove) {
    byMove = new Map();
    byRight.set(actors.right, byMove);
  }
  const key = `${side}:${kind}`;
  const cached = byMove.get(key);
  if (cached) return cached;
  const arena = new Arena(actors);
  let ticks = 0;
  let toHit: number | null = null;
  arena.listen({ onHit: () => (toHit ??= ticks) });
  arena.start(side, kind);
  do {
    ticks++;
    arena.tick();
  } while (arena.busy);
  const measured: MoveLength = Object.freeze({
    toHit: toHit ?? ticks,
    length: ticks,
  });
  byMove.set(key, measured);
  return measured;
};

export const drawingOf = (f: Fighter) => f.actor.drawings[f.drawing]!;
