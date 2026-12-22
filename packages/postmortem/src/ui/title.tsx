'use client';

import {
  Actions,
  Legend,
  Picker,
  PickerItem,
  Screen,
  Title,
  Window,
} from '@sebald/blip-ui';
import { useState } from 'react';

import { Controls } from './controls';
import { Logo } from './logo';
import { Options } from './options';
import { Rules } from './rules';
import { Stage } from './stage';
import { useTrack } from './tracking';

interface TitleScreenProps {
  /** Start for a first visit, Continue once there is progress */
  start: 'start' | 'continue';
  /** Nothing left to continue: every incident is resolved */
  done: boolean;
  onContinue: () => void;
  onIncidents: () => void;
  onErase: () => void;
  onDrafts?: () => void;
}

type View = 'menu' | 'how' | 'options';

export const TitleScreen = ({
  start,
  done,
  onContinue,
  onIncidents,
  onErase,
  onDrafts,
}: TitleScreenProps) => {
  const [view, setView] = useState<View>('menu');
  const track = useTrack();
  const show = (next: 'how' | 'options') => {
    track({ type: 'screen', name: next });
    setView(next);
  };
  const close = () => setView('menu');
  return (
    <Stage name="Title">
      <Screen>
        <Logo blurb="Small office crimes. Solved.">Postmortem</Logo>
        <Window>
          <Title>Menu</Title>
          <Actions>
            <Picker active={view === 'menu'}>
              <PickerItem
                id="continue"
                variant="accent"
                disabled={done}
                note={done ? 'Every incident is resolved.' : undefined}
                onSelect={onContinue}
              >
                {start === 'start' ? 'Start' : 'Continue'}
              </PickerItem>
              <PickerItem id="incidents" onSelect={onIncidents}>
                Incidents
              </PickerItem>
              <PickerItem id="how" onSelect={() => show('how')}>
                How to play
              </PickerItem>
              <PickerItem id="options" onSelect={() => show('options')}>
                Options
              </PickerItem>
            </Picker>
          </Actions>
          <Legend
            keys={[
              ['↑↓', 'choose'],
              ['Enter', 'confirm'],
            ]}
            touch="Tap a line"
          />
        </Window>
      </Screen>
      <Controls />
      {view === 'how' && <Rules onClose={close} />}
      {view === 'options' && (
        <Options
          onClose={close}
          save={{ progress: start === 'continue', onErase }}
          onDrafts={onDrafts}
        />
      )}
    </Stage>
  );
};
