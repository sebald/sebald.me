import type { Effect } from '../../sound/effect';

/** News: two thin notes up a fifth, lighter than a pick */
export const NOTIFICATION_SOUND = {
  notes: [
    {
      channel: 'pulse',
      at: 0,
      duty: 0.125,
      midi: 84,
      seconds: 0.04,
      volume: 0.14,
    },
    {
      channel: 'pulse',
      at: 0.06,
      duty: 0.125,
      midi: 91,
      seconds: 0.08,
      volume: 0.14,
    },
  ],
} as const satisfies Effect;
