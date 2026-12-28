import type { CSSProperties } from 'react';

import { STEP_MS } from './ghost-moves';
import { type Rise, SQUASH } from './late-wave';

/**
 * The late wave moves on the browser's own frames, not in the game's steps
 * like the rest of its art: eight pictures a second made it look as if it
 * lagged
 */
export const riseStyle = (rise: Rise | null): CSSProperties | undefined =>
  rise
    ? ({
        '--rise': rise.height,
        animation: `wave-rise ${rise.lasts * STEP_MS}ms ${rise.at * STEP_MS}ms`,
      } as CSSProperties)
    : undefined;

// The curve is all but on the floor by then: knees that bend only once it
// has ended look late
const EARLY = 0.35;

/** When the landing picture shows, after a rise */
export const touchdownStyle = ({ at, lasts }: Rise): CSSProperties => ({
  animationDelay: `${(at + lasts - EARLY) * STEP_MS}ms`,
  animationDuration: `${(SQUASH + EARLY) * STEP_MS}ms`,
});
