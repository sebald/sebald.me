import type { ChipNote, Effect, Voice } from '@sebald/blip-ui';

export type EffectName =
  | 'cursor'
  | 'confirm'
  | 'cancel'
  | 'bump'
  | 'fast'
  | 'hit'
  | 'thud'
  | 'micDrop'
  | 'tick'
  | 'flash'
  | 'win'
  | 'lose';

export type VoiceName = 'pm' | 'dev' | 'designer' | 'boss' | 'ghost';

const pulse = (
  at: number,
  duty: 0.125 | 0.25 | 0.5,
  midi: number,
  seconds: number,
  volume: number,
  extra: { slideTo?: number; vibrato?: number } = {},
): ChipNote => ({
  channel: 'pulse',
  at,
  duty,
  midi,
  seconds,
  volume,
  ...extra,
});

const triangle = (
  at: number,
  midi: number,
  seconds: number,
  volume: number,
  slideTo?: number,
): ChipNote => ({ channel: 'triangle', at, midi, seconds, volume, slideTo });

const noise = (
  at: number,
  seconds: number,
  volume: number,
  rate: number,
  metal = false,
): ChipNote => ({ channel: 'noise', at, seconds, volume, rate, metal });

/**
 * The game's sounds on the NES's channels: the menus' (which are also
 * Blip UI's own), the duel's blows, and the jingles that end it
 */
export const EFFECTS: Record<EffectName, Effect> = {
  cursor: { notes: [pulse(0, 0.125, 88, 0.035, 0.15)] },
  confirm: {
    notes: [pulse(0, 0.25, 83, 0.05, 0.22), pulse(0.05, 0.25, 88, 0.1, 0.22)],
  },
  cancel: {
    notes: [pulse(0, 0.25, 88, 0.05, 0.2), pulse(0.05, 0.25, 81, 0.09, 0.2)],
  },
  bump: {
    notes: [
      pulse(0, 0.5, 45, 0.13, 0.18, { slideTo: 41 }),
      noise(0, 0.04, 0.12, 0.3),
    ],
  },
  fast: {
    notes: [
      ...[84, 88, 91, 96].map((midi, i) =>
        pulse(i * 0.03, 0.125, midi, 0.05, 0.18),
      ),
      pulse(0.12, 0.25, 100, 0.2, 0.14, { vibrato: 0.02 }),
    ],
  },
  hit: {
    notes: [
      noise(0, 0.22, 0.34, 0.5),
      pulse(0, 0.5, 72, 0.17, 0.15, { slideTo: 40 }),
    ],
    duck: { depth: 0.75, ms: 200 },
  },
  // A body on the floor, over music that plays on. The pulse is what a
  // laptop's speakers have of it: measured above 110 Hz, the triangle alone
  // is no louder than the rooms' music
  thud: {
    notes: [
      triangle(0, 38, 0.24, 0.6, 21),
      pulse(0, 0.5, 55, 0.15, 0.36, { slideTo: 45 }),
      noise(0, 0.14, 0.3, 0.1),
    ],
  },
  micDrop: {
    notes: [
      triangle(0, 50, 0.32, 0.5, 26),
      noise(0, 0.7, 0.32, 0.18),
      ...[0, 0.12, 0.24, 0.36].map((delay, i) =>
        pulse(0.05 + delay, 0.125, 96 + i, 0.1, 0.1 * (1 - i * 0.22), {
          vibrato: 0.03,
        }),
      ),
      pulse(0.5, 0.25, 79, 0.4, 0.08, { slideTo: 67 }),
    ],
    duck: { depth: 0.55, ms: 900 },
  },
  flash: { notes: [pulse(0, 0.125, 93, 0.08, 0.2, { vibrato: 0.03 })] },
  tick: {
    notes: [noise(0, 0.03, 0.22, 1, true), pulse(0, 0.5, 76, 0.025, 0.11)],
  },
  win: {
    notes: [
      ...[75, 79, 82].flatMap((midi, i) => [
        pulse(i * 0.08, 0.25, midi, 0.075, 0.15),
        pulse(i * 0.08, 0.125, midi - 5, 0.075, 0.08),
      ]),
      pulse(0.24, 0.25, 87, 0.45, 0.16, { vibrato: 0.004 }),
      pulse(0.24, 0.125, 82, 0.45, 0.08),
      triangle(0.24, 51, 0.45, 0.4),
      pulse(0.75, 0.25, 82, 0.07, 0.15),
      pulse(0.83, 0.25, 87, 0.07, 0.15),
      pulse(0.91, 0.25, 91, 0.6, 0.16, { vibrato: 0.006 }),
      pulse(0.91, 0.125, 87, 0.6, 0.08),
      triangle(0.91, 39, 0.6, 0.4),
    ],
    duck: { depth: 0.6, ms: 1500 },
  },
  lose: {
    notes: [
      ...[67, 66, 65].flatMap((midi, i) => [
        pulse(i * 0.26, 0.5, midi, 0.22, 0.13),
        triangle(i * 0.26, midi - 24, 0.22, 0.35),
      ]),
      pulse(0.78, 0.5, 63, 0.8, 0.13, { vibrato: 0.012 }),
      triangle(0.78, 39, 0.8, 0.35),
    ],
    duck: { depth: 0.6, ms: 1600 },
  },
};

const speaking = (midi: number): Voice => ({
  notes: [pulse(0, 0.5, midi, 0.03, 0.15)],
});

/**
 * Who speaks: the three roles a blip each at their own pitch, the Boss a
 * clipped metal tick that only flickers between two notes, the ghost a
 * soft, breathy hum
 */
export const VOICES: Record<VoiceName, Voice> = {
  pm: speaking(72),
  dev: speaking(64),
  designer: speaking(79),
  boss: {
    notes: [noise(0, 0.02, 0.14, 1, true), pulse(0, 0.125, 96, 0.015, 0.06)],
    lilt: [0, 0, 0, 0, -1, 1],
  },
  ghost: {
    notes: [triangle(0, 86, 0.05, 0.12), noise(0, 0.05, 0.03, 0.8)],
  },
};
