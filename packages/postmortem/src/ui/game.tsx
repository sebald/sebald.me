'use client';

import { Announcer, Stage as BlipStage, Text } from '@sebald/blip-ui';
import dynamic from 'next/dynamic';
import { useRef } from 'react';

import type { PostmortemEvent } from '../lib/events';
import { Stage } from './stage';
import { TrackingProvider } from './tracking';

// The game reads `localStorage` on mount, which the server has not;
// `ssr: false` is only allowed in a Client Component, hence this wrapper
const Postmortem = dynamic(
  () => import('./postmortem').then(module => module.Postmortem),
  {
    ssr: false,
    loading: () => (
      <Stage name="Loading">
        <BlipStage.Center>
          <Text>Loading…</Text>
        </BlipStage.Center>
      </Stage>
    ),
  },
);

export interface GameProps {
  /**
   * Called at the moments worth counting (`PostmortemEvent`): an incident
   * started or resolved, a hint used, … The same events bubble up from
   * the game's root as `POSTMORTEM_EVENT`.
   */
  onEvent?: (event: PostmortemEvent) => void;
}

/** The game, in the element that goes fullscreen */
export const Game = ({ onEvent }: GameProps) => {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} data-fullscreen-root>
      <TrackingProvider onEvent={onEvent} target={root}>
        <Announcer>
          <Postmortem />
        </Announcer>
      </TrackingProvider>
    </div>
  );
};
