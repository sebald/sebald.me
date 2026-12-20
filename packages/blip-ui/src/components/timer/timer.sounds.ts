import type { Effect } from '../../sound/effect';

/** A clock's second, a metal click on a low note, and its warning, a high ring */
export const TIMER_SOUNDS = {
  tick: {
    notes: [
      {
        channel: 'noise',
        at: 0,
        seconds: 0.03,
        volume: 0.22,
        rate: 1,
        metal: true,
      },
      {
        channel: 'pulse',
        at: 0,
        duty: 0.5,
        midi: 76,
        seconds: 0.025,
        volume: 0.11,
      },
    ],
  },
  ping: {
    notes: [
      {
        channel: 'pulse',
        at: 0,
        duty: 0.125,
        midi: 93,
        seconds: 0.08,
        volume: 0.2,
        vibrato: 0.03,
      },
    ],
  },
} as const satisfies Record<'tick' | 'ping', Effect>;
