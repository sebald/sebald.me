import type { Effect } from '../../sound/effect';

/**
 * The menus' sounds, which every part that moves, picks or steps back
 * plays too: a thin tick for the cursor, two notes up to pick, two down
 * to step back, a low buzz sliding down for what can't be picked
 */
export const PICKER_SOUNDS = {
  move: {
    notes: [
      {
        channel: 'pulse',
        at: 0,
        duty: 0.125,
        midi: 88,
        seconds: 0.035,
        volume: 0.15,
      },
    ],
  },
  confirm: {
    notes: [
      {
        channel: 'pulse',
        at: 0,
        duty: 0.25,
        midi: 83,
        seconds: 0.05,
        volume: 0.22,
      },
      {
        channel: 'pulse',
        at: 0.05,
        duty: 0.25,
        midi: 88,
        seconds: 0.1,
        volume: 0.22,
      },
    ],
  },
  back: {
    notes: [
      {
        channel: 'pulse',
        at: 0,
        duty: 0.25,
        midi: 88,
        seconds: 0.05,
        volume: 0.2,
      },
      {
        channel: 'pulse',
        at: 0.05,
        duty: 0.25,
        midi: 81,
        seconds: 0.09,
        volume: 0.2,
      },
    ],
  },
  bump: {
    notes: [
      {
        channel: 'pulse',
        at: 0,
        duty: 0.5,
        midi: 45,
        seconds: 0.13,
        volume: 0.18,
        slideTo: 41,
      },
      { channel: 'noise', at: 0, seconds: 0.04, volume: 0.12, rate: 0.3 },
    ],
  },
} as const satisfies Record<'move' | 'confirm' | 'back' | 'bump', Effect>;
