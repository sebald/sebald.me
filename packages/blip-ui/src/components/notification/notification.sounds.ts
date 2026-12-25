import type { Effect } from '../../sound/effect';
import { PICKER_SOUNDS } from '../picker/picker.sounds';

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

/** A refusal sounds like the menu's: the same no, though a game can change one alone */
export const REFUSAL_SOUND: Effect = PICKER_SOUNDS.bump;
