'use client';

import {
  Actions,
  Confirm,
  Dialog,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  Title,
} from '@sebald/blip-ui';
import { useState } from 'react';

import { FIRST } from '../lib/progress';
import { HUGS_ROWS } from './dialog-size';
import { incidentById } from './incidents';
import { Options } from './options';
import { Rules } from './rules';
import { useTrack } from './tracking';

interface PauseProps {
  onResume: () => void;
  onRestart: () => void;
  onLeave: () => void;
  /** Day One only: skip it and go on to the first real incident */
  onSkip?: () => void;
}

type Asking = 'rules' | 'options' | 'restart' | 'skip' | null;

/** Over the board: the clock stands still while it is open */
export const Pause = ({ onResume, onRestart, onLeave, onSkip }: PauseProps) => {
  const [asking, setAsking] = useState<Asking>(null);
  const track = useTrack();
  const close = () => setAsking(null);
  return (
    <Dialog
      open
      className={HUGS_ROWS}
      onOpenChange={open => !open && onResume()}
    >
      <Title>Paused</Title>
      <Actions>
        <Picker active={asking === null}>
          <PickerItem id="resume" onSelect={onResume}>
            Resume
          </PickerItem>
          <PickerItem
            id="rules"
            onSelect={() => {
              track({ type: 'screen', name: 'how' });
              setAsking('rules');
            }}
          >
            How to play
          </PickerItem>
          <PickerItem
            id="options"
            onSelect={() => {
              track({ type: 'screen', name: 'options' });
              setAsking('options');
            }}
          >
            Options
          </PickerItem>
          <PickerItem id="restart" onSelect={() => setAsking('restart')}>
            Restart incident
          </PickerItem>
          {onSkip && (
            <PickerItem id="skip" onSelect={() => setAsking('skip')}>
              Skip Day One
            </PickerItem>
          )}
          <PickerGroup>
            <PickerItem id="leave" onSelect={onLeave}>
              Leave
            </PickerItem>
          </PickerGroup>
        </Picker>
      </Actions>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['Enter', 'confirm'],
          ['Esc', 'resume'],
        ]}
        touch="Tap a line"
      />
      {asking === 'rules' && <Rules onClose={close} />}
      {asking === 'options' && <Options onClose={close} />}
      {asking === 'restart' && (
        <Confirm
          className={HUGS_ROWS}
          title="Restart the incident?"
          confirm="Restart"
          cancel="Keep playing"
          onCancel={close}
          onConfirm={() => {
            close();
            onRestart();
          }}
        >
          The board is cleared. The time and the hints used so far stay counted.
        </Confirm>
      )}
      {asking === 'skip' && onSkip && (
        <Confirm
          className={HUGS_ROWS}
          title="Skip Day One?"
          confirm="Skip it"
          cancel="Keep going"
          onCancel={close}
          onConfirm={() => {
            close();
            onSkip();
          }}
        >
          {incidentById(FIRST)?.title ?? 'The first incident'} opens now. Day
          One stays in the list to play any time.
        </Confirm>
      )}
    </Dialog>
  );
};
