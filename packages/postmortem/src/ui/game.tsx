'use client';

import {
  Announcer,
  Stage as BlipStage,
  SoundProvider,
  Text,
} from '@sebald/blip-ui';
import dynamic from 'next/dynamic';
import { useRef, useSyncExternalStore } from 'react';

import type { PostmortemEvent } from '../lib/events';
import { CheatsProvider } from './cheats';
import { Stage } from './stage';
import { TrackingProvider } from './tracking';

const SOUND_KEY = 'postmortem:sound';

// Every notification the game shows comes with an effect of its own (a
// refusal, the ghost's answer to a wrong guess), and the kit's sound guide says to
// replace a kit sound, never play a second one over it
const OVERRIDES = { notify: null };
const never = () => () => {};

/**
 * The stage measures the window only in the browser. Until then, in the
 * server's page, `data-opening` gives it the window's size by CSS alone, so
 * the game is as large from the first paint as on every screen after it
 */
const Loading = () => {
  const opening = useSyncExternalStore(
    never,
    () => false,
    () => true,
  );
  return (
    <div data-opening={opening || undefined}>
      <Stage name="Loading" wholeWindow>
        <BlipStage.Center>
          <Text>Loading…</Text>
        </BlipStage.Center>
      </Stage>
    </div>
  );
};

// The game reads `localStorage` on mount, which the server has not;
// `ssr: false` is only allowed in a Client Component, hence this wrapper
const Postmortem = dynamic(
  () => import('./postmortem').then(module => module.Postmortem),
  {
    ssr: false,
    loading: () => <Loading />,
  },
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
