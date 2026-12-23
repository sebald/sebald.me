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
  | { kind: 'pop'; x: number; y: number; big?: boolean }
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

export type EffectInit = Kinds & { life: number };
export type Effect = EffectInit & { t: number };
export type Wave = WaveInit & { life: number; t: number };
