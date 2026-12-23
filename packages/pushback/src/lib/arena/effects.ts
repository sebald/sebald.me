import type { Fighter } from './arena';
import type { ArenaId } from './cast';

/**
 * What flies, bursts and lies about beside the fighters. Each is drawn
 * from its age `t` alone (`ui/arena-draw.ts`) and is gone at `life`.
 */
type Point = readonly [number, number];

type Kinds =
  | { kind: 'dust'; x: number; d: number }
  | { kind: 'swing'; x: number; y: number; d: number }
  | {
      kind: 'note';
      x0: number;
      y0: number;
      x1: number;
      y1: number;
      ticks: number;
      d: number;
    }
  | { kind: 'pop'; x: number; y: number; big?: boolean; small?: boolean }
  | { kind: 'tick'; x: number; y: number }
  | { kind: 'leaf'; x: number; y: number; d: number }
  | { kind: 'drop'; x: number; y: number }
  | { kind: 'sound'; x: number; y: number; d: number }
  | { kind: 'ring'; x: number }
  | { kind: 'quake'; x: number; ticks: number }
  | { kind: 'burst'; x: number }
  | { kind: 'chips'; x: number }
  | { kind: 'crack'; x: number }
  | { kind: 'shade'; x: number }
  | { kind: 'puff'; x: number; y: number; d: number }
  | {
      kind: 'streak';
      x0: number;
      y0: number;
      x1: number;
      y1: number;
      fadeFrom?: number;
    }
  | { kind: 'stars'; over: Fighter }
  | { kind: 'beep'; x: number; y: number }
  | {
      /** Piet's plan on the floor, from his hand to the roll's end */
      kind: 'plan';
      from: number;
      to: number;
      d: number;
      /** The height of the hand that holds it, once it is held */
      hand?: number;
      pulled?: boolean;
    }
  | { kind: 'roller'; x: number; run: number; d: number }
  | { kind: 'paper'; from: number; to: number }
  | { kind: 'milestone'; x: number; y: number; reachedAt?: number }
  | { kind: 'check'; x: number; y: number }
  | {
      /** An appointment: falls, bounces off a head once, flies when burst */
      kind: 'card';
      x: number;
      floor: number;
      bounce: number;
      delay: number;
      colour: number;
      seed: number;
      burstAt?: number;
    }
  | { kind: 'ping'; x: number; y: number }
  | {
      kind: 'hand';
      x: number;
      y: number;
      d: number;
      /** Whose: one of four sleeves and skins */
      colour: number;
      down?: boolean;
    }
  | {
      /** The floor passes a stomp on */
      kind: 'beat';
      from: number;
      to: number;
      ticks: number;
    }
  | {
      /** Lena's server rack, `up` rows out of the floor */
      kind: 'rack';
      x: number;
      up: number;
      brokenAt?: number;
    }
  | { kind: 'orb'; at: () => Point; size: number; still?: boolean }
  | {
      kind: 'pull';
      x: number;
      y: number;
      angle: number;
      from: number;
      colour: number;
    }
  | { kind: 'progress'; percent: number }
  | { kind: 'beam'; at: () => Point; d: number; length: number; height: number }
  | {
      /** Ines's measuring tape, out of her hand and round an ankle */
      kind: 'tape';
      from: () => Point;
      to: () => Point;
      ticks: number;
    }
  | { kind: 'snap'; x: number; y: number }
  | { kind: 'ruler'; x: number; y: number; to: number }
  | { kind: 'fault'; x: number; y: number }
  | {
      /** The brand book, `up` rows out of the floor: 0 lies open, 3 is shut */
      kind: 'tome';
      x: number;
      up: number;
      shut: 0 | 1 | 2 | 3;
      jolt: number;
    }
  | { kind: 'plane'; x: number; y: number; vx: number; vy: number }
  | { kind: 'fall'; x: number; y: number; d: number }
  | {
      /** The sheet over somebody, and what the chops make of it */
      kind: 'fold';
      x: number;
      up: number;
      shape: 'sheet' | 'ghost' | 'house' | 'dart';
      d: number;
    }
  | { kind: 'slash'; x: number; y: number; d: number }
  | {
      /** Whoever was under the sheet looks out of it by `out` rows */
      kind: 'jet';
      rider: Fighter;
      x: number;
      y: number;
      heading: number;
      d: number;
      out: number;
      crashed?: boolean;
      trail?: [number, number][];
    }
  | { kind: 'wind'; x: number; d: number }
  | { kind: 'tornado'; x: number; height: number }
  | { kind: 'ball'; x: number; y: number }
  | {
      kind: 'comet';
      x0: number;
      y0: number;
      x: number;
      y: number;
    }
  | { kind: 'lost-ball'; x: number; d: number }
  | {
      /** The org chart, `y` below where it hangs; the other one's box is loose */
      kind: 'chart';
      foe: ArenaId;
      side: 1 | -1;
      y: number;
      box: { x: number; y: number };
      /** The box still hangs on its line */
      tied: boolean;
      /** Rows of the new line, down to the very bottom */
      line: number;
    }
  | {
      /** Two flaps in the floor, 0 shut to 4 wide open */
      kind: 'hatch';
      x: number;
      open: number;
    }
  | WaveInit
  | NoteBit;

interface WaveInit {
  kind: 'wave';
  x: number;
  d: number;
  small: boolean;
}

/** One sticky note in the air: thrown, falling or rising */
export interface NoteBit {
  kind: 'bit';
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  /** 0 to 3: gold, orange, pink, blue */
  colour: number;
  /** Sets its flutter and where it comes to lie */
  seed: number;
  rises?: boolean;
  sways?: boolean;
  /** The tick it came to lie at, set as it is drawn */
  landedAt?: number;
}

/** `behind`: drawn under the fighters for as long as it is set */
export type EffectInit = Kinds & { life: number; behind?: boolean };
export type Effect = EffectInit & { t: number };
export type Wave = WaveInit & { life: number; t: number };

/** An effect a move holds on to, to steer it */
export type Of<K extends Effect['kind']> = Extract<Effect, { kind: K }>;
