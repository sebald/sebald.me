import type { Effect } from '../../sound/effect';

/**
 * A stamp coming down: a low note falling an octave and a burst of low
 * noise, the music dipping under it for a moment
 */
export const STAMP_SOUND = {
  notes: [
    {
      channel: 'triangle',
      at: 0,
      midi: 43,
      seconds: 0.12,
      volume: 0.5,
      slideTo: 31,
    },
    { channel: 'noise', at: 0, seconds: 0.09, volume: 0.3, rate: 0.35 },
  ],
  duck: { depth: 0.8, ms: 150 },
} as const satisfies Effect;
