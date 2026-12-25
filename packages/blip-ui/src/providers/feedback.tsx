'use client';

import type { PropsWithChildren } from 'react';
import { createContext, useContext } from 'react';

import type { Voice } from '../sound/effect';

/**
 * The UI's sounds by what happened, not by how they sound: the game
 * decides what plays (or nothing, by default).
 * - `move`: the cursor moved, a value stepped
 * - `confirm`: something was picked
 * - `back`: stepping back, Escape, Cancel
 * - `bump`: a disabled item was picked
 * - `tick`, `ping`: a clock's seconds, and its warning
 * - `type`: a line typed on by a step, with the text the step added and
 *   who speaks it (a voice pitches its blip by the letter)
 * - `stamp`: a stamp lands
 * - `notify`: a notification appears
 * - `refuse`: one that says why a press was refused appears
 * - `open`, `close`: a dialog opens and closes
 */
export type FeedbackEvent =
  | 'move'
  | 'confirm'
  | 'back'
  | 'bump'
  | 'tick'
  | 'ping'
  | 'type'
  | 'stamp'
  | 'notify'
  | 'refuse'
  | 'open'
  | 'close';

/**
 * Plays an event; `text` is what was typed and `voice` who speaks it, for
 * `type` only
 */
export type Feedback = (
  event: FeedbackEvent,
  text?: string,
  voice?: Voice,
) => void;

const FeedbackContext = createContext<Feedback>(() => {});

/** Play a UI sound, if the game around gave the kit a way to */
export const useFeedback = () => useContext(FeedbackContext);

/** How the kit's UI sounds reach the game's speakers: `SoundProvider`'s, not exported */
export const FeedbackProvider = ({
  play,
  children,
}: PropsWithChildren<{ play: Feedback }>) => (
  <FeedbackContext.Provider value={play}>{children}</FeedbackContext.Provider>
);
