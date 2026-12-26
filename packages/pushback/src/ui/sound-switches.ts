import type { SoundOverrides } from '@sebald/blip-ui';

/** Where the switches are kept: the name Pushback has always used, so returning players keep theirs */
export const SOUND_KEY = 'pushback-sound';

/**
 * The kit's sounds Pushback has none of: its dialogs, notices and stamps
 * stay as quiet as they were, and a line plays only in a speaker's voice
 */
export const SILENCED: SoundOverrides = {
  open: null,
  close: null,
  notify: null,
  stamp: null,
  type: null,
};
