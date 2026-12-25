import type { Effect } from '../../sound/effect';

/** A dialog opening, two quick notes up, and closing, the same down */
export const DIALOG_SOUNDS = {
  open: {
    notes: [
      {
        channel: 'pulse',
        at: 0,
        duty: 0.25,
        midi: 76,
        seconds: 0.03,
        volume: 0.14,
      },
      {
        channel: 'pulse',
        at: 0.03,
        duty: 0.25,
        midi: 83,
        seconds: 0.05,
        volume: 0.14,
      },
    ],
  },
  close: {
    notes: [
      {
        channel: 'pulse',
        at: 0,
        duty: 0.25,
        midi: 83,
        seconds: 0.03,
        volume: 0.14,
      },
      {
        channel: 'pulse',
        at: 0.03,
        duty: 0.25,
        midi: 76,
        seconds: 0.05,
        volume: 0.12,
      },
    ],
  },
} as const satisfies Record<'open' | 'close', Effect>;
