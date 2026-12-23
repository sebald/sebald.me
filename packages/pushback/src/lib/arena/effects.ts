import type { Fighter } from './arena';

/**
 * What flies, bursts and lies about beside the fighters. Each is drawn
 * from its age `t` alone (`ui/arena-draw.ts`) and is gone at `life`.
 */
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
