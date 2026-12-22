/** Everything fits: the ghost asks who it was, then the culprit is named */
export type EndingPhase = 'asking' | 'named';

/** What a screen reader hears a press does, after whoever it is */
export const NAMES_THEM = 'press to name them';

/**
 * From the last figure landing to the ghost's word about the full board.
 * Its drop takes 375 ms; until then no press may count as an answer
 */
export const SETTLE_MS = 700;

/** How long the culprit's room stays lit before the result, unless a press skips it */
export const NAMED_MS = 2600;

/** A second tap right after the answer is the end of a double tap, not a skip */
export const SKIP_AFTER_MS = 300;
