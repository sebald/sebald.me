'use client';

import { Announcer, SoundProvider } from '@sebald/blip-ui';
import dynamic from 'next/dynamic';
import { useRef } from 'react';

import type { PostmortemEvent } from '../lib/events';
import { CheatsProvider } from './cheats';
import { Loading } from './loading';
import { TrackingProvider } from './tracking';

const SOUND_KEY = 'postmortem:sound';

// Every notification the game shows comes with an effect of its own (a
// refusal, the ghost's answer to a wrong guess), and the kit's sound guide says to
// replace a kit sound, never play a second one over it
const OVERRIDES = { notify: null };

// Rendered by the server too, though the game itself starts in the browser
// (`Postmortem`): so the page names its code, which loads with the page's own
const Postmortem = dynamic(
  () => import('./postmortem').then(module => module.Postmortem),
  { loading: () => <Loading /> },
);

export interface GameProps {
  /**
   * Called at the moments worth counting (`PostmortemEvent`): an incident
   * started or resolved, a hint used, … The same events bubble up from
   * the game's root as `POSTMORTEM_EVENT`.
   */
  onEvent?: (event: PostmortemEvent) => void;
  /**
   * Lets a developer show the solution on the board, by typing `peek` or
   * holding the incident's title. A board where it was shown counts for
   * nothing: no events, no progress. For the dev server and previews,
   * never for players
   * @default false
   */
  cheats?: boolean;
  /**
   * Incident files to try out, listed under Options, all of them open and
   * with a save of their own. They hold their solutions, so a host hands
   * them over only where nobody plays for real: the dev server and
   * previews. They send no events
   */
  drafts?: readonly unknown[];
}

/** The game, in the element that goes fullscreen */
export const Game = ({ onEvent, cheats = false, drafts }: GameProps) => {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} data-fullscreen-root data-postmortem>
      <TrackingProvider onEvent={onEvent} target={root}>
        <SoundProvider storageKey={SOUND_KEY} overrides={OVERRIDES}>
          <Announcer>
            <CheatsProvider value={cheats}>
              <Postmortem drafts={drafts} />
            </CheatsProvider>
          </Announcer>
        </SoundProvider>
      </TrackingProvider>
    </div>
  );
};
