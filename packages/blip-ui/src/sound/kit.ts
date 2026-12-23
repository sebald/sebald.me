import { DIALOG_SOUNDS } from '../components/dialog/dialog.sounds';
import {
  NOTIFICATION_SOUND,
  REFUSAL_SOUND,
} from '../components/notification/notification.sounds';
import { PICKER_SOUNDS } from '../components/picker/picker.sounds';
import { STAMP_SOUND } from '../components/stamp/stamp.sounds';
import { TIMER_SOUNDS } from '../components/timer/timer.sounds';
import { TYPEWRITER_VOICE } from '../components/typewriter/typewriter.sounds';
import type { FeedbackEvent } from '../providers/feedback';
import type { Effect, Voice } from './effect';

/**
 * What each event sounds like, gathered from the components that own the
 * sounds: a game changes one through `SoundProvider`'s `overrides`
 */
export const KIT_SOUNDS: Record<Exclude<FeedbackEvent, 'type'>, Effect> = {
  ...PICKER_SOUNDS,
  ...TIMER_SOUNDS,
  ...DIALOG_SOUNDS,
  stamp: STAMP_SOUND,
  notify: NOTIFICATION_SOUND,
  refuse: REFUSAL_SOUND,
};

/** Who speaks when a `Typewriter` names no voice */
export const KIT_VOICE: Voice = TYPEWRITER_VOICE;

/**
 * One of the kit's sounds put in place of its own: an `Effect` for an
 * event, a `Voice` for `type` (who speaks when a `Typewriter` names no one),
 * null for silence
 */
export type SoundOverrides = Partial<
  Record<Exclude<FeedbackEvent, 'type'>, Effect | null> & {
    type: Voice | null;
  }
>;

/** What an event sounds like, the game's override first */
export const soundFor = (
  event: Exclude<FeedbackEvent, 'type'>,
  overrides?: SoundOverrides,
): Effect | null =>
  overrides && event in overrides
    ? (overrides[event] ?? null)
    : KIT_SOUNDS[event];

/** Who speaks a typed line: its own voice, else the game's, else the kit's */
export const voiceFor = (
  voice: Voice | undefined,
  overrides?: SoundOverrides,
): Voice | null =>
  voice ??
  (overrides && 'type' in overrides ? (overrides.type ?? null) : KIT_VOICE);
