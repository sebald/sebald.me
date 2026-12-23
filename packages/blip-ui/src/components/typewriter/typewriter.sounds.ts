import type { Voice } from '../../sound/effect';

/** Anyone who speaks without a voice of their own: a short, hollow blip */
export const TYPEWRITER_VOICE = {
  notes: [
    {
      channel: 'pulse',
      at: 0,
      duty: 0.5,
      midi: 64,
      seconds: 0.03,
      volume: 0.15,
    },
  ],
} as const satisfies Voice;
