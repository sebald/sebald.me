'use client';

import {
  Content,
  Screen,
  ScreenTitle,
  Title,
  Window,
  useKeys,
} from '@sebald/blip-ui';
import { useCallback, useMemo, useState } from 'react';

import type { Position } from '../lib/board';
import type { Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { lineStart } from './cast';
import { useHiddenClock } from './clock';
import { Controls } from './controls';
import { SEVERITY_LABELS } from './incidents';
import { Pause } from './pause';
import { Stage } from './stage';
import { useTrack } from './tracking';

interface BoardScreenProps {
  incident: Incident;
  board: BoardState;
  onPlayed: (ms: number) => void;
  onRestart: () => void;
  onLeave: () => void;
  onSkip?: () => void;
}

const where = (incident: Incident, [row, column]: Position) =>
  `${incident.board.rowNames[row - 1]}, ${incident.board.columnNames[column - 1]}`;

/**
 * Where the board goes: the first join builds it (placing, notes,
 * statements, hints, the accusation). Until then it shows the board in
 * progress from the save, and runs the hidden clock and the pause
 */
export const BoardScreen = ({
  incident,
  board,
  onPlayed,
  onRestart,
  onLeave,
  onSkip,
}: BoardScreenProps) => {
  const [paused, setPaused] = useState(false);
  useHiddenClock(!paused, onPlayed);
  const track = useTrack();
  const pause = useCallback(() => {
    track({ type: 'screen', name: 'pause' });
    setPaused(true);
  }, [track]);
  useKeys(
    useMemo(() => ({ Escape: pause }), [pause]),
    !paused,
    true,
  );

  return (
    <Stage name="Board">
      <Screen>
        <ScreenTitle
          blurb={`${incident.id}, ${SEVERITY_LABELS[incident.severity]}`}
        >
          {incident.title}
        </ScreenTitle>
        <Window>
          <Title>Board</Title>
          <Content>
            <p className="m-0">The floor plan comes with the first join.</p>
            <ul
              aria-label="Cast"
              className="m-0 grid list-none gap-related p-0"
            >
              {incident.cast.map(member => {
                const at = board.placements.get(member.id);
                return (
                  <li key={member.id}>
                    {lineStart(member.name)}:{' '}
                    {at ? where(incident, at) : 'not placed'}
                  </li>
                );
              })}
            </ul>
          </Content>
        </Window>
      </Screen>
      <Controls escape={{ kind: 'pause', onPress: pause }} />
      {paused && (
        <Pause
          onResume={() => setPaused(false)}
          onRestart={() => {
            setPaused(false);
            onRestart();
          }}
          onLeave={onLeave}
          onSkip={onSkip}
        />
      )}
    </Stage>
  );
};
