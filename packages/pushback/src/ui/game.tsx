'use client';

import { Announcer, SoundProvider, Text } from '@sebald/blip-ui';
import dynamic from 'next/dynamic';
import { useRef, useSyncExternalStore } from 'react';

import type { PushbackEvent } from '../lib/events';
import { PALETTE } from './palette';
import { Stage } from './stage';
import { TrackingProvider } from './tracking';
import { SILENCED, SOUND_KEY } from './use-sound';

const never = () => () => {};

/**
 * The stage measures the window only in the browser. In the server's page
 * `data-opening` lets the page's CSS give it that size (`pushback.css`), so
 * it doesn't start small and jump
 */
const Loading = () => {
  const opening = useSyncExternalStore(
    never,
    () => false,
    () => true,
  );
  return (
    <div data-opening={opening || undefined}>
      <Stage>
        <Stage.Center>
          <Text>Loading…</Text>
        </Stage.Center>
      </Stage>
    </div>
  );
};

// The game reads `localStorage` and `matchMedia` on mount and later draws
// into a canvas, none of which exists on the server, so it is client-only.
// `ssr: false` is only allowed in a Client Component, hence this wrapper.
const Pushback = dynamic(
  () => import('./pushback').then(module => module.Pushback),
  {
    ssr: false,
    loading: Loading,
  },
);

export interface GameProps {
  /**
   * Called at the moments worth counting (`PushbackEvent`): a run
   * started or finished, a duel started, ended or left, … The same
   * events bubble up from the game's root as `PUSHBACK_EVENT`.
   */
  onEvent?: (event: PushbackEvent) => void;
}

/**
 * The game, in the element that goes fullscreen: the stage centred on
 * the dark ground, every screen inside it, Blip UI's parts sounding as
 * the game does and speaking through one live region
 */
export const Game = ({ onEvent }: GameProps) => {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={root}
      data-game="pushback"
      data-fullscreen-root
      className="[&:fullscreen]:flex [&:fullscreen]:flex-col [&:fullscreen]:justify-center [&:fullscreen]:overflow-y-auto [&:fullscreen]:bg-(--pb-bg)"
      style={{ ['--pb-bg' as string]: PALETTE.bg }}
    >
      <TrackingProvider onEvent={onEvent} target={root}>
        <SoundProvider storageKey={SOUND_KEY} overrides={SILENCED}>
          {/* One live region for every screen: each renders its own stage,
              and a screen speaks from outside it (the duel's narration) */}
          <Announcer>
            <Pushback />
          </Announcer>
        </SoundProvider>
      </TrackingProvider>
    </div>
  );
};
