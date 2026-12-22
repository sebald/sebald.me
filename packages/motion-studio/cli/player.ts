import type { Atlas } from './art-set';

/** Where one person is in one picture, as the set's player reports it */
export interface Fighter {
  /** The drawing shown */
  f: string;
  x: number;
  /** Height above the floor */
  y: number;
  /** Rows taken out of the body for a breath */
  sink: number;
}

/** What `engine.js` in an art set offers, through a global `makeDuel` */
export interface Player {
  buf: HTMLCanvasElement;
  cast(left: string, right: string): void;
  pick(room: string): void;
  attack(side: 0 | 1): void;
  act(side: 0 | 1, gesture: string): void;
  /** One sixtieth of a second */
  tick(): void;
  render(): void;
  /** Nobody moves and nothing flies any more */
  free(): boolean;
  /** `stop` counts down a freeze on a hit */
  state(): { L: Fighter; R: Fighter; stop: number };
}

export type MakeDuel = (
  images: Record<string, HTMLImageElement>,
  atlas: Atlas,
  calm: boolean,
) => Player;

declare global {
  var makeDuel: MakeDuel;
}

export const GESTURES = ['talk', 'taunt', 'win', 'lose'] as const;
/** Pictures before a move starts, so everyone stands */
export const LEAD_IN = 9;
