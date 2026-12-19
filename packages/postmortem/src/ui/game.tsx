'use client';

import { Announcer, Stage, Text } from '@sebald/blip-ui';
import { useEffect, useRef } from 'react';

import type { PostmortemEvent } from '../lib/events';
import { TrackingProvider, useTrack } from './tracking';

export interface GameProps {
  /**
   * Called at the moments worth counting (`PostmortemEvent`): an incident
   * started or resolved, a hint used, … The same events bubble up from
   * the game's root as `POSTMORTEM_EVENT`.
   */
  onEvent?: (event: PostmortemEvent) => void;
}

const Title = () => {
  const track = useTrack();
  useEffect(() => track({ type: 'screen', name: 'title' }), [track]);
  return (
    <Stage label="Postmortem, Title">
      <Stage.Center>
        <Text>Postmortem</Text>
      </Stage.Center>
    </Stage>
  );
};

/** The game, in the element that goes fullscreen */
export const Game = ({ onEvent }: GameProps) => {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} data-fullscreen-root>
      <TrackingProvider onEvent={onEvent} target={root}>
        <Announcer>
          <Title />
        </Announcer>
      </TrackingProvider>
    </div>
  );
};
