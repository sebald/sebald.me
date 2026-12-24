import {
  type BarChord,
  type ChipNote,
  type Effect,
  PATTERNS,
  type Piece,
  type Voice,
} from '@sebald/blip-ui/sound';

import type { Action } from '../lib/play';

export const pulse = (
  at: number,
  midi: number,
  seconds: number,
  volume: number,
  duty: 0.125 | 0.25 | 0.5 = 0.25,
  more: { slideTo?: number; vibrato?: number } = {},
): ChipNote => ({ channel: 'pulse', at, duty, midi, seconds, volume, ...more });

export const triangle = (
  at: number,
  midi: number,
  seconds: number,
  volume: number,
): ChipNote => ({ channel: 'triangle', at, midi, seconds, volume });

export const noise = (
  at: number,
  seconds: number,
  volume: number,
  rate: number,
  metal = false,
): ChipNote => ({ channel: 'noise', at, seconds, volume, rate, metal });

/** Postmortem's own effects (spec, Sound); the kit plays the rest */
export const SOUNDS = {
  place: {
    notes: [noise(0, 0.03, 0.1, 0.6), pulse(0, 72, 0.04, 0.14, 0.5)],
  },
  pickUp: {
    notes: [pulse(0, 76, 0.035, 0.12, 0.25), pulse(0.035, 81, 0.05, 0.12)],
  },
  refuse: {
    notes: [
      pulse(0, 45, 0.13, 0.18, 0.5, { slideTo: 41 }),
      noise(0, 0.04, 0.12, 0.3),
    ],
  },
  note: {
    notes: [noise(0, 0.02, 0.12, 1, true), pulse(0, 91, 0.025, 0.08, 0.125)],
  },
  hint: {
    notes: [
      triangle(0, 81, 0.08, 0.14),
      triangle(0.08, 88, 0.08, 0.14),
      pulse(0.16, 93, 0.22, 0.07, 0.125, { vibrato: 0.02 }),
    ],
  },
  // Two soft low notes, the second lower: "hm"
  doubt: {
    notes: [
      triangle(0, 62, 0.14, 0.3),
      pulse(0, 62, 0.12, 0.07, 0.5),
      triangle(0.17, 61, 0.34, 0.3),
      pulse(0.17, 61, 0.3, 0.07, 0.5),
    ],
  },
  // Three rising ones that stop on an open one, like a question
  fits: {
    notes: [
      triangle(0, 69, 0.1, 0.25),
      triangle(0.1, 74, 0.1, 0.25),
      triangle(0.2, 78, 0.1, 0.25),
      pulse(0.3, 83, 0.5, 0.08, 0.5),
      triangle(0.3, 71, 0.5, 0.2),
    ],
  },
  rejected: {
    notes: [
      pulse(0, 67, 0.16, 0.13, 0.5),
      triangle(0, 43, 0.16, 0.3),
      pulse(0.18, 63, 0.4, 0.13, 0.5, { vibrato: 0.012 }),
      triangle(0.18, 39, 0.4, 0.3),
    ],
    duck: { depth: 0.6, ms: 700 },
  },
  // The late wave: a note a step of the game, one for each column
  wave: {
    notes: [60, 64, 67, 72, 76, 79].map((midi, i) =>
      pulse(i * 0.125, midi, i === 5 ? 0.25 : 0.12, 0.13),
    ),
    duck: { depth: 0.6, ms: 900 },
  },
  lateHop: {
    notes: [
      pulse(0, 60, 0.125, 0.13, 0.25, { slideTo: 67 }),
      triangle(0.25, 48, 0.25, 0.35),
    ],
    duck: { depth: 0.6, ms: 500 },
  },
  // The one who was named was it: the roll ends in a low hit
  hit: {
    notes: [
      {
        channel: 'triangle',
        at: 0,
        midi: 41,
        seconds: 0.25,
        volume: 0.55,
        slideTo: 29,
      },
      noise(0, 0.08, 0.32, 0.4),
    ],
  },
  lightsOut: {
    notes: [noise(0, 0.018, 0.4, 1.4, true), triangle(0.012, 33, 0.07, 0.6)],
  },
  lightsOn: {
    notes: [noise(0, 0.015, 0.32, 2, true), pulse(0, 88, 0.012, 0.07, 0.125)],
  },
  shutter: {
    notes: [
      noise(0, 0.025, 0.4, 1.8, true),
      noise(0.06, 0.03, 0.34, 1.2, true),
    ],
  },
  // The photo lands on the card
  paper: { notes: [noise(0, 0.06, 0.16, 0.7)] },
  // Pushback's YOU WIN jingle, the ending's last word
  solved: {
    notes: [
      ...[75, 79, 82].flatMap((midi, i) => [
        pulse(i * 0.08, midi, 0.075, 0.15),
        pulse(i * 0.08, midi - 5, 0.075, 0.08, 0.125),
      ]),
      pulse(0.24, 87, 0.45, 0.16, 0.25, { vibrato: 0.004 }),
      pulse(0.24, 82, 0.45, 0.08, 0.125),
      triangle(0.24, 51, 0.45, 0.4),
      pulse(0.75, 82, 0.07, 0.15),
      pulse(0.83, 87, 0.07, 0.15),
      pulse(0.91, 91, 0.6, 0.16, 0.25, { vibrato: 0.006 }),
      pulse(0.91, 87, 0.6, 0.08, 0.125),
      triangle(0.91, 39, 0.6, 0.4),
    ],
    duck: { depth: 0.6, ms: 1500 },
  },
} as const satisfies Record<string, Effect>;

/** A tick for each step of the ghost's flight to whoever was named, each louder than the last */
export const rollTick = (step: number): Effect => ({
  notes: [noise(0, 0.05, 0.05 + step * 0.03, 0.45)],
});

/** What the board sounds like as an action lands: a note for anything that isn't a person moved */
export const effectOf = (action: Action): Effect =>
  action.kind === 'place'
    ? SOUNDS.place
    : action.kind === 'pickUp'
      ? SOUNDS.pickUp
      : SOUNDS.note;

/** Pushback's ghost, as it whispered there: a soft triangle with breath */
export const GHOST_VOICE: Voice = {
  notes: [triangle(0, 86, 0.05, 0.12), noise(0, 0.05, 0.03, 0.8)],
};

const OFFICE_CHORDS: BarChord[] = [
  'Fmaj7',
  'Em7',
  'Dm7',
  'Cmaj7',
  'Bbmaj7',
  'Am7',
  'Gm7',
  ['C7', 'C7'],
];

const OFFICE_TUNE = [
  'A4 - - - - - - - C5 - - - E5 - - -',
  'D5 - - - - - - - B4 - - - G4 - - -',
  'F4 - - - A4 - - - C5 - - - - - - -',
  'E5 - - - D5 - - - C5 - - - . . . .',
  'D5 - - - - - - - F5 - - - D5 - - -',
  'C5 - - - - - - - E5 - - - C5 - - -',
  'Bb4 - - - A4 - - - G4 - - - F4 - - -',
  'E4 - - - G4 - - - Bb4 - - - . . . .',
].join(' ');

/**
 * The board's calm office loop: a soft arpeggio over a held pad and a
 * slow walking bass at 84 beats a minute, so it sits under thinking
 */
export const OFFICE_LOOP: Piece = {
  name: 'Postmortem, the board',
  bpm: 84,
  gain: 0.7,
  chords: OFFICE_CHORDS,
  tracks: [
    { chip: 'fm', voice: 'pad', pattern: PATTERNS.hold(55), layer: 0 },
    { chip: 'fm', voice: 'bass', pattern: PATTERNS.walk(36), layer: 0 },
    {
      chip: 'psg',
      voice: 'arp',
      pattern: PATTERNS.arp(72, 2),
      layer: 0,
      velocity: 0.45,
    },
    {
      chip: 'fm',
      voice: 'mellow',
      line: OFFICE_TUNE,
      layer: 0,
      velocity: 0.7,
      reverb: 0.3,
    },
    { chip: 'noise', drums: { hat: '....x.......x...' }, layer: 0 },
  ],
};
