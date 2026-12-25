'use client';

import {
  Confirm,
  Dialog,
  Legend,
  Picker,
  PickerGroup,
  PickerItem,
  PickerSetting,
  Title,
  useSound,
} from '@sebald/blip-ui';
import { useState } from 'react';

import { MODE_LABELS, type Mode, nextMode, stepMode } from '../lib/characters';
import { ROLE_LABELS, type Role } from '../lib/lines';
import { FullscreenSetting } from './fullscreen-setting';
import { canPlay, useSfx } from './use-sound';

const MODE_NOTES: Record<Mode, string> = {
  easy: 'A ghost helps you and nothing rushes you. The place to start.',
  normal: 'No ghost. From the second colleague on, a bar times every answer.',
  hard: 'Less time and longer menus to pick from. The score counts double.',
};

/** Which of the kit's switches each row sets: the effects are its `sound` */
const SETTING = { music: 'music', effects: 'sound' } as const;

const SOUND_NOTES = {
  music: undefined,
  effects: 'M mutes everything, anywhere.',
  none: 'This browser cannot play sound here.',
} as const;

export interface SaveSummary {
  running?: Role;
  shipped: number;
  lines: number;
}

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

const losses = ({ running, shipped, lines }: SaveSummary) =>
  [
    running && `your run as ${ROLE_LABELS[running]}`,
    shipped > 0 && plural(shipped, 'shipped role'),
    lines > 0 && plural(lines, 'collected line'),
  ].filter(Boolean) as string[];

const list = (parts: string[]) =>
  parts.length < 2
    ? (parts[0] ?? '')
    : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;

interface OptionsProps {
  mode: Mode;
  onMode: (mode: Mode) => void;
  save: SaveSummary;
  onErase: () => void;
  onClose: () => void;
}

export const Options = ({
  mode,
  onMode,
  save,
  onErase,
  onClose,
}: OptionsProps) => {
  const [asking, setAsking] = useState<'erase' | Mode | null>(null);
  const cancel = () => setAsking(null);
  const progress = save.running !== undefined || losses(save).length > 0;

  const switchTo = (target: Mode) => {
    if (target === mode) return;
    if (progress) setAsking(target);
    else onMode(target);
  };

  const { settings: sound, setSettings } = useSound();
  const effect = useSfx();
  const playable = canPlay();
  const flip = (key: 'music' | 'effects', on: boolean) => {
    if (sound[SETTING[key]] === on) return;
    setSettings({ ...sound, [SETTING[key]]: on });
    if (key === 'effects' && on) effect('confirm');
  };
  const soundSwitch = (key: 'music' | 'effects', label: string) => (
    <PickerSetting
      id={key}
      value={sound[SETTING[key]] ? 'On' : 'Off'}
      values={['Off', 'On']}
      disabled={!playable}
      note={playable ? SOUND_NOTES[key] : SOUND_NOTES.none}
      onSelect={() => flip(key, !sound[SETTING[key]])}
      onStep={() => flip(key, !sound[SETTING[key]])}
    >
      {label}
    </PickerSetting>
  );

  return (
    <Dialog open onOpenChange={open => !open && onClose()} className="w-[19em]">
      <Title>Options</Title>
      <Picker active={asking === null}>
        <PickerSetting
          id="mode"
          value={MODE_LABELS[mode]}
          values={Object.values(MODE_LABELS)}
          note={MODE_NOTES[mode]}
          // Enter or a tap goes round, and so do left and right: a choice
          // has no ends (a range would, like a volume)
          onSelect={() => switchTo(nextMode(mode))}
          onStep={step => switchTo(stepMode(mode, step))}
        >
          Mode
        </PickerSetting>
        {soundSwitch('music', 'Music')}
        {soundSwitch('effects', 'Effects')}
        <FullscreenSetting />
        <PickerGroup>
          <PickerItem
            id="erase"
            disabled={!progress}
            note={
              progress
                ? 'Deletes all progress and starts the game fresh. The mode stays.'
                : 'Nothing saved yet: no run, no shipped roles, no collected lines.'
            }
            onSelect={() => setAsking('erase')}
          >
            Erase save
          </PickerItem>
        </PickerGroup>
        <PickerGroup>
          <PickerItem id="back" variant="back" onSelect={onClose}>
            Back
          </PickerItem>
        </PickerGroup>
      </Picker>
      <Legend
        keys={[
          ['↑↓', 'choose'],
          ['Enter', 'confirm'],
          ['Esc', 'back'],
        ]}
        touch="Tap a line"
      />

      {asking === 'erase' && (
        <Confirm
          title="Erase the save?"
          confirm="Erase save"
          onCancel={cancel}
          onConfirm={() => {
            setAsking(null);
            onErase();
          }}
        >
          This deletes {list(losses(save))}, for good. The mode stays.
        </Confirm>
      )}
      {asking !== null && asking !== 'erase' && (
        <Confirm
          title={`Switch to ${MODE_LABELS[asking].toLowerCase()}?`}
          confirm={`Switch to ${MODE_LABELS[asking].toLowerCase()}`}
          onCancel={cancel}
          onConfirm={() => {
            setAsking(null);
            onMode(asking);
          }}
        >
          A run is played in one mode, so switching starts over and deletes{' '}
          {list(losses(save))}.
        </Confirm>
      )}
    </Dialog>
  );
};
