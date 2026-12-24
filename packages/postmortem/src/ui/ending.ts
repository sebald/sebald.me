import type { CastId, Incident } from '../lib/incident';
import { DUCK_DELAY_MS, STEP_MS } from './ghost-moves';
import { ANSWER_AT, WAVE_STEPS } from './late-wave';
import { type RevealPace, LIGHTS_OUT_STEPS } from './reveal-parts';

/** Everything fits: the ghost asks who it was, then the culprit is named */
export type EndingPhase = 'asking' | 'named';

/** What a screen reader hears a press does, after whoever it is */
export const NAMES_THEM = 'press to name them';

/** What it hears of someone named already, who was not it */
export const NOT_THEM = 'it was not them';

/**
 * From the last figure landing to the ghost's word about the full board.
 * Its drop takes 375 ms; until then no press may count as an answer
 */
export const SETTLE_MS = 700;

/** From the answer to the lights going out, unless a press skips it: the late wave, or only its end */
export const WAVE_MS: Record<RevealPace, number> = {
  full: WAVE_STEPS * STEP_MS,
  short: (WAVE_STEPS - ANSWER_AT) * STEP_MS,
};

export const LIGHTS_OUT_MS: Record<RevealPace, number> = {
  full: LIGHTS_OUT_STEPS.full * STEP_MS,
  short: LIGHTS_OUT_STEPS.short * STEP_MS,
};

/** With reduced motion one still of the wave to look at, then the card */
export const STILL_MS = 14 * STEP_MS;

/** A second tap right after the answer is the end of a double tap, not a skip */
export const SKIP_AFTER_MS = 300;

/** After a wrong name the music stays away for as long as the no sounds */
export const MUSIC_BACK_MS = 700;

/** Someone's light goes out in the last three of the eight steps of the ghost's no */
export const LIGHT_OUT_DELAY_MS = 5 * STEP_MS;

/** Who ducks as the ghost says no, and how long after its move began */
export interface Ducking {
  members: readonly CastId[];
  delay: number;
}

/** Every suspect at once, the culprit too: one who stood still would be the answer */
export const duckOnDoubt = ({ suspects }: Incident): Ducking => ({
  members: suspects.map(({ id }) => id),
  delay: DUCK_DELAY_MS.doubt,
});

export const duckOnDenial = (member: CastId): Ducking => ({
  members: [member],
  delay: DUCK_DELAY_MS.deny,
});
